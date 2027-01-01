'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

interface ProjectPreviewImageProps {
    images: string[];
    alt: string;
    sizes: string;
    className?: string;
    intervalMs?: number;
}

export default function ProjectPreviewImage({
    images,
    alt,
    sizes,
    className,
    intervalMs = 3500,
}: ProjectPreviewImageProps) {
    const validImages = images.filter(Boolean);
    const [activeIndex, setActiveIndex] = useState(0);

    useEffect(() => {
        if (validImages.length <= 1) return;

        const timer = window.setInterval(() => {
            setActiveIndex((prev) => (prev + 1) % validImages.length);
        }, intervalMs);

        return () => window.clearInterval(timer);
    }, [validImages.length, intervalMs]);

    if (validImages.length === 0) return null;

    if (validImages.length === 1) {
        return (
            <Image
                src={validImages[0]}
                alt={alt}
                fill
                sizes={sizes}
                className={className}
            />
        );
    }

    return (
        <>
            {validImages.map((src, idx) => (
                <Image
                    key={`${src}-${idx}`}
                    src={src}
                    alt={`${alt} gallery ${idx + 1}`}
                    fill
                    sizes={sizes}
                    className={className}
                    style={{
                        opacity: idx === activeIndex ? 1 : 0,
                        transition: 'opacity 700ms ease',
                    }}
                />
            ))}
        </>
    );
}
