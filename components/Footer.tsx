import Link from 'next/link';
import { Phone, Mail, Clock, ChevronRight, MapPin } from 'lucide-react';
import Logo from '@/components/Logo';
import {
  COMPANY_NAME,
  PHONE_NUMBER,
  CONTACT_EMAIL,
  BUSINESS_HOURS,
  RESPONSIBLE_ATTORNEY,
} from '@/lib/constants';

const quickLinks = [
  { href: '/', label: 'Home' },
  { href: '/sponsors', label: 'Participating Attorneys' },
  { href: '/privacy', label: 'Privacy Policy' },
  { href: '/terms', label: 'Terms & Conditions' },
];

export default function Footer() {
  return (
    <footer className="bg-blue-900 text-white border-t-8 border-yellow-500">

      {/* Call-to-action strip */}
      <div className="bg-blue-950/60 border-b border-blue-800">
        <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <p className="font-black text-base sm:text-lg tracking-tight text-balance">Free, confidential case review</p>
            <p className="text-blue-300 text-sm text-pretty">No upfront costs. Speak with someone today.</p>
          </div>
          <a
            href={`tel:${PHONE_NUMBER}`}
            className="w-full sm:w-auto justify-center bg-yellow-500 hover:bg-yellow-400 text-black font-black px-6 sm:px-8 py-3.5 rounded-full flex items-center gap-2.5 transition-colors shadow-lg active:scale-95 whitespace-nowrap"
          >
            <Phone size={20} className="fill-current" />
            Call {PHONE_NUMBER}
          </a>
        </div>
      </div>

      {/* Bottom padding clears the fixed mobile call bar (and the home indicator under it). */}
      <div className="max-w-7xl mx-auto px-4 pt-10 sm:pt-14 pb-[calc(7rem+env(safe-area-inset-bottom))] md:pb-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 lg:gap-12 mb-10 sm:mb-12">

          {/* Brand */}
          <div className="lg:col-span-1">
            <Logo
              tone="inverse"
              size={40}
              tagline="Employment Rights Advocates"
              wordmarkClassName="text-2xl"
              className="mb-5"
            />
            <p className="text-blue-100 text-sm leading-relaxed mb-5">
              We connect you with top-rated attorneys who fight for your rights and maximum
              compensation.
            </p>
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-300 bg-blue-950/50 border border-blue-800 rounded-full px-3.5 py-1.5">
              <MapPin size={13} className="text-yellow-500" />
              Serving California
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="font-bold text-sm mb-5 text-white uppercase tracking-widest">
              Quick Links
            </h4>
            <ul className="space-y-1">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  {/* py-2 keeps the touch target ~40px without visually loosening the list. */}
                  <Link
                    href={link.href}
                    className="text-blue-200 hover:text-yellow-500 flex items-center gap-1.5 text-sm py-2 transition-colors"
                  >
                    <ChevronRight size={14} className="text-yellow-500/70" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-bold text-sm mb-5 text-white uppercase tracking-widest">
              Contact Info
            </h4>
            <div className="space-y-4">
              <a
                href={`tel:${PHONE_NUMBER}`}
                className="flex items-center gap-3 text-blue-200 hover:text-white transition-colors group py-1"
              >
                <Phone size={18} className="text-yellow-500 flex-shrink-0" />
                <span className="font-bold group-hover:underline">{PHONE_NUMBER}</span>
              </a>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="flex items-start gap-3 text-blue-200 hover:text-white transition-colors break-all group py-1"
              >
                <Mail size={18} className="text-yellow-500 flex-shrink-0 mt-0.5" />
                <span className="text-sm group-hover:underline">{CONTACT_EMAIL}</span>
              </a>
              <div className="flex items-start gap-3 text-blue-200">
                <Clock size={18} className="text-yellow-500 flex-shrink-0 mt-0.5" />
                <span className="text-sm">{BUSINESS_HOURS}</span>
              </div>
            </div>
          </div>

          {/* Responsible attorney */}
          <div>
            <h4 className="font-bold text-sm mb-5 text-white uppercase tracking-widest">
              Responsible Attorney
            </h4>
            <p className="text-blue-100 text-sm font-bold mb-1">{RESPONSIBLE_ATTORNEY.name}</p>
            <p className="text-blue-300 text-sm leading-relaxed mb-4">
              {RESPONSIBLE_ATTORNEY.address}
            </p>
            <Link
              href="/sponsors"
              className="inline-flex items-center gap-1.5 text-yellow-500 hover:text-yellow-400 text-sm font-semibold transition-colors"
            >
              View all participating attorneys
              <ChevronRight size={14} />
            </Link>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-blue-800 pt-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 sm:gap-3 text-sm text-blue-400 mb-8">
            <p className="text-center">&copy; {new Date().getFullYear()} {COMPANY_NAME}. All rights reserved.</p>
            <div className="flex items-center gap-4 sm:gap-5">
              <Link href="/privacy" className="hover:text-white transition-colors py-2">
                Privacy Policy
              </Link>
              <span className="text-blue-700">|</span>
              <Link href="/terms" className="hover:text-white transition-colors py-2">
                Terms &amp; Conditions
              </Link>
            </div>
          </div>

          {/* Advertising disclaimer */}
          <div className="bg-blue-950/50 p-5 sm:p-6 md:p-8 rounded-xl border border-blue-800 max-w-5xl mx-auto">
            <p className="text-[11px] font-bold uppercase tracking-widest text-blue-200 mb-4 text-center">
              Advertising Disclaimer
            </p>
            <p className="text-xs sm:text-[11px] text-blue-300 leading-relaxed">
              Advertising sponsored by attorneys participating in a joint advertising program,
              including {RESPONSIBLE_ATTORNEY.name}, licensed to practice law in California. A list
              of all attorneys participating in this joint advertising program is available at{' '}
              <Link href="/sponsors" className="text-yellow-500 hover:text-yellow-400 underline underline-offset-2">
                sponsors
              </Link>
              . You may request representation by any attorney listed. {COMPANY_NAME} is a
              marketing and advertising program, not a law firm and not a lawyer-referral
              service. This material is for general advertising purposes only; it does not
              constitute legal advice, and no result is promised or guaranteed. Each case depends on
              its own facts and applicable law. Hiring an attorney is an important decision that
              should not be based solely on advertisements. Before retaining any lawyer, ask for
              free information about that lawyer&apos;s background and experience. Participation in
              this advertisement does not imply that any attorney provides better quality legal
              services than other attorneys or that any attorney is certified as a specialist or
              expert in any area of law. Legal services are provided only under a written agreement
              between the client and the attorney. Responsible attorney:{' '}
              {RESPONSIBLE_ATTORNEY.name}, {RESPONSIBLE_ATTORNEY.address}.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
