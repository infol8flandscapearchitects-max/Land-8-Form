'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Project } from '@/lib/types/database';
import styles from './WorkGallery.module.css';

interface WorkGalleryProps {
    projects: Project[];
}

function WorkRow({
    rowProjects,
    rowIndex,
    reducedMotion,
}: {
    rowProjects: Project[];
    rowIndex: number;
    reducedMotion: boolean;
}) {
    const rowRef = useRef<HTMLDivElement>(null);
    const [isVisible, setIsVisible] = useState(reducedMotion);

    useEffect(() => {
        if (reducedMotion || isVisible) return;

        const node = rowRef.current;
        if (!node) return;

        if (typeof IntersectionObserver === 'undefined') {
            setIsVisible(true);
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                const [entry] = entries;
                if (entry?.isIntersecting) {
                    setIsVisible(true);
                    observer.unobserve(node);
                }
            },
            {
                threshold: 0.12,
                rootMargin: '0px 0px -40px 0px',
            }
        );

        observer.observe(node);
        return () => observer.disconnect();
    }, [reducedMotion, isVisible]);

    return (
        <div
            ref={rowRef}
            className={`${styles.row} ${isVisible || reducedMotion ? styles.rowVisible : ''}`}
            data-row-index={rowIndex}
        >
            {rowProjects.map((project, itemIndex) => {
                const isAboveFold = rowIndex === 0;

                return (
                    <article key={project.id}>
                        <Link
                            href={`/projects/${project.id}`}
                            className={styles.cardLink}
                        >
                            <div className={styles.frame}>
                                <div className={styles.clipLayer}>
                                    <div className={styles.revealLayer}>
                                        <div className={styles.hoverLayer}>
                                            <Image
                                                src={project.image_url}
                                                alt={project.title}
                                                fill
                                                sizes="(max-width: 760px) 100vw, 50vw"
                                                className={styles.image}
                                                priority={isAboveFold && itemIndex < 2}
                                            />
                                        </div>
                                    </div>
                                    <div className={styles.scrim} aria-hidden="true" />
                                    <div className={styles.captionWrap}>
                                        <h2 className={styles.caption}>{project.title}</h2>
                                        <span className={styles.arrow} aria-hidden="true">
                                            <svg
                                                width="42"
                                                height="14"
                                                viewBox="0 0 42 14"
                                                fill="none"
                                                xmlns="http://www.w3.org/2000/svg"
                                            >
                                                <path
                                                    d="M0 7H40M40 7L34 1M40 7L34 13"
                                                    stroke="currentColor"
                                                    strokeWidth="1.25"
                                                />
                                            </svg>
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    </article>
                );
            })}
        </div>
    );
}

export default function WorkGallery({ projects }: WorkGalleryProps) {
    const [reducedMotion, setReducedMotion] = useState(false);

    useEffect(() => {
        if (typeof window === 'undefined' || !window.matchMedia) return;

        const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        setReducedMotion(mediaQuery.matches);

        const handleChange = (event: MediaQueryListEvent) => {
            setReducedMotion(event.matches);
        };

        mediaQuery.addEventListener('change', handleChange);
        return () => mediaQuery.removeEventListener('change', handleChange);
    }, []);

    // Group published projects into pairs so each row reveals once together
    const rows = useMemo(() => {
        const grouped: Project[][] = [];
        for (let i = 0; i < projects.length; i += 2) {
            grouped.push(projects.slice(i, i + 2));
        }
        return grouped;
    }, [projects]);

    if (projects.length === 0) {
        return (
            <div className={styles.emptyState}>
                No published work is available right now. Please check back soon.
            </div>
        );
    }

    return (
        <div className={styles.rows}>
            {rows.map((rowProjects, rowIndex) => (
                <WorkRow
                    key={rowProjects.map((p) => p.id).join('-')}
                    rowProjects={rowProjects}
                    rowIndex={rowIndex}
                    reducedMotion={reducedMotion}
                />
            ))}
        </div>
    );
}
