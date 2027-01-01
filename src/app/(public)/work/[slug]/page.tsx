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
                                const isMirrored = index % 2 === 1;

                                // Each project renders as a paired row:
                                // Big card (8 cols): project main image + title + status
                                // Small staggered card (4 cols): gallery images from that SAME project
                                const mainCard = (
                                    <article
                                        key={`${project.id}-main`}
                                        className={
                                            isMirrored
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

                                const detailCard = (
                                    <article
                                        key={`${project.id}-detail`}
                                        className={
                                            isMirrored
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

                                return isMirrored ? [detailCard, mainCard] : [mainCard, detailCard];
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
