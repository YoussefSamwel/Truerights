import Link from 'next/link';
import { Shield } from 'lucide-react';

export const metadata = {
  title: 'Privacy Policy | TrueRights',
  description: 'Learn how TrueRights collects, uses, and protects your personal information.',
};

const sections = [
  {
    title: 'Information We Collect',
    content: `We collect information you provide directly to us when you submit a case evaluation form, contact us, or interact with our services. This may include:

• **Personal identifiers**: Full name, date of birth, Social Security Number (for case verification purposes only), current and former home addresses.
• **Contact information**: Phone numbers, email addresses.
• **Employment & case information**: Employer names, employment dates, job titles, wages, case type details (Employment, Workers' Compensation, Personal Injury), and a description of the incident or claim.
• **Technical data**: IP address, browser type, device information, pages visited, and time spent on our site, collected automatically via cookies and similar tracking technologies.`,
  },
  {
    title: 'How We Use Your Information',
    content: `TrueRights uses the information we collect for the following purposes:

• **Case evaluation & referral**: To assess your potential legal claim and connect you with a qualified participating attorney or law firm.
• **Communication**: To contact you regarding your case, send updates, and respond to your inquiries.
• **Service improvement**: To analyze usage patterns, improve our website, and enhance the client experience.
• **Legal compliance**: To comply with applicable laws, regulations, and court orders.
• **Internal operations**: For record-keeping, billing, and administrative purposes related to our marketing program.`,
  },
  {
    title: 'SMS & Phone Communications',
    content: `By submitting your phone number through our intake form or any contact form on this website, you consent to receive calls and/or SMS text messages from TrueRights and participating attorneys at the number provided, including via automated dialing systems. Message and data rates may apply.

**SMS Opt-In Data**: Phone numbers collected for the purpose of SMS communications are **not shared with any third-party or affiliate company for marketing purposes.** You may opt out of SMS messages at any time by replying STOP to any text message received from us.`,
  },
  {
    title: 'Information Sharing & Disclosure',
    content: `We do not sell your personal information. We may share your information in the following limited circumstances:

• **Participating attorneys**: We share your case information with attorneys and law firms participating in our joint advertising program for the purpose of evaluating and potentially representing your case.
• **Service providers**: We may share information with trusted third-party vendors who assist us in operating our website and business (e.g., CRM software, hosting providers, analytics tools), subject to confidentiality obligations.
• **Legal requirements**: We may disclose information if required by law, subpoena, or governmental authority.
• **Business transfers**: In the event of a merger, acquisition, or sale of assets, your information may be transferred as part of that transaction.

A full list of attorneys participating in this joint advertising program is available upon request at our corporate office.`,
  },
  {
    title: 'Cookies & Tracking Technologies',
    content: `Our website uses cookies and similar technologies (such as web beacons and pixels) to enhance your browsing experience and collect analytical data. Types of cookies we use include:

• **Essential cookies**: Required for the website to function properly.
• **Analytics cookies**: Help us understand how visitors interact with our site (e.g., Google Analytics).
• **Marketing cookies**: Used to deliver relevant advertisements.

You may disable cookies through your browser settings; however, doing so may affect certain website functionality.`,
  },
  {
    title: 'Data Security',
    content: `We implement industry-standard technical and organizational security measures to protect your personal information from unauthorized access, alteration, disclosure, or destruction. These measures include:

• Secure HTTPS encryption on all pages.
• Role-based access controls on our internal CRM platform.
• Row-level security policies on our backend database.
• Regular security reviews and access audits.

While we take these precautions seriously, no method of transmission over the Internet is 100% secure. We cannot guarantee absolute security of your data.`,
  },
  {
    title: 'Your Rights & Choices',
    content: `Depending on your state of residence, you may have the following rights regarding your personal information:

• **Access**: Request a copy of the personal information we hold about you.
• **Correction**: Request that we correct inaccurate or incomplete information.
• **Deletion**: Request that we delete your personal information, subject to certain legal exceptions.
• **Opt-Out**: Opt out of marketing communications at any time by contacting us or using the unsubscribe link in our emails.

**California Residents**: Under the California Consumer Privacy Act (CCPA), you have additional rights including the right to know, the right to delete, and the right to non-discrimination. To exercise your rights, please contact us using the information below.`,
  },
  {
    title: 'Children\'s Privacy',
    content: `Our services are not directed to individuals under the age of 18. We do not knowingly collect personal information from children. If you believe we have inadvertently collected information from a minor, please contact us immediately and we will take steps to delete such information.`,
  },
  {
    title: 'Third-Party Links',
    content: `Our website may contain links to third-party websites. We are not responsible for the privacy practices or content of those sites. We encourage you to review the privacy policies of any third-party sites you visit.`,
  },
  {
    title: 'Changes to This Privacy Policy',
    content: `We may update this Privacy Policy from time to time. Any changes will be posted on this page with a revised "Last Updated" date. We encourage you to review this policy periodically to stay informed about how we protect your information. Your continued use of our services after changes are posted constitutes your acceptance of the revised policy.`,
  },
  {
    title: 'Contact Us',
    content: `If you have any questions, concerns, or requests regarding this Privacy Policy or our data practices, please contact us:

• **Email**: support@truerights.com
• **Phone**: 323-558-1990
• **Hours**: Mon-Fri 9am-8pm · Sat-Sun 9am-6pm`,
  },
];

function renderContent(content: string) {
  return content.split('\n').map((line, i) => {
    if (!line.trim()) return <br key={i} />;
    // Handle bullet points
    if (line.startsWith('•')) {
      const text = line.slice(1).trim();
      return (
        <li key={i} className="ml-4 mb-1.5 text-gray-700 leading-relaxed">
          <span dangerouslySetInnerHTML={{ __html: text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
        </li>
      );
    }
    return (
      <p key={i} className="mb-3 text-gray-700 leading-relaxed"
        dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }}
      />
    );
  });
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gray-50">

      {/* Hero Header */}
      <div className="bg-blue-900 text-white py-10 sm:py-16 px-4 border-b-4 border-yellow-500">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight mb-2 sm:mb-3">Privacy Policy</h1>
          <p className="text-blue-200 text-sm sm:text-base">Last Updated: February 20, 2026</p>
        </div>
      </div>

      {/* Intro Banner */}
      <div className="bg-yellow-50 border-b border-yellow-200 px-4 py-5">
        <div className="max-w-4xl mx-auto text-sm text-yellow-900 leading-relaxed text-pretty">
          <strong>Important:</strong> TrueRights (&quot;we,&quot; &quot;our,&quot; or &quot;us&quot;) is a legal marketing and advertising program, not a law firm. This Privacy Policy explains how we collect, use, disclose, and protect information you provide through our website at <strong>truerights.com</strong>. By using our site, you agree to the practices described herein.
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12 space-y-6 sm:space-y-10">
        {sections.map((section, idx) => (
          <div key={idx} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 sm:p-8">
            <div className="flex items-center gap-3 mb-5 pb-4 border-b border-gray-100">
              <span className="w-8 h-8 rounded-full bg-blue-900 text-white text-sm font-bold flex items-center justify-center flex-shrink-0">
                {idx + 1}
              </span>
              <h2 className="text-lg sm:text-xl font-bold text-blue-900 text-pretty">{section.title}</h2>
            </div>
            <ul className="list-none space-y-0">
              {renderContent(section.content)}
            </ul>
          </div>
        ))}

      </div>
    </div>
  );
}