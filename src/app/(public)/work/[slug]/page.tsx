import { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getProjectCategories, getProjects } from '@/lib/queries';
import ProjectPreviewImage from '@/components/work/ProjectPreviewImage';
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
                                const statusText = project.status
                                    ? project.status.toUpperCase()
                                    : null;
                                const galleryImages = Array.isArray(project.gallery_images)
                                    ? project.gallery_images.filter(Boolean)
                                    : [];
                                const smallCardImages =
                                    galleryImages.length > 0
                                        ? galleryImages
                                        : [project.image_url];
                                const mod3 = index % 3;

                                // Repeating editorial rhythm matching the reference screenshot:
                                // mod3 === 0: Full-width card (12 cols, 800px)
                                // mod3 === 1: Staggered pair -> Small-Left (gallery images of this project) + Wide-Right (main image + title)
                                // mod3 === 2: Staggered pair -> Wide-Left (main image + title) + Small-Right (gallery images of this project)
                                if (mod3 === 0) {
                                    return (
                                        <article
                                            key={project.id}
                                            className={`${styles.projectItem} ${styles.spanFull}`}
                                        >
                                            <Link
                                                href={`/projects/${project.id}`}
                                                className={styles.projectLink}
                                            >
                                                <div className={`${styles.imageFrame} ${styles.imageFull}`}>
                                                    <Image
                                                        src={project.image_url}
                                                        alt={project.title}
                                                        fill
                                                        sizes="100vw"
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
                                }

                                const isSmallLeft = mod3 === 1;

                                const mainCard = (
                                    <article
                                        key={`${project.id}-main`}
                                        className={
                                            isSmallLeft
                                                ? styles.spanWideRight
                                                : styles.spanWideLeft
                                        }
                                    >
                                        <Link
                                            href={`/projects/${project.id}`}
                                            className={styles.projectLink}
                                        >
                                            <div className={`${styles.imageFrame} ${styles.imagePair}`}>
                                                <Image
                                                    src={project.image_url}
                                                    alt={project.title}
                                                    fill
                                                    sizes="(max-width: 760px) 100vw, 66vw"
                                                    className={styles.image}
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

                                const detailCard = (
                                    <article
                                        key={`${project.id}-detail`}
                                        className={
                                            isSmallLeft
                                                ? styles.spanNarrowLeft
                                                : styles.spanNarrowRight
                                        }
                                    >
                                        <Link
                                            href={`/projects/${project.id}`}
                                            className={styles.projectLink}
                                            aria-label={`View more images of ${project.title}`}
                                        >
                                            <div className={`${styles.imageFrame} ${styles.imagePair}`}>
                                                <ProjectPreviewImage
                                                    images={smallCardImages}
                                                    alt={project.title}
                                                    sizes="(max-width: 760px) 100vw, 33vw"
                                                    className={styles.image}
                                                />
                                            </div>
                                        </Link>
                                    </article>
                                );

                                return isSmallLeft
                                    ? [detailCard, mainCard]
                                    : [mainCard, detailCard];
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
