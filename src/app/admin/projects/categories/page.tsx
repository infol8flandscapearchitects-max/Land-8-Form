'use client';

import { useState, useEffect } from 'react';
import { getProjectCategories, addProjectCategory, updateProjectCategory, deleteProjectCategory } from '@/lib/actions/projects';
import { uploadImage } from '@/lib/actions/storage';
import { createClient } from '@/lib/supabase/client';
import { ProjectCategory } from '@/lib/types/database';
import { Plus, Trash2, Edit2, GripVertical, Save, X, Upload, Image as ImageIcon } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

export default function WorkAdminPage() {
    const [workItems, setWorkItems] = useState<ProjectCategory[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [isAddingNew, setIsAddingNew] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [formData, setFormData] = useState({ name: '', slug: '', image_url: '' });

    useEffect(() => {
        loadWorkItems();
    }, []);

    const loadWorkItems = async () => {
        setIsLoading(true);
        const data = await getProjectCategories(true);
        setWorkItems(data);
        setIsLoading(false);
    };

    const generateSlug = (name: string) => {
        return name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    };

    // Compress large images on the client so uploads are fast and stay under payload limits
    const compressImageToBlob = (
        file: File,
        maxDim = 1600,
        quality = 0.8
    ): Promise<{ blob: Blob; contentType: string; fileName: string }> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onerror = () => reject(new Error('Failed to read image file'));
            reader.onload = () => {
                const rawDataUrl = reader.result as string;
                const img = new Image();
                img.onerror = () => resolve({ blob: file, contentType: file.type || 'image/jpeg', fileName: file.name });
                img.onload = () => {
                    let { width, height } = img;
                    if (width > maxDim || height > maxDim) {
                        const ratio = Math.min(maxDim / width, maxDim / height);
                        width = Math.round(width * ratio);
                        height = Math.round(height * ratio);
                    }
                    const canvas = document.createElement('canvas');
                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    if (!ctx) {
                        resolve({ blob: file, contentType: file.type || 'image/jpeg', fileName: file.name });
                        return;
                    }
                    ctx.drawImage(img, 0, 0, width, height);
                    canvas.toBlob(
                        (blob) => {
                            if (!blob) {
                                resolve({ blob: file, contentType: file.type || 'image/jpeg', fileName: file.name });
                                return;
                            }
                            const baseName = file.name.replace(/\.[^.]+$/, '');
                            resolve({ blob, contentType: 'image/jpeg', fileName: `${baseName}.jpg` });
                        },
                        'image/jpeg',
                        quality
                    );
                };
                img.src = rawDataUrl;
            };
            reader.readAsDataURL(file);
        });
    };

    const blobToDataUrl = (blob: Blob): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onerror = () => reject(new Error('Failed to encode image'));
            reader.onload = () => resolve(reader.result as string);
            reader.readAsDataURL(blob);
        });
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        // Reset input so selecting the same file again still triggers onChange
        e.target.value = '';
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            toast.error('Please select a valid image file');
            return;
        }

        if (file.size > 15 * 1024 * 1024) {
            toast.error('Image is too large (max 15MB)');
            return;
        }

        setUploading(true);
        try {
            // Resize/compress to keep uploads fast and crisp
            const processed = file.size > 800 * 1024
                ? await compressImageToBlob(file, 1600, 0.8)
                : { blob: file as Blob, contentType: file.type || 'image/jpeg', fileName: file.name };

            const cleanName = processed.fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
            const uniqueFileName = `${Date.now()}-${cleanName}`;

            // 1. Upload directly from browser to Supabase Storage (bypasses Next.js / Vercel / Cloudflare 413 limits)
            const supabase = createClient();
            const { data: uploadData, error: uploadError } = await supabase.storage
                .from('project-images')
                .upload(uniqueFileName, processed.blob, {
                    contentType: processed.contentType,
                    upsert: false,
                });

            if (!uploadError && uploadData?.path) {
                const { data: { publicUrl } } = supabase.storage
                    .from('project-images')
                    .getPublicUrl(uploadData.path);
                setFormData(prev => ({ ...prev, image_url: publicUrl }));
                toast.success('Image uploaded!');
                return;
            }

            // 2. Fallback: heavily compressed upload via Server Action (uses service_role)
            const fallbackCompressed = await compressImageToBlob(file, 1280, 0.72);
            const dataUrl = await blobToDataUrl(fallbackCompressed.blob);
            const result = await uploadImage(dataUrl, fallbackCompressed.fileName, 'project-images', fallbackCompressed.contentType);

            if (result.success && result.url) {
                setFormData(prev => ({ ...prev, image_url: result.url! }));
                toast.success('Image uploaded!');
            } else {
                toast.error(result.error || uploadError?.message || 'Failed to upload image');
            }
        } catch (err) {
            console.error('Work image upload error:', err);
            toast.error(err instanceof Error ? err.message : 'Upload failed. Please try a smaller image.');
        } finally {
            setUploading(false);
        }
    };

    const handleAdd = async () => {
        if (!formData.name) {
            toast.error('Please enter a work name');
            return;
        }

        const result = await addProjectCategory({
            name: formData.name,
            slug: formData.slug || generateSlug(formData.name),
            image_url: formData.image_url || null,
            display_order: workItems.length,
            is_active: true,
        });

        if (result.success) {
            toast.success('Work added!');
            setIsAddingNew(false);
            setFormData({ name: '', slug: '', image_url: '' });
            loadWorkItems();
        } else {
            toast.error(result.error || 'Failed to add work');
        }
    };

    const handleUpdate = async () => {
        if (!editingId || !formData.name) return;

        const result = await updateProjectCategory(editingId, {
            name: formData.name,
            slug: formData.slug || generateSlug(formData.name),
            image_url: formData.image_url || null,
        });

        if (result.success) {
            toast.success('Work updated!');
            setEditingId(null);
            setFormData({ name: '', slug: '', image_url: '' });
            loadWorkItems();
        } else {
            toast.error(result.error || 'Failed to update work');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure? Projects under this work category will become uncategorized.')) return;

        const result = await deleteProjectCategory(id);
        if (result.success) {
            toast.success('Work deleted!');
            loadWorkItems();
        } else {
            toast.error(result.error || 'Failed to delete work');
        }
    };

    const startEdit = (item: ProjectCategory) => {
        setEditingId(item.id);
        setFormData({
            name: item.name,
            slug: item.slug,
            image_url: item.image_url || '',
        });
        setIsAddingNew(false);
    };

    const cancelEdit = () => {
        setEditingId(null);
        setIsAddingNew(false);
        setFormData({ name: '', slug: '', image_url: '' });
    };

    return (
        <div>
            <Toaster position="top-right" />
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
                <div>
                    <h1 className="page-title">Work</h1>
                    <p className="page-description">Manage work categories and cover images. These appear on the Work page and as Category options when creating projects.</p>
                </div>
                {!isAddingNew && !editingId && (
                    <button className="btn btn-primary" onClick={() => setIsAddingNew(true)}>
                        <Plus size={18} />
                        Add Work
                    </button>
                )}
            </div>

            {/* Add/Edit Form */}
            {(isAddingNew || editingId) && (
                <div className="admin-card" style={{ marginBottom: '24px' }}>
                    <div className="admin-card-header">
                        <h2 className="admin-card-title">
                            {editingId ? 'Edit Work' : 'Add New Work'}
                        </h2>
                        <button className="btn btn-ghost btn-icon" onClick={cancelEdit}>
                            <X size={18} />
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="form-group">
                            <label className="form-label">Work Name *</label>
                            <input
                                type="text"
                                className="form-input"
                                value={formData.name}
                                onChange={(e) => {
                                    setFormData(prev => ({
                                        ...prev,
                                        name: e.target.value,
                                        slug: prev.slug || generateSlug(e.target.value)
                                    }));
                                }}
                                placeholder="e.g., Apartments"
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">URL Slug</label>
                            <input
                                type="text"
                                className="form-input"
                                value={formData.slug}
                                onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
                                placeholder="e.g., apartments"
                            />
                        </div>
                    </div>

                    {/* Cover Image Upload */}
                    <div className="form-group" style={{ marginTop: '8px' }}>
                        <label className="form-label">Cover Image (shown on the Work page)</label>
                        {formData.image_url ? (
                            <div style={{ position: 'relative', maxWidth: '320px', borderRadius: '10px', overflow: 'hidden', border: '1px solid var(--admin-border)' }}>
                                <img
                                    src={formData.image_url}
                                    alt={formData.name || 'Work cover preview'}
                                    style={{ width: '100%', aspectRatio: '5/4', objectFit: 'cover', display: 'block' }}
                                />
                                <div style={{ position: 'absolute', bottom: '10px', right: '10px', display: 'flex', gap: '8px' }}>
                                    <label className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: '0.75rem', cursor: 'pointer' }}>
                                        <Upload size={14} />
                                        {uploading ? 'Uploading...' : 'Change'}
                                        <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} disabled={uploading} />
                                    </label>
                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        style={{ padding: '6px 10px', fontSize: '0.75rem', color: 'var(--admin-error)' }}
                                        onClick={() => setFormData(prev => ({ ...prev, image_url: '' }))}
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <label className="upload-area" style={{ maxWidth: '320px', padding: '24px' }}>
                                {uploading ? (
                                    <span className="spinner" />
                                ) : (
                                    <>
                                        <ImageIcon size={32} />
                                        <span>Click to upload cover image</span>
                                        <span style={{ fontSize: '0.75rem', opacity: 0.7 }}>Recommended: 5:4 landscape photo</span>
                                    </>
                                )}
                                <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} disabled={uploading} />
                            </label>
                        )}
                    </div>

                    <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '16px' }}>
                        <button className="btn btn-secondary" onClick={cancelEdit}>Cancel</button>
                        <button
                            className="btn btn-primary"
                            onClick={editingId ? handleUpdate : handleAdd}
                            disabled={!formData.name || uploading}
                        >
                            <Save size={18} />
                            {editingId ? 'Update' : 'Add'} Work
                        </button>
                    </div>
                </div>
            )}

            {/* Work List */}
            <div className="admin-card">
                {isLoading ? (
                    <div>
                        {[1, 2, 3].map(i => (
                            <div key={i} className="skeleton" style={{ height: '72px', marginBottom: '12px', borderRadius: '8px' }} />
                        ))}
                    </div>
                ) : workItems.length > 0 ? (
                    <div>
                        {workItems.map((item) => (
                            <div
                                key={item.id}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '16px',
                                    padding: '12px 16px',
                                    background: 'var(--admin-bg)',
                                    border: '1px solid var(--admin-border)',
                                    borderRadius: '8px',
                                    marginBottom: '12px'
                                }}
                            >
                                <GripVertical size={18} style={{ color: 'var(--admin-text-muted)', cursor: 'grab', flexShrink: 0 }} />
                                <div style={{
                                    width: '60px',
                                    height: '48px',
                                    borderRadius: '6px',
                                    overflow: 'hidden',
                                    background: 'var(--admin-bg-secondary)',
                                    border: '1px solid var(--admin-border)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0
                                }}>
                                    {item.image_url ? (
                                        <img
                                            src={item.image_url}
                                            alt={item.name}
                                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                        />
                                    ) : (
                                        <ImageIcon size={18} style={{ color: 'var(--admin-text-muted)' }} />
                                    )}
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <h3 style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--admin-text)' }}>{item.name}</h3>
                                    <span style={{ fontSize: '0.75rem', color: 'var(--admin-text-muted)' }}>/{item.slug}</span>
                                </div>
                                <span className={`badge ${item.is_active ? 'badge-success' : 'badge-default'}`}>
                                    {item.is_active ? 'Active' : 'Inactive'}
                                </span>
                                <button className="btn btn-ghost btn-icon" onClick={() => startEdit(item)} title="Edit work">
                                    <Edit2 size={16} />
                                </button>
                                <button className="btn btn-ghost btn-icon" style={{ color: 'var(--admin-error)' }} onClick={() => handleDelete(item.id)} title="Delete work">
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="empty-state">
                        <h3 className="empty-state-title">No work items yet</h3>
                        <p className="empty-state-description">Add your first work category to display on the Work page and organize projects.</p>
                        <button className="btn btn-primary" onClick={() => setIsAddingNew(true)}>
                            <Plus size={18} />
                            Add Work
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
