import { Metadata } from 'next';
import { getProjects } from '@/lib/queries';
import WorkGallery from '@/components/work/WorkGallery';
import styles from '@/components/work/WorkGallery.module.css';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: 'Work | LAND 8 FORM',
    description: 'Selected landscape architecture, residential, commercial, and hospitality work by LAND 8 FORM.',
};

export default async function WorkPage() {
    const { projects } = await getProjects();

    return (
        <div className={styles.workPage}>
            <section className={styles.introSection}>
                <h1 className={styles.heading}>Work</h1>
                <p className={styles.introCopy}>
                    A curated visual index of LAND 8 FORM landscapes, residences, and public spaces.
                </p>
                <div className={styles.divider} aria-hidden="true" />
            </section>

            <section className={styles.gridSection} aria-label="Selected work gallery">
                <WorkGallery projects={projects} />
            </section>
        </div>
    );
}
