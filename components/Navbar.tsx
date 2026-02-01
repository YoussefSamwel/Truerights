'use client';
import Link from 'next/link';
import { Phone, Shield } from 'lucide-react';
import { PHONE_NUMBER } from '@/lib/constants';

export default function Navbar() {
  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20 md:h-24">
          
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 flex-shrink-0 select-none">
             {/* Icon */}
             <div className="text-blue-900">
                 <Shield size={33} strokeWidth={2.5} className="fill-blue-900/10" />
             </div>
             
             {/* Text Stack */}
             <div className="flex flex-col -space-y-1.5 justify-center">
                 <span className="text-xl md:text-2xl font-black text-blue-900 leading-none tracking-tighter">TRUE</span>
                 <span className="text-xl md:text-2xl font-black text-blue-900 leading-none tracking-tighter">RIGHTS</span>
             </div>
          </Link>

          {/* Call Button - Shifted slightly right with -mr-2 */}
          <div className="flex items-center -mr-2">
            <div className="relative group">
                <a href={`tel:${PHONE_NUMBER}`} className="flex items-center gap-3 px-6 py-3 rounded-full 
                    glass-button hover:bg-blue-600 transition-all duration-300 transform active:scale-95 shadow-lg border border-blue-400/30">
                    
                    {/* Phone Icon Circle */}
                    <div className="bg-white/20 p-1.5 rounded-full">
                        <Phone className="text-white fill-current" size={19} />
                    </div>
                    
                    {/* Text Block */}
                    <div className="text-left flex flex-col justify-center">
                        <div className="text-[10px] text-blue-100 uppercase tracking-wide font-semibold leading-tight opacity-90">
                            Agents Available 9am-8pm
                        </div>
                        <div className="text-sm md:text-lg font-bold text-white leading-none tracking-wide mt-0.5">
                            Call Now: {PHONE_NUMBER}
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