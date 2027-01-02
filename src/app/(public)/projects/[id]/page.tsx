import { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getProject, getProjects } from '@/lib/queries';
import { Project } from '@/lib/types/database';
import styles from '@/components/projects/ProjectDetail.module.css';

export const dynamic = 'force-dynamic';

interface Props {
    params: Promise<{ id: string }>;
}

// Optional extended metadata columns supported automatically when present in Supabase
type ExtendedProject = Project & {
    location?: string | null;
    client?: string | null;
    collaborators?: string | null;
    awards?: string | null;
    press?: string | null;
    gallery_captions?: (string | null)[] | null;
};

type GalleryBlock =
    | { type: 'full'; src: string; caption: string | null; index: number }
    | {
          type: 'pair';
          wide: { src: string; caption: string | null; index: number };
          narrow: { src: string; caption: string | null; index: number };
      };

interface HighlightItem {
    subheading: string;
    body: string;
    imageSrc: string | null;
}

function buildGalleryBlocks(
    images: string[],
    captions: (string | null)[]
): GalleryBlock[] {
    const blocks: GalleryBlock[] = [];
    let i = 0;

    while (i < images.length) {
        // Alternate: full-width photo -> asymmetric pair (8/4) -> full-width -> pair
        blocks.push({
            type: 'full',
            src: images[i],
            caption: captions[i] || null,
            index: i,
        });
        i += 1;

        if (i + 1 < images.length) {
            blocks.push({
                type: 'pair',
                wide: { src: images[i], caption: captions[i] || null, index: i },
                narrow: {
                    src: images[i + 1],
                    caption: captions[i + 1] || null,
                    index: i + 1,
                },
            });
            i += 2;
        } else if (i < images.length) {
            blocks.push({
                type: 'full',
                src: images[i],
                caption: captions[i] || null,
                index: i,
            });
            i += 1;
        }
    }

    return blocks;
}

function parseHighlights(
    paragraphs: string[],
    supportingImages: string[]
): HighlightItem[] {
    return paragraphs.map((paragraph, idx) => {
        // Use a "Heading: body" split when present, otherwise show concise ordinal subheading
        const colonIdx = paragraph.indexOf(':');
        let subheading = `Highlight ${String(idx + 1).padStart(2, '0')}`;
        let body = paragraph;

        if (colonIdx > 0 && colonIdx <= 60) {
            const candidate = paragraph.slice(0, colonIdx).trim();
            const rest = paragraph.slice(colonIdx + 1).trim();
            if (candidate && rest) {
                subheading = candidate;
                body = rest;
            }
        }

        return {
            subheading,
            body,
            imageSrc: supportingImages[idx] || null,
        };
    });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { id } = await params;
    const project = await getProject(id);

    if (!project) {
        return { title: 'Project Not Found | LAND 8 FORM' };
    }

    return {
        title: `${project.title} | LAND 8 FORM`,
        description:
            project.short_description ||
            project.description ||
            'View project details',
    };
}

export default async function ProjectDetailPage({ params }: Props) {
    const { id } = await params;
    const rawProject = await getProject(id);

    if (!rawProject) {
        notFound();
    }

    const project = rawProject as ExtendedProject;

    // Fetch related projects in the same category (fallback to other projects if sparse)
    const relatedResult = await getProjects(
        project.category_id || undefined,
        undefined,
        6,
        0
    );
    let relatedProjects = relatedResult.projects.filter(
        (p) => p.id !== project.id
    );
    if (relatedProjects.length < 3) {
        const allResult = await getProjects(undefined, undefined, 6, 0);
        const existingIds = new Set([
            project.id,
            ...relatedProjects.map((p) => p.id),
        ]);
        for (const candidate of allResult.projects) {
            if (!existingIds.has(candidate.id)) {
                relatedProjects.push(candidate);
                existingIds.add(candidate.id);
            }
            if (relatedProjects.length >= 3) break;
        }
    }
    relatedProjects = relatedProjects.slice(0, 3);

    const galleryImages = Array.isArray(project.gallery_images)
        ? project.gallery_images.filter(Boolean)
        : [];
    const galleryCaptions = Array.isArray(project.gallery_captions)
        ? project.gallery_captions
        : [];

    // Split description into non-empty paragraphs for Overview + Design Highlights
    const descriptionParagraphs = (project.description || '')
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean);

    const overviewLead =
        project.short_description?.trim() || descriptionParagraphs[0] || '';
    const overviewExtraParagraph =
        project.short_description?.trim() && descriptionParagraphs.length > 0
            ? descriptionParagraphs[0]
            : null;
    const highlightParagraphs =
        descriptionParagraphs.length > 1 ? descriptionParagraphs.slice(1) : [];

    // Reserve trailing gallery images for Design Highlights when available
    const highlightImageCount =
        highlightParagraphs.length > 0 && galleryImages.length > highlightParagraphs.length
            ? highlightParagraphs.length
            : 0;
    const mainGalleryImages =
        highlightImageCount > 0
            ? galleryImages.slice(0, galleryImages.length - highlightImageCount)
            : galleryImages;
    const highlightImages =
        highlightImageCount > 0
            ? galleryImages.slice(galleryImages.length - highlightImageCount)
            : [];

    const galleryBlocks = buildGalleryBlocks(mainGalleryImages, galleryCaptions);
    const highlights = parseHighlights(highlightParagraphs, highlightImages);

    const backHref = project.category?.slug
        ? `/work/${encodeURIComponent(project.category.slug)}`
        : '/projects';
    const backLabel = project.category?.name
        ? `Back to ${project.category.name}`
        : 'Back to Projects';

    // Credits entries: always show Category/Status and include Client, Collaborators, Awards, Press when available
    const creditItems: { label: string; value: string }[] = [];
    if (project.category?.name) {
        creditItems.push({ label: 'Category', value: project.category.name });
    }
    if (project.status) {
        creditItems.push({
            label: 'Status',
            value: project.status.charAt(0).toUpperCase() + project.status.slice(1),
        });
    }
    if (project.client) {
        creditItems.push({ label: 'Client', value: project.client });
    }
    if (project.collaborators) {
        creditItems.push({ label: 'Collaborators', value: project.collaborators });
    }
    if (project.awards) {
        creditItems.push({ label: 'Awards', value: project.awards });
    }
    if (project.press) {
        creditItems.push({ label: 'Press', value: project.press });
    }

    return (
        <div className={styles.page}>
            {/* Back link */}
            <div className={`${styles.container} ${styles.topBar}`}>
                <Link href={backHref} className={styles.backLink}>
                    {backLabel}
                </Link>
            </div>

            {/* 1. Large project heading with location below */}
            <header className={`${styles.container} ${styles.headerSection}`}>
                <h1 className={styles.heading}>{project.title}</h1>
                <div className={styles.locationRow}>
                    {project.location && <span>{project.location}</span>}
                    {project.location && (project.category?.name || project.status) && (
                        <span className={styles.metaSeparator} aria-hidden="true">
                            ·
                        </span>
                    )}
                    {project.category?.name && <span>{project.category.name}</span>}
                    {project.category?.name && project.status && (
                        <span className={styles.metaSeparator} aria-hidden="true">
                            ·
                        </span>
                    )}
                    {project.status && <span>{project.status}</span>}
                </div>
            </header>

            {/* 2. Large opening project photo */}
            <section className={`${styles.container} ${styles.heroSection}`}>
                <div className={styles.heroFrame}>
                    <Image
                        src={project.image_url}
                        alt={project.title}
                        fill
                        sizes="100vw"
                        className={styles.image}
                        priority
                    />
                </div>
            </section>

            {/* 3. Short project overview */}
            {(overviewLead || overviewExtraParagraph) && (
                <section
                    className={`${styles.container} ${styles.overviewSection}`}
                    aria-labelledby="overview-label"
                >
                    <div className={styles.overviewGrid}>
                        <div className={styles.overviewLabelCol}>
                            <h2 id="overview-label" className={styles.sectionLabel}>
                                Overview
                            </h2>
                        </div>
                        <div className={styles.overviewBodyCol}>
                            {overviewLead && (
                                <p className={styles.leadOverview}>{overviewLead}</p>
                            )}
                            {overviewExtraParagraph && (
                                <p className={styles.overviewParagraph}>
                                    {overviewExtraParagraph}
                                </p>
                            )}
                        </div>
                    </div>
                </section>
            )}

            {/* 4. Full-width photos alternating with asymmetric image pairs and optional captions */}
            {galleryBlocks.length > 0 && (
                <section
                    className={`${styles.container} ${styles.gallerySection}`}
                    aria-label={`${project.title} photo gallery`}
                >
                    <div className={styles.galleryStack}>
                        {galleryBlocks.map((block, blockIdx) => {
                            if (block.type === 'full') {
                                return (
                                    <figure
                                        key={`full-${block.index}-${blockIdx}`}
                                        className={styles.fullFigure}
                                    >
                                        <div className={styles.fullFrame}>
                                            <Image
                                                src={block.src}
                                                alt={
                                                    block.caption ||
                                                    `${project.title} view ${block.index + 1}`
                                                }
                                                fill
                                                sizes="100vw"
                                                className={styles.image}
                                            />
                                        </div>
                                        {block.caption && (
                                            <figcaption className={styles.caption}>
                                                {block.caption}
                                            </figcaption>
                                        )}
                                    </figure>
                                );
                            }

                            return (
                                <div key={`pair-${blockIdx}`} className={styles.pairRow}>
                                    <figure className={styles.pairWide}>
                                        <div className={styles.pairWideFrame}>
                                            <Image
                                                src={block.wide.src}
                                                alt={
                                                    block.wide.caption ||
                                                    `${project.title} view ${block.wide.index + 1}`
                                                }
                                                fill
                                                sizes="(max-width: 760px) 100vw, 66vw"
                                                className={styles.image}
                                            />
                                        </div>
                                        {block.wide.caption && (
                                            <figcaption className={styles.caption}>
                                                {block.wide.caption}
                                            </figcaption>
                                        )}
                                    </figure>

                                    <figure className={styles.pairNarrow}>
                                        <div className={styles.pairNarrowFrame}>
                                            <Image
                                                src={block.narrow.src}
                                                alt={
                                                    block.narrow.caption ||
                                                    `${project.title} view ${block.narrow.index + 1}`
                                                }
                                                fill
                                                sizes="(max-width: 760px) 100vw, 33vw"
                                                className={styles.image}
                                            />
                                        </div>
                                        {block.narrow.caption && (
                                            <figcaption className={styles.caption}>
                                                {block.narrow.caption}
                                            </figcaption>
                                        )}
                                    </figure>
                                </div>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* 5. Design highlights with short subheadings and supporting photos */}
            {highlights.length > 0 && (
                <section
                    className={`${styles.container} ${styles.highlightsSection}`}
                    aria-labelledby="highlights-heading"
                >
                    <p className={styles.sectionLabel}>Design Approach</p>
                    <h2 id="highlights-heading" className={styles.sectionHeading}>
                        Design Highlights
                    </h2>
                    <div className={styles.highlightsList}>
                        {highlights.map((item, idx) => (
                            <div
                                key={idx}
                                className={`${styles.highlightRow} ${
                                    idx % 2 === 1 ? styles.highlightRowReverse : ''
                                }`}
                            >
                                <div className={styles.highlightTextCol}>
                                    <h3 className={styles.highlightTitle}>
                                        {item.subheading}
                                    </h3>
                                    <p className={styles.highlightBody}>{item.body}</p>
                                </div>
                                {item.imageSrc && (
                                    <div className={styles.highlightMediaCol}>
                                        <div className={styles.highlightFrame}>
                                            <Image
                                                src={item.imageSrc}
                                                alt={`${project.title} — ${item.subheading}`}
                                                fill
                                                sizes="(max-width: 760px) 100vw, 58vw"
                                                className={styles.image}
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* 6. Project credits (Client, Collaborators, Awards, Press where available) */}
            {creditItems.length > 0 && (
                <section
                    className={`${styles.container} ${styles.creditsSection}`}
                    aria-labelledby="credits-heading"
                >
                    <div className={styles.creditsGrid}>
                        <div className={styles.creditsHeaderCol}>
                            <h2 id="credits-heading" className={styles.sectionLabel}>
                                Project Credits
                            </h2>
                            <div className={styles.inquireWrap}>
                                <Link href="/contact" className="btn-primary text-sm">
                                    Inquire About This Project
                                </Link>
                            </div>
                        </div>
                        <div className={styles.creditsListCol}>
                            <div className={styles.creditsRows}>
                                {creditItems.map((item) => (
                                    <div key={item.label} className={styles.creditItem}>
                                        <p className={styles.creditLabel}>{item.label}</p>
                                        <p className={styles.creditValue}>{item.value}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* 7. Related Projects as linked image cards */}
            {relatedProjects.length > 0 && (
                <section
                    className={`${styles.container} ${styles.relatedSection}`}
                    aria-labelledby="related-heading"
                >
                    <div className={styles.relatedHeader}>
                        <h2 id="related-heading" className={styles.relatedHeading}>
                            Related Projects
                        </h2>
                        <Link href="/projects" className={styles.viewAllLink}>
                            View All Projects
                        </Link>
                    </div>
                    <div className={styles.relatedGrid}>
                        {relatedProjects.map((related) => (
                            <Link
                                key={related.id}
                                href={`/projects/${related.id}`}
                                className={styles.relatedCard}
                            >
                                <div className={styles.relatedFrame}>
                                    <Image
                                        src={related.image_url}
                                        alt={related.title}
                                        fill
                                        sizes="(max-width: 760px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                        className={styles.image}
                                    />
                                </div>
                                <h3 className={styles.relatedTitle}>{related.title}</h3>
                                {related.category?.name && (
                                    <p className={styles.relatedMeta}>
                                        {related.category.name}
                                    </p>
                                )}
                            </Link>
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
}
