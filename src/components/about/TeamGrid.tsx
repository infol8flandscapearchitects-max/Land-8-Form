'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Phone } from 'lucide-react';
import { TeamMember } from '@/lib/types/database';

interface TeamGridProps {
    members: TeamMember[];
}

export default function TeamGrid({ members }: TeamGridProps) {
    const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);

    // Lock body scroll and listen for Escape while modal is open
    useEffect(() => {
        if (!selectedMember) return;

        const originalOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setSelectedMember(null);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            document.body.style.overflow = originalOverflow;
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [selectedMember]);

    return (
        <>
            {/* Staggered 4-column grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[20px] py-[20px] w-full items-start">
                {[0, 1, 2, 3].map((colIndex) => {
                    const colMembers = members.filter((_, idx) => idx % 4 === colIndex);
                    const offsetClass =
                        colIndex === 1
                            ? 'lg:pt-28'
                            : colIndex === 3
                                ? 'lg:pt-24'
                                : 'lg:pt-10';

                    return (
                        <div
                            key={colIndex}
                            className={`flex flex-col gap-[32px] w-full ${offsetClass}`}
                        >
                            {colMembers.map((member) => (
                                <button
                                    key={member.id}
                                    type="button"
                                    onClick={() => setSelectedMember(member)}
                                    className="group w-full text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-accent)] rounded-sm"
                                >
                                    {/* Clean portrait image */}
                                    <div className="relative aspect-[3/4] w-full overflow-hidden bg-[var(--background)]">
                                        <Image
                                            src={member.photo_url || '/placeholder-person.jpg'}
                                            alt={member.name}
                                            fill
                                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                                            className="object-cover transition-transform duration-500 group-hover:scale-[1.01]"
                                        />
                                    </div>

                                    {/* Name & role below the photo */}
                                    <div className="pt-4">
                                        <h3 className="text-[20px] font-semibold text-[var(--text-primary)] leading-snug group-hover:text-[var(--primary-accent)] transition-colors">
                                            {member.name}
                                        </h3>
                                        <p className="text-[16px] text-[var(--text-secondary)] mt-1 leading-snug">
                                            {member.position}
                                        </p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    );
                })}
            </div>

            {/* Team Member Detail Popup */}
            <AnimatePresence>
                {selectedMember && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="fixed inset-0 z-[200] bg-[#1e2623]/98 overflow-y-auto"
                        onClick={() => setSelectedMember(null)}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="team-popup-name"
                    >
                        {/* .team_popup_scroll padding: 60px 20px 100px */}
                        <div className="min-h-full w-full px-[10px] sm:px-[20px] pt-[60px] pb-[100px] flex items-start justify-center">
                            {/* .col-12 container max-w-[1184px] */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 20 }}
                                transition={{ duration: 0.3, ease: 'easeOut' }}
                                className="relative w-full max-w-[1184px]"
                                onClick={(e) => e.stopPropagation()}
                            >
                                {/* .team_popup_close: 56x56 circular outline */}
                                <div className="flex justify-end lg:block">
                                    <button
                                        type="button"
                                        onClick={() => setSelectedMember(null)}
                                        aria-label="Close team member details"
                                        className="w-[56px] h-[56px] rounded-full border border-white/30 flex items-center justify-center text-white hover:border-[var(--primary-accent)] hover:text-[var(--primary-accent)] transition-colors cursor-pointer mb-[20px] lg:mb-0 lg:absolute lg:-top-[30px] lg:right-0"
                                    >
                                        <X size={24} strokeWidth={1.5} />
                                    </button>
                                </div>

                                {/* Popup 2-column content */}
                                <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,470px)_minmax(0,470px)] gap-8 lg:gap-16 items-start justify-start lg:pt-8">
                                    {/* Left: Portrait Photo */}
                                    <div className="relative aspect-[3/4] w-full max-w-[470px] overflow-hidden bg-black/20">
                                        <Image
                                            src={selectedMember.photo_url || '/placeholder-person.jpg'}
                                            alt={selectedMember.name}
                                            fill
                                            sizes="(max-width: 1024px) 100vw, 470px"
                                            className="object-cover"
                                            priority
                                        />
                                    </div>

                                    {/* Right: Details */}
                                    <div className="w-full max-w-[470px] text-white">
                                        {/* Name: 42px desktop */}
                                        <h2
                                            id="team-popup-name"
                                            className="text-[32px] sm:text-[42px] font-semibold leading-[1.1] text-white"
                                        >
                                            {selectedMember.name}
                                        </h2>

                                        {/* Role: 16px uppercase */}
                                        <div className="text-[16px] uppercase tracking-[0.06em] leading-[1.4] text-white mt-2">
                                            {selectedMember.position}
                                        </div>

                                        {/* .team_popup_content: padding 20px 0px 30px */}
                                        <div className="pt-[20px] pb-[30px]">
                                            {selectedMember.bio ? (
                                                <p className="text-[20px] leading-[1.5] text-white whitespace-pre-wrap">
                                                    {selectedMember.bio}
                                                </p>
                                            ) : (
                                                <p className="text-[20px] leading-[1.5] text-white/60">
                                                    No description available.
                                                </p>
                                            )}
                                        </div>

                                        {/* Divider & optional contact details */}
                                        {(selectedMember.email || selectedMember.phone) && (
                                            <>
                                                <div className="h-[40px] border-b border-white/20" />
                                                <div className="pt-[40px]">
                                                    <div className="text-[16px] uppercase tracking-[0.06em] leading-[1.4] text-white mb-[10px]">
                                                        Contact
                                                    </div>
                                                    <ul className="py-[10px] space-y-2">
                                                        {selectedMember.email && (
                                                            <li className="min-h-[40px] flex items-center">
                                                                <a
                                                                    href={`mailto:${selectedMember.email}`}
                                                                    className="inline-flex items-center gap-3 text-[20px] text-[#CFCAC9] hover:text-[var(--primary-accent)] transition-colors break-all"
                                                                >
                                                                    <Mail size={18} className="flex-shrink-0" />
                                                                    <span>{selectedMember.email}</span>
                                                                </a>
                                                            </li>
                                                        )}
                                                        {selectedMember.phone && (
                                                            <li className="min-h-[40px] flex items-center">
                                                                <a
                                                                    href={`tel:${selectedMember.phone}`}
                                                                    className="inline-flex items-center gap-3 text-[20px] text-[#CFCAC9] hover:text-[var(--primary-accent)] transition-colors"
                                                                >
                                                                    <Phone size={18} className="flex-shrink-0" />
                                                                    <span>{selectedMember.phone}</span>
                                                                </a>
                                                            </li>
                                                        )}
                                                    </ul>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
