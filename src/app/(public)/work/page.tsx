import { Metadata } from 'next';
import { getProjectCategories, getProjects } from '@/lib/queries';
import WorkGallery, { WorkGalleryItem } from '@/components/work/WorkGallery';
import styles from '@/components/work/WorkGallery.module.css';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: 'Work | LAND 8 FORM',
    description: 'Explore our landscape architecture work categories by LAND 8 FORM.',
};

export default async function WorkPage() {
    const [categories, projectsResult] = await Promise.all([
        getProjectCategories(),
        getProjects(),
    ]);

    // Map each active Work item to its cover image (or fallback to first project in that category)
    const items: WorkGalleryItem[] = categories.map((category) => {
        const fallbackProject = projectsResult.projects.find(
            (p) => p.category_id === category.id && p.image_url
        );
        return {
            id: category.id,
            title: category.name,
            imageUrl: category.image_url || fallbackProject?.image_url || null,
            href: `/work/${encodeURIComponent(category.slug || category.id)}`,
        };
    });

    return (
        <div className={styles.workPage}>
            <section className={styles.introSection}>
                <h1 className={styles.heading}>Work</h1>
                <p className={styles.introCopy}>
                    Explore our work across landscape architecture typologies, from residences and villas to resorts and public spaces.
                </p>
                <div className={styles.divider} aria-hidden="true" />
            </section>

            <section className={styles.gridSection} aria-label="Work categories gallery">
                <WorkGallery items={items} />
            </section>
        </div>
    );
}
