import { Metadata } from 'next';
import Link from 'next/link';
import { FileText, ArrowLeft } from 'lucide-react';

export const metadata: Metadata = {
    title: 'Terms & Conditions | LAND 8 FORM',
    description: 'Review the terms and conditions governing the use of the LAND 8 FORM website and portfolio content.',
};

const sections = [
    {
        title: '1. Acceptance of Terms',
        content: [
            'By accessing and using the LAND 8 FORM website, you agree to comply with and be bound by these Terms & Conditions. If you do not agree with any part of these terms, please refrain from using the website.',
        ],
    },
    {
        title: '2. Intellectual Property Rights',
        content: [
            'All content published on this website—including architectural designs, landscape plans, project photographs, renders, drawings, logos, branding, and written descriptions—is the intellectual property of LAND 8 FORM or its respective partners and clients.',
            'You may not copy, reproduce, redistribute, modify, or use any material from this website for commercial or public purposes without prior written permission from LAND 8 FORM.',
        ],
    },
    {
        title: '3. Portfolio and Project Information',
        content: [
            'Project details, visuals, dimensions, timelines, and status indicators (Upcoming, Ongoing, Completed) displayed on this website are provided for informational and showcase purposes only.',
            'Actual designs, specifications, and deliverables for client commissions are governed strictly by separate written agreements executed between LAND 8 FORM and the client.',
        ],
    },
    {
        title: '4. User Conduct',
        content: [
            'When using this website or submitting inquiries through our contact form, you agree to provide accurate information and not to submit unlawful, harmful, misleading, or malicious content.',
            'You must not attempt to interfere with the security, availability, or normal operation of the website or its underlying services.',
        ],
    },
    {
        title: '5. Third-Party Links',
        content: [
            'Our website may contain links to third-party platforms and services such as social media profiles and mapping tools. These links are provided for your convenience only, and LAND 8 FORM does not endorse or assume responsibility for the content, accuracy, or practices of any external website.',
        ],
    },
    {
        title: '6. Limitation of Liability',
        content: [
            'LAND 8 FORM strives to keep all information on this website accurate and up to date, but makes no warranties regarding completeness, reliability, or uninterrupted availability.',
            'To the fullest extent permitted by applicable law, LAND 8 FORM shall not be liable for any direct, indirect, incidental, or consequential damages arising from your use of, or inability to use, this website.',
        ],
    },
    {
        title: '7. Governing Law',
        content: [
            'These Terms & Conditions shall be governed by and construed in accordance with the laws of India. Any disputes arising in connection with these terms shall be subject to the exclusive jurisdiction of the courts in Hyderabad, Telangana.',
        ],
    },
    {
        title: '8. Changes to These Terms',
        content: [
            'LAND 8 FORM reserves the right to revise these Terms & Conditions at any time without prior notice. Continued use of the website after changes are posted constitutes your acceptance of the updated terms.',
        ],
    },
    {
        title: '9. Contact Information',
        content: [
            'For questions about these Terms & Conditions, please reach out to us:',
            'Email: info.l8flandscapearchitects@gmail.com',
            'Phone: +91 9948586888',
            'Address: 867, Road:45, CBI Colony, Jubilee Hills, Hyderabad, Telangana 500033',
        ],
    },
];

export default function TermsAndConditionsPage() {
    return (
        <div className="pt-20 min-h-screen pb-16 sm:pb-24">
            {/* Hero Header */}
            <section className="relative py-14 sm:py-20 md:py-24 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-[var(--background)] via-[var(--background-secondary)] to-[var(--background)]" />
                <div className="absolute top-0 right-1/4 w-72 sm:w-96 h-72 sm:h-96 bg-[var(--primary-accent)]/10 rounded-full blur-3xl pointer-events-none" />
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 max-w-4xl">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-[var(--primary-accent)] transition-colors mb-6 sm:mb-8"
                    >
                        <ArrowLeft size={16} />
                        Back to Home
                    </Link>

                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-[var(--primary-accent)]/15 border border-[var(--primary-accent)]/30 flex items-center justify-center flex-shrink-0">
                            <FileText className="text-[var(--primary-accent)]" size={22} />
                        </div>
                        <span className="pill-badge">Legal</span>
                    </div>

                    <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-[var(--text-primary)] mb-4 leading-tight">
                        Terms &amp; Conditions
                    </h1>
                    <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl leading-relaxed">
                        Please read these terms and conditions carefully before using the
                        LAND 8 FORM website and viewing our portfolio.
                    </p>
                    <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-4">
                        Last updated: December 29, 2026
                    </p>
                </div>
            </section>

            {/* Content */}
            <section className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
                <div className="glass rounded-2xl p-6 sm:p-8 md:p-12 space-y-8 sm:space-y-10">
                    {sections.map((section) => (
                        <div key={section.title} className="space-y-3">
                            <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                                {section.title}
                            </h2>
                            <div className="space-y-3 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed break-words">
                                {section.content.map((paragraph, idx) => (
                                    <p key={idx}>{paragraph}</p>
                                ))}
                            </div>
                        </div>
                    ))}

                    <div className="pt-6 border-t border-[var(--glass-border)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <p className="text-xs sm:text-sm text-[var(--text-muted)]">
                            Also review our{' '}
                            <Link
                                href="/privacy"
                                className="text-[var(--primary-accent)] hover:underline font-medium"
                            >
                                Privacy Policy
                            </Link>
                            .
                        </p>
                        <Link href="/contact" className="btn-primary text-sm w-full sm:w-auto">
                            Contact Us
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}
