import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import PageBanner from '@/components/common/PageBanner';
import { PROJECT_INFO } from '@/lib/diwaliSkyzData';
import { DEFAULT_SITE_URL, buildPageMetadata } from '@/config/routeMeta';

export const metadata = buildPageMetadata('/terms-and-conditions');

export default function TermsAndConditionsPage() {
  return (
    <div>
      <PageBanner
        eyebrow="LEGAL & GOVERNANCE"
        title="Terms &"
        accent="Conditions"
        description="Terms & Conditions governing access to and use of the DIWALI SKYZ website, project information, enquiries, and promotional offers."
        breadcrumbLabel="Terms & Conditions"
        badges={['Last Updated: December 18, 2026', 'Vaishnodevi Circle, Ahmedabad']}
        actions={
          <Link
            href="/privacy-policy"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#c49a52] hover:bg-[#9e7839] text-white text-xs font-semibold uppercase tracking-[0.16em] transition-colors"
          >
            <span>Privacy Policy</span>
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
                Welcome to <strong>DIWALI SKYZ</strong> (
                <a
                  href={`${DEFAULT_SITE_URL}/`}
                  className="text-[#22233b] underline decoration-[#c49a52]/60 underline-offset-4 hover:text-[#c49a52]"
                >
                  {DEFAULT_SITE_URL}/
                </a>
                ). These Terms &amp; Conditions govern your access to and use of this website. By
                accessing or using this website, you agree to comply with these terms.
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="text-2xl font-serif font-bold text-[#181a2f]">1. About Us</h2>
              <p>
                <strong>DIWALI SKYZ</strong> is a residential real estate project promoted by{' '}
                <strong>D.B. Corporation</strong>, located near Vaishnodevi Circle, Ahmedabad,
                Gujarat, India.
              </p>
              <p>
                The website provides information about the project, including residential apartments,
                amenities, location, specifications, brochures and enquiry facilities.
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="text-2xl font-serif font-bold text-[#181a2f]">2. Acceptance of Terms</h2>
              <p>
                By accessing this website, you acknowledge that you have read, understood and agreed
                to these Terms &amp; Conditions. If you do not agree with these terms, please
                discontinue using this website.
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="text-2xl font-serif font-bold text-[#181a2f]">
                3. Website Information and Accuracy
              </h2>
              <p>
                We make reasonable efforts to ensure that the information displayed on this website
                is accurate and up to date. However:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>
                  Project details, specifications, layouts, amenities and images are provided for
                  general informational purposes.
                </li>
                <li>
                  Images, illustrations and visual representations may be artistic impressions and
                  may differ from the actual project.
                </li>
                <li>
                  Prices, availability, specifications and other project details may change without
                  prior notice, subject to applicable laws.
                </li>
                <li>
                  Visitors are advised to independently verify all relevant information before making
                  any property-related decision.
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h2 className="text-2xl font-serif font-bold text-[#181a2f]">4. Property Enquiries</h2>
              <p>
                Users may submit enquiries through the website by providing their name, phone
                number, email address or other requested information.
              </p>
              <p>
                By submitting an enquiry, you agree that our representatives may contact you through
                phone calls, SMS, WhatsApp or email regarding the project, subject to applicable
                laws and your communication preferences.
              </p>
              <p>
                Submitting an enquiry does not constitute a booking, purchase agreement or
                confirmation of property availability.
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="text-2xl font-serif font-bold text-[#181a2f]">
                5. Intellectual Property Rights
              </h2>
              <p>
                All website content, including text, images, graphics, logos, designs, brochures and
                other materials, is protected by applicable intellectual property laws.
              </p>
              <p>
                Users may not reproduce, distribute, modify, publish or commercially exploit any
                website content without prior written permission from the rightful owner.
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="text-2xl font-serif font-bold text-[#181a2f]">
                6. User Responsibilities
              </h2>
              <p>By using this website, you agree:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>To provide accurate and genuine information when submitting enquiries.</li>
                <li>Not to use the website for unlawful or fraudulent purposes.</li>
                <li>Not to attempt unauthorized access to the website or its servers.</li>
                <li>Not to upload or transmit malicious software or harmful content.</li>
                <li>Not interfering with the website&apos;s functionality or security.</li>
              </ul>
            </div>

            <div className="space-y-3">
              <h2 className="text-2xl font-serif font-bold text-[#181a2f]">7. Third-Party Links</h2>
              <p>
                This website may contain links to third-party websites or services for additional
                information or convenience.
              </p>
              <p>
                We do not control or take responsibility for the content, privacy practices,
                accuracy or services offered by these external websites.
              </p>
              <p>Users accessing third-party websites do so at their own discretion.</p>
            </div>

            <div className="space-y-3">
              <h2 className="text-2xl font-serif font-bold text-[#181a2f]">
                8. Limitation of Liability
              </h2>
              <p>
                To the maximum extent permitted by applicable law, we shall not be liable for:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Any temporary interruption or unavailability of the website.</li>
                <li>Any inaccuracies or omissions in general website information.</li>
                <li>Any loss arising from reliance on information published on the website.</li>
                <li>Any issues arising from third-party websites or services.</li>
              </ul>
              <p>
                Nothing in these terms excludes liability that cannot legally be excluded under
                applicable law.
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="text-2xl font-serif font-bold text-[#181a2f]">
                9. Real Estate Regulatory Compliance
              </h2>
              <p>
                All property-related transactions, commitments and obligations shall be governed by
                the applicable booking documents, agreements, approved plans and relevant real
                estate laws, including the Real Estate (Regulation and Development) Act, 2016.
              </p>
              <p>
                In case of any inconsistency, the applicable legal documents and statutory
                requirements shall prevail.
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="text-2xl font-serif font-bold text-[#181a2f]">
                10. Promotional Offer – 50 Grams of Gold
              </h2>
              <p>
                DIWALI SKYZ is introducing a limited-period promotional offer under which the first
                10 eligible customers can receive <strong>50 grams of gold</strong> each, subject to
                the following terms and conditions:
              </p>
              <ol className="list-decimal pl-6 space-y-2">
                <li>The offer is exclusively available to the first 10 eligible customers.</li>
                <li>
                  The offer is valid until <strong>31 January 2027</strong>.
                </li>
                <li>
                  Eligibility shall be determined based on the applicable booking terms, successful
                  completion of booking formalities and verification by the developer.
                </li>
                <li>
                  Customers shall be eligible for the 50 grams of gold benefit only after completing{' '}
                  <strong>100% payment of the booked property</strong> in accordance with the
                  payment schedule and payment terms mutually agreed upon with the developer.
                </li>
                <li>
                  Customers making payments through instalments shall also be eligible, provided the
                  entire property payment is completed within the agreed payment schedule and all
                  applicable booking and promotional offer conditions are fulfilled.
                </li>
                <li>
                  The gold benefit shall be handed over after successful verification and
                  confirmation of the customer&apos;s full payment by the developer.
                </li>
                <li>
                  Customers with outstanding property dues shall not be eligible to receive the gold
                  benefit until the entire payment has been completed.
                </li>
                <li>
                  The offer is non-transferable and cannot be exchanged for cash unless expressly
                  permitted by the developer.
                </li>
                <li>
                  The offer cannot be combined with other promotional schemes unless specifically
                  authorized by the developer.
                </li>
                <li>
                  D.B. Corporation reserves the right to modify, suspend or withdraw the offer,
                  subject to applicable laws and existing customer commitments.
                </li>
                <li>
                  Additional terms regarding eligibility, verification, delivery and redemption may
                  apply and will be communicated by the developer.
                </li>
              </ol>
            </div>

            <div className="space-y-3">
              <h2 className="text-2xl font-serif font-bold text-[#181a2f]">11. Privacy</h2>
              <p>
                Your use of this website is also governed by our{' '}
                <Link
                  href="/privacy-policy"
                  className="text-[#22233b] underline decoration-[#c49a52]/60 underline-offset-4 hover:text-[#c49a52]"
                >
                  Privacy Policy
                </Link>
                , which explains how we collect, use, store and protect your personal information.
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="text-2xl font-serif font-bold text-[#181a2f]">12. Changes to Terms</h2>
              <p>
                We reserve the right to update or modify these Terms &amp; Conditions at any time.
                Updated terms will be published on this page with a revised date.
              </p>
              <p>Users are encouraged to review this page periodically.</p>
            </div>

            <div className="space-y-3">
              <h2 className="text-2xl font-serif font-bold text-[#181a2f]">
                13. Governing Law and Jurisdiction
              </h2>
              <p>These Terms &amp; Conditions shall be governed by the laws of India.</p>
              <p>
                Any disputes arising from the use of this website shall be subject to the
                jurisdiction of the competent courts in Ahmedabad, Gujarat, subject to applicable
                law.
              </p>
            </div>

            <div className="space-y-3 pt-4 border-t border-[#d8deeb]">
              <h2 className="text-2xl font-serif font-bold text-[#181a2f]">14. Contact Us</h2>
              <p>
                For questions or concerns regarding these Terms &amp; Conditions, please contact us:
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
                By continuing to use this website, you acknowledge that you have read and agreed to
                these Terms &amp; Conditions.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
