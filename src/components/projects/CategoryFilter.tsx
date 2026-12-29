'use client';

import { motion } from 'framer-motion';
import { ProjectCategory } from '@/lib/types/database';

interface CategoryFilterProps {
    categories: ProjectCategory[];
    selectedCategory: string | null;
    onSelectCategory: (categoryId: string | null) => void;
}

export default function CategoryFilter({
    categories,
    selectedCategory,
    onSelectCategory,
}: CategoryFilterProps) {
    // Only display real categories from the database so filters always match real project IDs
    const displayCategories = categories;

    if (displayCategories.length === 0) {
        return null;
    }

    return (
        <div className="overflow-x-auto pb-3 -mx-4 px-4 sm:-mx-6 sm:px-6 scrollbar-hide">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="flex items-center gap-2 sm:gap-3 min-w-max"
            >
                {/* All Tab */}
                <button
                    onClick={() => onSelectCategory(null)}
                    className={`px-4 sm:px-6 py-2.5 sm:py-3 rounded-full font-semibold text-xs sm:text-sm transition-all duration-300 whitespace-nowrap ${selectedCategory === null
                        ? 'bg-[var(--primary-accent)] text-white shadow-lg shadow-[var(--primary-accent)]/30'
                        : 'bg-[var(--background)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--background-secondary)] border border-[var(--glass-border)]'
                        }`}
                >
                    All
                </button>

                {/* Category Tabs */}
                {displayCategories.map((category) => (
                    <button
                        key={category.id}
                        onClick={() => onSelectCategory(category.id || null)}
                        className={`px-4 sm:px-6 py-2.5 sm:py-3 rounded-full font-semibold text-xs sm:text-sm transition-all duration-300 whitespace-nowrap ${selectedCategory === category.id
                            ? 'bg-[var(--primary-accent)] text-white shadow-lg shadow-[var(--primary-accent)]/30'
                            : 'bg-[var(--background)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--background-secondary)] border border-[var(--glass-border)]'
                            }`}
                    >
                        {category.name}
                    </button>
                ))}
            </motion.div>
        </div>
    );
}
