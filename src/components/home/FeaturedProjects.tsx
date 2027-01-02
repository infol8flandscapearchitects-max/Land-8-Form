'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Project } from '@/lib/types/database';
import WorkGallery, { WorkGalleryItem } from '@/components/work/WorkGallery';

interface FeaturedProjectsProps {
    projects: Project[];
}

export default function FeaturedProjects({ projects }: FeaturedProjectsProps) {
    // Default projects if none from database
    const defaultProjects: Project[] = [
        {
            id: '1',
            title: 'Skyline Residences',
            description:
                'A luxury high-rise residential complex featuring panoramic city views and sustainable design.',
            short_description: 'Luxury residential complex with panoramic views',
            image_url:
                'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80',
            gallery_images: null,
            category_id: '1',
            status: 'completed',
            is_featured: true,
            display_order: 0,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        },
        {
            id: '2',
            title: 'Green Valley Villas',
            description:
                'Eco-friendly villas with integrated smart home technology and natural landscaping.',
            short_description: 'Eco-friendly smart villas',
            image_url:
                'https://images.unsplash.com/photo-1613977257363-707ba9348227?w=800&q=80',
            gallery_images: null,
            category_id: '2',
            status: 'ongoing',
            is_featured: true,
            display_order: 1,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        },
        {
            id: '3',
            title: 'Horizon Business Park',
            description:
                'Modern commercial complex designed for the future of work with flexible spaces.',
            short_description: 'Modern commercial complex',
            image_url:
                'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&q=80',
            gallery_images: null,
            category_id: '3',
            status: 'upcoming',
            is_featured: true,
            display_order: 2,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        },
    ];

    const displayProjects = projects.length > 0 ? projects : defaultProjects;

    const galleryItems: WorkGalleryItem[] = displayProjects
        .slice(0, 6)
        .map((project) => ({
            id: project.id,
            title: project.title,
            imageUrl: project.image_url,
            href: `/projects/${project.id}`,
        }));

    return (
        <section className="section bg-[#000000] relative">
            <div className="w-full px-[20px] min-[761px]:px-[40px]">
                {/* Section Header */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-12"
                >
                    <h2 className="section-title centered text-center mx-auto heading-glow">
                        Featured Projects
                    </h2>
                    <p className="text-[var(--text-secondary)] text-lg max-w-2xl mx-auto mt-6">
                        Explore our most distinguished architectural achievements that showcase
                        innovation, sustainability, and timeless design.
                    </p>
                </motion.div>

                {/* Projects Grid — matches /work card style, reveal animation, and spacing */}
                <WorkGallery items={galleryItems} />

                {/* View All Button */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.3 }}
                    className="text-center mt-12"
                >
                    <Link href="/projects" className="btn-primary btn-glow">
                        View All Projects
                        <ArrowRight size={18} />
                    </Link>
                </motion.div>
            </div>
        </section>
    );
}
