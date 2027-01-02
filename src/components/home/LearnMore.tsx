'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { LearnMoreSection as LearnMoreSectionType } from '@/lib/types/database';

interface LearnMoreProps {
    data: LearnMoreSectionType | null;
}

export default function LearnMore({ data }: LearnMoreProps) {
    // Default data if none from database
    const defaultData: LearnMoreSectionType = {
        id: '1',
        heading: 'Crafting Spaces That Inspire',
        image_url: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=1200&q=80',
        description:
            'For over two decades, we have been at the forefront of architectural innovation. Our multidisciplinary team of architects, designers, and engineers work collaboratively to create spaces that not only meet functional requirements but also evoke emotion and inspire those who inhabit them. From concept to completion, we are committed to excellence in every detail.',
        button_text: 'Learn More About Us',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    };

    const section = data || defaultData;

    return (
        <section className="relative w-full bg-[#000000] p-6 md:py-8 xl:py-20 xl:px-0">
            <div className="w-full max-w-[1200px] mx-auto rounded-3xl bg-[#111111] border border-white/10 p-0 lg:bg-transparent lg:border-0 lg:rounded-none flex flex-col lg:flex-row lg:items-center lg:gap-16">
                {/* Left Content Column (568px on 1200px desktop) */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    className="lg:w-1/2 mt-6 lg:mt-0 order-2 lg:order-1"
                >
                    <h3 className="!text-[30px] !leading-[36px] lg:!text-[32px] lg:!leading-[48px] font-bold text-[#FFFFFF] mb-4">
                        {section.heading}
                    </h3>

                    <p
                        className="text-[#F4F2ED] mb-4"
                        style={{ fontSize: '16px', lineHeight: '26.24px' }}
                    >
                        {section.description}
                    </p>

                    <div className="pt-2">
                        <Link
                            href="/about"
                            className="w-full lg:w-auto inline-flex items-center justify-center rounded-full bg-[var(--primary-accent)] hover:bg-[var(--primary-accent-hover)] text-white font-semibold transition-colors duration-300"
                            style={{
                                fontSize: '16px',
                                lineHeight: '1.4',
                                padding: '14px 22px',
                            }}
                        >
                            {section.button_text}
                        </Link>
                    </div>
                </motion.div>

                {/* Right Image Column (568x426 on desktop) */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, ease: 'easeOut', delay: 0.1 }}
                    className="lg:w-1/2 order-1 lg:order-2"
                >
                    <div className="relative w-full aspect-[327/245] md:aspect-[671/431] lg:aspect-[568/426] rounded-3xl lg:rounded-none overflow-hidden bg-[#0d0d0d]">
                        {section.image_url && (
                            <Image
                                src={section.image_url}
                                alt={section.heading}
                                fill
                                sizes="(max-width: 1024px) 100vw, 568px"
                                className="object-cover object-center"
                            />
                        )}
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
