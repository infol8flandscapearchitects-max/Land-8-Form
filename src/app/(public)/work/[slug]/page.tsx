import { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getProjectCategories, getProjects } from '@/lib/queries';
import styles from '@/components/work/WorkCategoryDetail.module.css';

export const dynamic = 'force-dynamic';

interface WorkCategoryPageProps {
    params: Promise<{ slug: string }>;
}

async function resolveCategory(slugOrId: string) {
    const decoded = decodeURIComponent(slugOrId);
    const categories = await getProjectCategories();
    return (
        categories.find(
            (cat) =>
                cat.slug.toLowerCase() === decoded.toLowerCase() ||
                cat.id === decoded
        ) || null
    );
}

export async function generateMetadata({
    params,
}: WorkCategoryPageProps): Promise<Metadata> {
    const { slug } = await params;
    const category = await resolveCategory(slug);

    if (!category) {
        return { title: 'Work Not Found | LAND 8 FORM' };
    }

    return {
        title: `${category.name} | Work | LAND 8 FORM`,
        description: `Explore ${category.name} landscape architecture projects by LAND 8 FORM.`,
    };
}

export default async function WorkCategoryPage({
    params,
}: WorkCategoryPageProps) {
    const { slug } = await params;
    const category = await resolveCategory(slug);

    if (!category) {
        notFound();
    }

    const { projects } = await getProjects(category.id);

    // Repeating editorial rhythm matching reference DevTools measurements:
    // index % 3 === 0 -> full width (12 cols, 800px height)
    // index % 6 === 1 -> 8 cols left (margin-bottom 128px, padding-right 128px, 640px height)
    // index % 6 === 2 -> 4 cols right (margin-top 256px, margin-bottom 128px, padding-left 32px, 640px height)
    // index % 6 === 4 -> 4 cols left (mirrored offset)
    // index % 6 === 5 -> 8 cols right (mirrored)
    const getLayoutClasses = (index: number) => {
        const mod3 = index % 3;
        if (mod3 === 0) {
            return {
                spanClass: styles.spanFull,
                frameClass: styles.imageFull,
                sizes: '(max-width: 760px) 100vw, 100vw',
            };
        }

        const mod6 = index % 6;
        if (mod6 === 1) {
            return {
                spanClass: styles.spanWideLeft,
                frameClass: styles.imagePair,
                sizes: '(max-width: 760px) 100vw, 66vw',
            };
        }
        if (mod6 === 2) {
            return {
                spanClass: styles.spanNarrowRight,
                frameClass: styles.imagePair,
                sizes: '(max-width: 760px) 100vw, 33vw',
            };
        }
        if (mod6 === 4) {
            return {
                spanClass: styles.spanNarrowLeft,
                frameClass: styles.imagePair,
                sizes: '(max-width: 760px) 100vw, 33vw',
            };
        }
        return {
            spanClass: styles.spanWideRight,
            frameClass: styles.imagePair,
            sizes: '(max-width: 760px) 100vw, 66vw',
        };
    };

    return (
        <div className={styles.page}>
            {/* Two-column editorial header matching reference spacing */}
            <div className={styles.headerContainer}>
                <div className={styles.headerRow}>
                    <div className={styles.headerCol}>
                        <div className={styles.titleSection}>
                            <h1 className={styles.title}>{category.name}</h1>
                        </div>
                    </div>

                    <div className={styles.headerCol}>
                        <div className={styles.introSection}>
                            <p className={styles.introText}>
                                Explore our {category.name.toLowerCase()} projects where landscape architecture, ecological performance, and thoughtful design come together to create lasting spaces.
                            </p>
                            <span className={styles.backLinkWrap}>
                                <Link href="/work" className={styles.backLink}>
                                    Back to All Work
                                </Link>
                            </span>
                        </div>
                    </div>
                </div>

                {/* Full-width divider */}
                <div className={styles.dividerWrap}>
                    <hr className={styles.divider} />
                </div>
            </div>

            {/* Portfolio projects section */}
            <section className={styles.portfolioSection} aria-label={`${category.name} projects`}>
                <div className={styles.portfolioContainer}>
                    {projects.length > 0 ? (
                        <div className={styles.portfolioGrid}>
                            {projects.map((project, index) => {
                                const { spanClass, frameClass, sizes } = getLayoutClasses(index);
                                const statusText = project.status
                                    ? project.status.toUpperCase()
                                    : null;

                                return (
                                    <article
                                        key={project.id}
                                        className={`${styles.projectItem} ${spanClass}`}
                                    >
                                        <Link
                                            href={`/projects/${project.id}`}
                                            className={styles.projectLink}
                                        >
                                            <div className={`${styles.imageFrame} ${frameClass}`}>
                                                <Image
                                                    src={project.image_url}
                                                    alt={project.title}
                                                    fill
                                                    sizes={sizes}
                                                    className={styles.image}
                                                    priority={index === 0}
                                                />
                                            </div>
                                            <h4 className={styles.projectTitle}>
                                                {project.title}
                                            </h4>
                                            {statusText && (
                                                <span className={styles.projectMeta}>
                                                    {statusText}
                                                </span>
                                            )}
                                        </Link>
                                    </article>
                                );
                            })}
                        </div>
                    ) : (
                        <div className={styles.emptyState}>
                            No projects have been added to {category.name} yet.
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}
