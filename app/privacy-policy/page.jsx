import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import PageBanner from '@/components/common/PageBanner';
import { PROJECT_INFO } from '@/lib/diwaliSkyzData';
import { DEFAULT_SITE_URL, buildPageMetadata } from '@/config/routeMeta';

export const metadata = buildPageMetadata('/privacy-policy');

export default function PrivacyPolicyPage() {
  return (
    <div>
      <PageBanner
        eyebrow="DATA PROTECTION & PRIVACY"
        title="Privacy"
        accent="Policy"
        description="How DIWALI SKYZ collects, uses, stores, and safeguards personal information when you browse our website or submit an enquiry."
        breadcrumbLabel="Privacy Policy"
        badges={['Last Updated: December 18, 2026', 'Vaishnodevi Circle, Ahmedabad']}
        actions={
          <Link
            href="/terms-and-conditions"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#c49a52] hover:bg-[#9e7839] text-white text-xs font-semibold uppercase tracking-[0.16em] transition-colors"
          >
            <span>Terms &amp; Conditions</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        }
      />

      <section className="py-16 sm:py-20 bg-[#f3f5fa]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl border border-[#d8deeb] p-6 sm:p-10 lg:p-12 shadow-sm space-y-8 text-sm sm:text-[15px] text-[#393d58] leading-relaxed">
            <div className="border-b border-[#d8deeb] pb-5 space-y-2">
              <p className="text-xs font-sans font-semibold uppercase tracking-[0.18em] text-[#c49a52]">
                Last Updated: December 18, 2026
              </p>
              <p>
                At <strong>DIWALI SKYZ</strong> (
                <a
                  href={`${DEFAULT_SITE_URL}/`}
                  className="text-[#22233b] underline decoration-[#c49a52]/60 underline-offset-4 hover:text-[#c49a52]"
                >
                  {DEFAULT_SITE_URL}/
                </a>
                ), we respect your privacy and are committed to protecting your personal
                information.
              </p>
              <p>
                This Privacy Policy explains how we collect, use, store and protect information when
                you visit our website or submit an enquiry regarding our residential real estate
                project. By using our website, you agree to the practices described in this Privacy
                Policy.
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-2xl font-serif font-bold text-[#181a2f]">
                1. Information We Collect
              </h2>
              <p>We may collect the following types of information:</p>

              <div className="space-y-2">
                <h3 className="text-lg font-serif font-semibold text-[#181a2f]">
                  A. Personal Information
                </h3>
                <p>When you submit an enquiry or contact us through our website, we may collect:</p>
                <ul className="list-disc pl-6 space-y-1.5">
                  <li>Full Name</li>
                  <li>Mobile Number</li>
                  <li>Email Address</li>
                  <li>Location or City</li>
                  <li>Any additional information voluntarily provided through enquiry forms.</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-serif font-semibold text-[#181a2f]">
                  B. Automatically Collected Information
                </h3>
                <p>
                  When you visit our website, certain technical information may be collected
                  automatically, including:
                </p>
                <ul className="list-disc pl-6 space-y-1.5">
                  <li>IP Address</li>
                  <li>Browser Type and Version</li>
                  <li>Device Information</li>
                  <li>Operating System</li>
                  <li>Pages Visited</li>
                  <li>Date and Time of Visits</li>
                  <li>Website Usage and Interaction Data.</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-serif font-semibold text-[#181a2f]">
                  C. Cookies and Tracking Technologies
                </h3>
                <p>
                  Our website may use cookies and similar technologies to improve website
                  functionality, understand visitor behaviors and enhance user experience.
                </p>
                <p>
                  You can manage or disable cookies through your browser settings. Some website
                  features may not function properly if cookies are disabled.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-2xl font-serif font-bold text-[#181a2f]">
                2. How We Use Your Information
              </h2>
              <p>We may use the collected information for the following purposes:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>To respond to your property enquiries.</li>
                <li>To provide project details, brochures and other requested information.</li>
                <li>To contact you regarding apartment availability, pricing and project updates.</li>
                <li>To schedule property visits and consultations.</li>
                <li>To improve website performance and user experience.</li>
                <li>To understand visitor interests and website usage.</li>
                <li>To maintain website security and prevent fraudulent activities.</li>
                <li>To comply with applicable legal and regulatory requirements.</li>
              </ul>
            </div>

            <div className="space-y-3">
              <h2 className="text-2xl font-serif font-bold text-[#181a2f]">
                3. Sharing of Personal Information
              </h2>
              <p>
                We respect your privacy and do not sell or rent your personal information to third
                parties. However, we may share your information in the following circumstances:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>
                  <strong>Authorized Representatives:</strong> With our authorized sales
                  representatives or employees to respond to your enquiries.
                </li>
                <li>
                  <strong>Service Providers:</strong> With trusted third-party service providers who
                  assist with website hosting, analytics, communication and technical operations.
                </li>
                <li>
                  <strong>Legal Requirements:</strong> When disclosure is required by law, court
                  order or government authorities.
                </li>
                <li>
                  <strong>Business Protection:</strong> When necessary to protect our legal rights,
                  website security or legitimate business interests.
                </li>
              </ul>
              <p>
                Any sharing of personal information will be subject to applicable data protection
                requirements.
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="text-2xl font-serif font-bold text-[#181a2f]">4. Data Security</h2>
              <p>
                We implement reasonable technical and organizational security measures to protect
                your personal information against unauthorized access, alteration, disclosure or
                destruction.
              </p>
              <p>
                However, no method of internet transmission or electronic storage is completely
                secure. Therefore, we cannot guarantee absolute security of information transmitted
                through the internet.
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="text-2xl font-serif font-bold text-[#181a2f]">5. Data Retention</h2>
              <p>
                We retain personal information only for as long as reasonably necessary to fulfil the
                purposes described in this Privacy Policy, respond to enquiries, maintain business
                records and comply with applicable legal obligations.
              </p>
              <p>
                When information is no longer required, we take reasonable steps to delete or
                anonymize it, subject to applicable legal requirements.
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="text-2xl font-serif font-bold text-[#181a2f]">
                6. Third-Party Websites
              </h2>
              <p>
                Our website may contain links to external websites, including social media
                platforms, map services or other third-party resources.
              </p>
              <p>
                We are not responsible for the privacy policies, security practices or content of
                these external websites. We recommend reviewing their respective privacy policies
                before sharing personal information.
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="text-2xl font-serif font-bold text-[#181a2f]">
                7. Your Privacy Rights
              </h2>
              <p>Subject to applicable laws, you may have the right to:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Request information about the personal data we process.</li>
                <li>Request correction or updating of inaccurate personal information.</li>
                <li>Request deletion of personal information where legally permissible.</li>
                <li>Withdraw consent for activities based on your consent.</li>
                <li>Opt out of promotional communications.</li>
                <li>
                  Raise concerns or submit grievances regarding the processing of your personal
                  information.
                </li>
              </ul>
              <p>To exercise these rights, please contact us using the details provided below.</p>
            </div>

            <div className="space-y-3">
              <h2 className="text-2xl font-serif font-bold text-[#181a2f]">
                8. Marketing and Communication
              </h2>
              <p>
                If you submit an enquiry through our website, you may receive communications
                regarding your enquiry, project information, property updates and related services.
              </p>
              <p>
                You may opt out of promotional communications at any time by contacting us or using
                the unsubscribe facility where available. Any communication will be conducted in
                accordance with applicable consent and communication requirements.
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="text-2xl font-serif font-bold text-[#181a2f]">
                9. Children&apos;s Privacy
              </h2>
              <p>
                Our website is intended for general audiences interested in real estate information
                and is not specifically designed for children.
              </p>
              <p>
                We do not knowingly collect personal information from children in violation of
                applicable laws.
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="text-2xl font-serif font-bold text-[#181a2f]">
                10. Changes to This Privacy Policy
              </h2>
              <p>
                We may update this Privacy Policy from time to time to reflect changes in our
                website, business practices or applicable legal requirements.
              </p>
              <p>
                Any changes will be published on this page with an updated revision date. We
                encourage visitors to review this Privacy Policy periodically.
              </p>
            </div>

            <div className="space-y-3 pt-4 border-t border-[#d8deeb]">
              <h2 className="text-2xl font-serif font-bold text-[#181a2f]">11. Contact Us</h2>
              <p>
                If you have any questions, concerns or requests regarding this Privacy Policy or the
                handling of your personal information, please contact us:
              </p>
              <div className="p-5 rounded-xl bg-[#f3f5fa] border border-[#d8deeb] space-y-1.5 text-sm">
                <p>
                  <strong>Project:</strong> {PROJECT_INFO.name}
                </p>
                <p>
                  <strong>Developer:</strong> D.B. Corporation
                </p>
                <p>
                  <strong>Location:</strong> {PROJECT_INFO.address}
                </p>
                <p>
                  <strong>Email:</strong>{' '}
                  <a
                    href={PROJECT_INFO.contact.emailHref}
                    className="text-[#22233b] underline decoration-[#c49a52]/60 underline-offset-4 hover:text-[#c49a52]"
                  >
                    {PROJECT_INFO.contact.email}
                  </a>
                </p>
                <p>
                  <strong>Phone:</strong>{' '}
                  <a
                    href={PROJECT_INFO.contact.phoneHref}
                    className="text-[#22233b] underline decoration-[#c49a52]/60 underline-offset-4 hover:text-[#c49a52]"
                  >
                    {PROJECT_INFO.contact.phoneDisplay}
                  </a>
                </p>
              </div>
              <p className="pt-2">
                We will make reasonable efforts to address your concerns in accordance with
                applicable laws. Thank you for visiting DIWALI SKYZ. We value your trust and
                respect your privacy.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
