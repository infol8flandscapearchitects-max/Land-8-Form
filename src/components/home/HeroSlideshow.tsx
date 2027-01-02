'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { HeroSlide } from '@/lib/types/database';

interface HeroSlideshowProps {
    slides: HeroSlide[];
}

export default function HeroSlideshow({ slides }: HeroSlideshowProps) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isAutoPlaying, setIsAutoPlaying] = useState(true);

    // Default slides if none from database
    const defaultSlides: HeroSlide[] = [
        {
            id: '1',
            image_url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1920&q=80',
            title: 'Building Tomorrow\'s Vision',
            subtitle: 'Where Innovation Meets Design Excellence',
            display_order: 0,
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        },
        {
            id: '2',
            image_url: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1920&q=80',
            title: 'Sustainable Architecture',
            subtitle: 'Creating Spaces That Inspire',
            display_order: 1,
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        },
        {
            id: '3',
            image_url: 'https://images.unsplash.com/photo-1431576901776-e539bd916ba2?w=1920&q=80',
            title: 'Modern Design Philosophy',
            subtitle: 'Crafting Experiences Through Architecture',
            display_order: 2,
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        },
    ];

    const displaySlides = slides.length > 0 ? slides : defaultSlides;

    const nextSlide = useCallback(() => {
        setCurrentIndex((prev) => (prev + 1) % displaySlides.length);
    }, [displaySlides.length]);

    const prevSlide = useCallback(() => {
        setCurrentIndex((prev) => (prev - 1 + displaySlides.length) % displaySlides.length);
    }, [displaySlides.length]);

    const goToSlide = (index: number) => {
        setCurrentIndex(index);
        setIsAutoPlaying(false);
        setTimeout(() => setIsAutoPlaying(true), 10000);
    };

    useEffect(() => {
        if (!isAutoPlaying || displaySlides.length <= 1) return;

        const interval = setInterval(nextSlide, 5000);
        return () => clearInterval(interval);
    }, [isAutoPlaying, nextSlide, displaySlides.length]);

    return (
        <section className="relative w-full h-screen overflow-hidden">
            <AnimatePresence mode="wait">
                <motion.div
                    key={currentIndex}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    className="absolute inset-0"
                >
                    <Image
                        src={displaySlides[currentIndex].image_url}
                        alt={displaySlides[currentIndex].title || 'Hero image'}
                        fill
                        sizes="100vw"
                        className="object-cover"
                        priority
                        quality={100}
                        unoptimized
                    />
                    <div className="hero-overlay absolute inset-0" />
                </motion.div>
            </AnimatePresence>

            {/* Content Overlay */}
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="container px-[10px] sm:px-10 text-center">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentIndex}
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -30 }}
                            transition={{ duration: 0.6, delay: 0.2 }}
                        >
                            {displaySlides[currentIndex].title && (
                                <h1 className="text-[36px] sm:text-[48px] lg:text-[60px] leading-[1.25] font-normal uppercase tracking-[0.06em] text-[#FFFFFF] mb-[24px] drop-shadow-[0_2px_12px_rgba(0,0,0,0.55)]">
                                    {displaySlides[currentIndex].title}
                                </h1>
                            )}
                            {displaySlides[currentIndex].subtitle && (
                                <h2
                                    className="font-normal text-white/95 max-w-3xl mx-auto drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)]"
                                    style={{ fontSize: '24px', lineHeight: '32px' }}
                                >
                                    {displaySlides[currentIndex].subtitle}
                                </h2>
                            )}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>

            {/* Navigation Arrows (41x16 thin horizontal SVG arrows) */}
            {displaySlides.length > 1 && (
                <>
                    <button
                        type="button"
                        onClick={() => {
                            prevSlide();
                            setIsAutoPlaying(false);
                            setTimeout(() => setIsAutoPlaying(true), 10000);
                        }}
                        className="hidden md:flex absolute left-[10px] sm:left-10 top-1/2 -translate-y-1/2 w-[41px] h-[32px] items-center justify-center text-[#FFFFFF] hover:opacity-75 transition-opacity duration-300 z-20 drop-shadow-[0_1px_4px_rgba(0,0,0,0.6)]"
                        aria-label="Previous slide"
                    >
                        <svg
                            width="41"
                            height="16"
                            viewBox="0 0 41 16"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            aria-hidden="true"
                        >
                            <path
                                d="M40 8H1.5M1.5 8L8.5 1M1.5 8L8.5 15"
                                stroke="currentColor"
                                strokeWidth="1.25"
                            />
                        </svg>
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            nextSlide();
                            setIsAutoPlaying(false);
                            setTimeout(() => setIsAutoPlaying(true), 10000);
                        }}
                        className="hidden md:flex absolute right-[10px] sm:right-10 top-1/2 -translate-y-1/2 w-[41px] h-[32px] items-center justify-center text-[#FFFFFF] hover:opacity-75 transition-opacity duration-300 z-20 drop-shadow-[0_1px_4px_rgba(0,0,0,0.6)]"
                        aria-label="Next slide"
                    >
                        <svg
                            width="41"
                            height="16"
                            viewBox="0 0 41 16"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            aria-hidden="true"
                        >
                            <path
                                d="M1 8H39.5M39.5 8L32.5 1M39.5 8L32.5 15"
                                stroke="currentColor"
                                strokeWidth="1.25"
                            />
                        </svg>
                    </button>
                </>
            )}

            {/* Bullets Navigation (8x8 white circles, 0px 6px margin) */}
            {displaySlides.length > 1 && (
                <div className="absolute bottom-6 left-0 right-0 h-[24px] flex items-center justify-center z-20">
                    {displaySlides.map((_, index) => (
                        <button
                            key={index}
                            type="button"
                            onClick={() => goToSlide(index)}
                            className={`w-[8px] h-[8px] mx-[6px] rounded-full bg-[#FFFFFF] transition-opacity duration-300 ${
                                index === currentIndex
                                    ? 'opacity-100'
                                    : 'opacity-45 hover:opacity-80'
                            }`}
                            aria-label={`Go to slide ${index + 1}`}
                        />
                    ))}
                </div>
            )}
        </section>
    );
}
