'use client';
import { Phone } from 'lucide-react';
import Logo from '@/components/Logo';
import { PHONE_NUMBER, BUSINESS_HOURS } from '@/lib/constants';

export default function Navbar() {
  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center gap-3 h-16 md:h-24">

          {/* Logo */}
          <Logo
            size={42}
            tagline="Employment Rights Advocates"
            markClassName="h-9 w-9 md:h-[42px] md:w-[42px]"
            wordmarkClassName="text-lg md:text-[26px]"
            taglineClassName="hidden md:block"
            className="flex-shrink-0"
          />

          {/* Call Button — compact pill on phones, full detail from md up */}
          <div className="flex items-center md:-mr-2">
            <div className="relative group">
                <a
                  href={`tel:${PHONE_NUMBER}`}
                  aria-label={`Call now: ${PHONE_NUMBER}`}
                  className="flex items-center gap-2 md:gap-3 px-3.5 md:px-6 py-2.5 md:py-3 rounded-full
                    glass-button hover:bg-blue-600 transition-all duration-300 transform active:scale-95 shadow-lg border border-blue-400/30">

                    {/* Phone Icon Circle */}
                    <div className="bg-white/20 p-1 md:p-1.5 rounded-full flex-shrink-0">
                        <Phone className="text-white fill-current w-4 h-4 md:w-[19px] md:h-[19px]" />
                    </div>

                    {/* Text Block */}
                    <div className="text-left flex flex-col justify-center">
                        {/* The hours line is far too wide for a phone-width pill — md and up only. */}
                        <div className="hidden md:block text-[10px] text-blue-100 uppercase tracking-wide font-semibold leading-tight opacity-90">
                            Agents Available {BUSINESS_HOURS}
                        </div>
                        <div className="text-[13px] md:text-lg font-bold text-white leading-none tracking-wide md:mt-0.5 whitespace-nowrap">
                            <span className="hidden sm:inline">Call Now: </span>{PHONE_NUMBER}
                        </div>
                    </div>
                </a>
            </div>
          </div>

        </div>
      </div>
    </nav>
  );
}