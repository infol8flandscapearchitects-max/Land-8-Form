import { Metadata } from 'next';
import Link from 'next/link';
import { Shield, ArrowLeft } from 'lucide-react';

export const metadata: Metadata = {
    title: 'Privacy Policy | LAND 8 FORM',
    description: 'Read how LAND 8 FORM collects, uses, and protects your personal information when you visit our website or contact us.',
};

const sections = [
    {
        title: '1. Information We Collect',
        content: [
            'When you visit our website or submit an inquiry through our contact form, we may collect personal details such as your full name, email address, phone number, alternative phone number, subject, and message content.',
            'We may also automatically collect basic technical information such as browser type, device type, operating system, referring pages, and general usage analytics to help us maintain and improve the website experience.',
        ],
    },
    {
        title: '2. How We Use Your Information',
        content: [
            'We use the information you provide to respond to your inquiries, discuss landscape architecture and design services, share project updates, evaluate career applications, and improve our website and client communication.',
            'We do not sell, rent, or trade your personal information to third parties for marketing purposes.',
        ],
    },
    {
        title: '3. Data Storage and Security',
        content: [
            'Your contact submissions and website data are stored securely using industry-standard cloud infrastructure with access controls.',
            'While we take reasonable technical and organizational precautions to protect your information, no method of transmission over the internet or electronic storage is completely secure, and we cannot guarantee absolute security.',
        ],
    },
    {
        title: '4. Cookies and Third-Party Services',
        content: [
            'Our website may use essential cookies or similar technologies to support core site functionality and improve performance.',
            'Links to external websites (such as Instagram, LinkedIn, YouTube, Pinterest, or Google Maps) are governed by the privacy policies of those respective platforms. LAND 8 FORM is not responsible for the privacy practices of third-party websites.',
        ],
    },
    {
        title: '5. Your Rights',
        content: [
            'You may request access to, correction of, or deletion of the personal information you have submitted to us via our contact form.',
            'To exercise these rights or ask questions about your data, please reach out to us using the contact details listed below.',
        ],
    },
    {
        title: '6. Changes to This Policy',
        content: [
            'We may update this Privacy Policy from time to time to reflect changes in our practices or legal requirements. Any updates will be posted on this page with a revised effective date.',
        ],
    },
    {
        title: '7. Contact Us',
        content: [
            'If you have any questions or concerns regarding this Privacy Policy, please contact LAND 8 FORM:',
            'Email: info.l8flandscapearchitects@gmail.com',
            'Phone: +91 9948586888',
            'Address: 867, Road:45, CBI Colony, Jubilee Hills, Hyderabad, Telangana 500033',
        ],
    },
];

export default function PrivacyPolicyPage() {
    return (
        <div className="pt-20 min-h-screen pb-16 sm:pb-24">
            {/* Hero Header */}
            <section className="relative py-14 sm:py-20 md:py-24 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-[var(--background)] via-[var(--background-secondary)] to-[var(--background)]" />
                <div className="absolute top-0 left-1/4 w-72 sm:w-96 h-72 sm:h-96 bg-[var(--primary-accent)]/10 rounded-full blur-3xl pointer-events-none" />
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
                            <Shield className="text-[var(--primary-accent)]" size={22} />
                        </div>
                        <span className="pill-badge">Legal</span>
                    </div>

                    <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-[var(--text-primary)] mb-4 leading-tight">
                        Privacy Policy
                    </h1>
                    <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl leading-relaxed">
                        Your privacy matters to us. This policy explains how LAND 8 FORM collects,
                        uses, and safeguards personal information shared through our website.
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
                                href="/terms"
                                className="text-[var(--primary-accent)] hover:underline font-medium"
                            >
                                Terms &amp; Conditions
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
