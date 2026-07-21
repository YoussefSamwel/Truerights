import Link from 'next/link';
import { Scale } from 'lucide-react';

export const metadata = {
  title: 'Terms & Conditions | TrueRights',
  description: 'Read the Terms and Conditions governing your use of the TrueRights website and services.',
};

const sections = [
  {
    title: 'Acceptance of Terms',
    content: `By accessing or using the TrueRights website located at truerights.com (the "Site"), you acknowledge that you have read, understood, and agree to be bound by these Terms and Conditions ("Terms") and our Privacy Policy, which is incorporated herein by reference. If you do not agree to these Terms, please do not use the Site.

TrueRights reserves the right to modify these Terms at any time. Changes will be effective upon posting to the Site. Your continued use of the Site following any changes constitutes your acceptance of the revised Terms.`,
  },
  {
    title: 'Nature of Services — Not a Law Firm',
    content: `**TrueRights is a legal marketing and advertising program, not a law firm, and not a lawyer-referral service.** We do not provide legal advice, and no attorney-client relationship is formed by your use of this Site or submission of any form herein.

The purpose of this Site is to connect potential claimants with participating attorneys who may be able to assist them. The information provided on this Site is for general informational purposes only and should not be construed as legal advice.

Hiring an attorney is an important decision that should not be based solely on advertisements. Before retaining any lawyer, we encourage you to ask for free information about their background and experience. Advertising is sponsored by attorneys participating in a joint advertising program, including Nick Alexandroff, licensed to practice law in California.`,
  },
  {
    title: 'Eligibility & User Representations',
    content: `By using this Site, you represent and warrant that:

• You are at least 18 years of age.
• You have the legal capacity to enter into a binding agreement.
• All information you submit through our forms is truthful, accurate, and complete to the best of your knowledge.
• You are using this Site for lawful purposes only.
• You are not submitting false or fraudulent claims.

Submission of false information may result in disqualification from our program and could subject you to legal liability.`,
  },
  {
    title: 'Consent to Contact',
    content: `By submitting any form on this Site, including the case evaluation intake form, you expressly consent to:

• Receive telephone calls, including calls using automated dialing systems or pre-recorded messages, from TrueRights and participating attorneys at the phone number(s) you provide.
• Receive SMS text messages from TrueRights and participating attorneys.
• Receive emails to the address(es) you provide.

This consent is not a condition of purchasing any goods or services. You may opt out of future communications at any time by contacting us at support@truerights.com or by replying STOP to any SMS message.`,
  },
  {
    title: 'Intellectual Property & Copyright',
    content: `The entire content of this Site — including but not limited to text, graphics, logos, button icons, images, audio clips, data compilations, and software — is the property of TrueRights or its content suppliers and is protected by United States and international copyright laws.

The compilation of all content on this Site is the exclusive property of TrueRights. All software used on this Site is the property of TrueRights or its software suppliers and is protected by United States and international copyright laws.

You may not reproduce, duplicate, copy, sell, resell, or exploit any portion of the Site without express written permission from TrueRights.`,
  },
  {
    title: 'Prohibited Conduct',
    content: `You agree not to use the Site to:

• Submit false, misleading, or fraudulent information.
• Impersonate any person or entity or misrepresent your affiliation with any person or entity.
• Scrape, crawl, or otherwise extract data from the Site using automated means without our prior written consent.
• Attempt to gain unauthorized access to any portion of the Site or its related systems.
• Transmit any viruses, malware, or other harmful code.
• Engage in any activity that could damage, disable, overburden, or impair the Site or interfere with other users' use.
• Use the Site for any unlawful purpose or in violation of any applicable local, state, national, or international law.`,
  },
  {
    title: 'Disclaimer of Warranties',
    content: `THE SITE AND ITS CONTENT ARE PROVIDED ON AN "AS IS" AND "AS AVAILABLE" BASIS WITHOUT ANY WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED. TO THE FULLEST EXTENT PERMISSIBLE UNDER APPLICABLE LAW, TRUERIGHTS DISCLAIMS ALL WARRANTIES, INCLUDING BUT NOT LIMITED TO:

• IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE.
• WARRANTIES THAT THE SITE WILL BE UNINTERRUPTED, ERROR-FREE, OR FREE OF VIRUSES OR OTHER HARMFUL COMPONENTS.
• WARRANTIES AS TO THE ACCURACY, COMPLETENESS, OR RELIABILITY OF ANY INFORMATION ON THE SITE.

Your use of the Site is at your sole risk. TrueRights does not warrant or guarantee any specific legal outcome for any case.`,
  },
  {
    title: 'Limitation of Liability',
    content: `TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, TRUERIGHTS AND ITS OFFICERS, DIRECTORS, EMPLOYEES, AGENTS, AND AFFILIATES SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, PUNITIVE, OR EXEMPLARY DAMAGES ARISING FROM:

• Your use of or inability to use the Site.
• Any unauthorized access to your personal information.
• Any errors or omissions in the content of the Site.
• Any interruption or cessation of transmission to or from the Site.

IN NO EVENT SHALL TRUERIGHTS'S TOTAL LIABILITY TO YOU FOR ANY CAUSE OF ACTION EXCEED ONE HUNDRED DOLLARS ($100.00). Some jurisdictions do not allow the exclusion of certain warranties or limitation of liability, so the above limitations may not apply to you.`,
  },
  {
    title: 'Indemnification',
    content: `You agree to indemnify, defend, and hold harmless TrueRights and its officers, directors, employees, agents, licensors, and service providers from and against any claims, liabilities, damages, judgments, awards, losses, costs, expenses, or fees (including reasonable attorneys' fees) arising out of or relating to your violation of these Terms or your use of the Site, including but not limited to any use of the Site's content other than as expressly authorized in these Terms.`,
  },
  {
    title: 'Third-Party Links & Resources',
    content: `The Site may contain links to third-party websites or resources. These links are provided solely for your convenience. TrueRights has no control over the content of those sites and accepts no responsibility for them or for any loss or damage that may arise from your use of them. Your use of third-party websites is governed by the terms and privacy policies of those sites.`,
  },
  {
    title: 'Privacy Policy',
    content: `Your use of the Site is also governed by our Privacy Policy, which is incorporated into these Terms by reference. Please review our Privacy Policy to understand our practices. You can view our full Privacy Policy at truerights.com/privacy.`,
  },
  {
    title: 'Governing Law & Dispute Resolution',
    content: `These Terms shall be governed by and construed in accordance with the laws of the State of California, without regard to its conflict of law provisions. Any dispute arising from or relating to these Terms or your use of the Site shall be subject to the exclusive jurisdiction of the state and federal courts located in Los Angeles County, California, and you hereby consent to personal jurisdiction and venue in such courts.

Any cause of action you may have with respect to your use of the Site must be commenced within one (1) year after the claim or cause of action arose, or it shall be permanently barred.`,
  },
  {
    title: 'Severability & Entire Agreement',
    content: `If any provision of these Terms is found to be invalid, illegal, or unenforceable, the remaining provisions shall continue in full force and effect. These Terms, together with our Privacy Policy, constitute the entire agreement between you and TrueRights with respect to the use of this Site and supersede all prior or contemporaneous communications and proposals, whether electronic, oral, or written.`,
  },
  {
    title: 'Contact Us',
    content: `If you have any questions about these Terms and Conditions, please contact us:

• **Email**: support@truerights.com
• **Phone**: 323-558-1990
• **Hours**: Mon-Fri 9am-8pm · Sat-Sun 9am-6pm`,
  },
];

function renderContent(content: string) {
  return content.split('\n').map((line, i) => {
    if (!line.trim()) return <br key={i} />;
    if (line.startsWith('•')) {
      const text = line.slice(1).trim();
      return (
        <li key={i} className="ml-4 mb-1.5 text-gray-700 leading-relaxed">
          <span dangerouslySetInnerHTML={{ __html: text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
        </li>
      );
    }
    // All-caps disclaimer paragraphs
    if (line === line.toUpperCase() && line.length > 30) {
      return (
        <p key={i} className="mb-3 text-gray-600 text-xs leading-relaxed font-mono break-words bg-gray-50 p-3 rounded border border-gray-200"
          dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }}
        />
      );
    }
    return (
      <p key={i} className="mb-3 text-gray-700 leading-relaxed"
        dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }}
      />
    );
  });
}

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gray-50">

      {/* Hero Header */}
      <div className="bg-blue-900 text-white py-10 sm:py-16 px-4 border-b-4 border-yellow-500">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight mb-2 sm:mb-3">Terms &amp; Conditions</h1>
          <p className="text-blue-200 text-sm sm:text-base">Last Updated: February 20, 2026</p>
        </div>
      </div>

      {/* Warning Banner */}
      <div className="bg-yellow-50 border-b border-yellow-200 px-4 py-5">
        <div className="max-w-4xl mx-auto text-sm text-yellow-900 leading-relaxed text-pretty">
          <strong>Please Read Carefully:</strong> These Terms and Conditions govern your use of the TrueRights website and services. By accessing or using our site, you agree to be bound by these Terms. <strong>TrueRights is not a law firm</strong> — we are a legal marketing and advertising program that connects potential claimants with participating attorneys.
        </div>
      </div>

      {/* Quick Nav */}
      <div className="max-w-4xl mx-auto px-4 pt-8 pb-2">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-5">
          <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold mb-3">Table of Contents</p>
          {/* Single column on phones — these titles are far too long for a 2-up grid at 375px. */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-2 sm:gap-y-1.5">
            {sections.map((section, idx) => (
              <span key={idx} className="text-sm text-blue-800 flex items-start gap-1.5">
                <span className="text-yellow-500 font-bold text-xs mt-0.5 flex-shrink-0">{idx + 1}.</span>
                {section.title}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6 sm:space-y-8">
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