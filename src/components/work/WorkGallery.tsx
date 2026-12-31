'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import styles from './WorkGallery.module.css';

export interface WorkGalleryItem {
    id: string;
    title: string;
    imageUrl: string | null;
    href: string;
}

interface WorkGalleryProps {
    items: WorkGalleryItem[];
}

function WorkRow({
    rowItems,
    rowIndex,
    reducedMotion,
}: {
    rowItems: WorkGalleryItem[];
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
            {rowItems.map((item, itemIndex) => {
                const isAboveFold = rowIndex === 0;

                return (
                    <article key={item.id}>
                        <Link
                            href={item.href}
                            className={styles.cardLink}
                        >
                            <div className={styles.frame}>
                                <div className={styles.clipLayer}>
                                    <div className={styles.revealLayer}>
                                        <div className={styles.hoverLayer}>
                                            {item.imageUrl ? (
                                                <Image
                                                    src={item.imageUrl}
                                                    alt={item.title}
                                                    fill
                                                    sizes="(max-width: 760px) 100vw, 50vw"
                                                    className={styles.image}
                                                    priority={isAboveFold && itemIndex < 2}
                                                />
                                            ) : (
                                                <div
                                                    className="w-full h-full bg-[#141414]"
                                                    aria-hidden="true"
                                                />
                                            )}
                                        </div>
                                    </div>
                                    <div className={styles.scrim} aria-hidden="true" />
                                    <div className={styles.captionWrap}>
                                        <h2 className={styles.caption}>{item.title}</h2>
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

export default function WorkGallery({ items }: WorkGalleryProps) {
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

    // Group Work items into pairs so each row reveals once together
    const rows = useMemo(() => {
        const grouped: WorkGalleryItem[][] = [];
        for (let i = 0; i < items.length; i += 2) {
            grouped.push(items.slice(i, i + 2));
        }
        return grouped;
    }, [items]);

    if (items.length === 0) {
        return (
            <div className={styles.emptyState}>
                No work categories are available right now. Please check back soon.
            </div>
        );
    }

    return (
        <div className={styles.rows}>
            {rows.map((rowItems, rowIndex) => (
                <WorkRow
                    key={rowItems.map((item) => item.id).join('-')}
                    rowItems={rowItems}
                    rowIndex={rowIndex}
                    reducedMotion={reducedMotion}
                />
            ))}
        </div>
    );
}
