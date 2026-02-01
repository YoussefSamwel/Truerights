import Link from 'next/link';
import { Shield, Phone, Mail, Clock } from 'lucide-react';
import { COMPANY_NAME, PHONE_NUMBER, CONTACT_EMAIL } from '@/lib/constants';

export default function Footer() {
  return (
    <footer className="bg-blue-900 text-white pt-16 pb-24 md:pb-12 px-4 border-t-8 border-yellow-500">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          
          {/* Brand Column */}
          <div className="col-span-1">
             <div className="flex items-center gap-2 mb-6">
                 <Shield size={32} className="text-yellow-500" />
                 <span className="text-2xl font-black tracking-tight">{COMPANY_NAME}</span>
             </div>
             <p className="text-blue-100 text-sm leading-relaxed">
                 We connect you with top-rated attorneys who fight for your rights and maximum compensation.
             </p>
          </div>
          
          {/* Links Column - Removed Blog Link */}
          <div>
            <h4 className="font-bold text-lg mb-6 text-white uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-4">
              <li><Link href="/" className="text-blue-200 hover:text-yellow-500 flex items-center gap-2 transition-colors"><Shield size={14} /> Home</Link></li>
            </ul>
          </div>
          
          {/* Contact Column */}
          <div>
            <h4 className="font-bold text-lg mb-6 text-white uppercase tracking-wider">Contact Info</h4>
            <div className="space-y-4">
               <a href={`tel:${PHONE_NUMBER}`} className="flex items-center gap-3 text-blue-200 hover:text-white transition-colors">
                   <Phone size={20} className="text-yellow-500" /> 
                   <span className="font-bold">{PHONE_NUMBER}</span>
               </a>
               <a href={`mailto:${CONTACT_EMAIL}`} className="flex items-center gap-3 text-blue-200 hover:text-white transition-colors break-all">
                   <Mail size={20} className="text-yellow-500" /> 
                   <span>{CONTACT_EMAIL}</span>
               </a>
               <div className="flex items-center gap-3 text-blue-200">
                   <Clock size={20} className="text-yellow-500" /> 
                   <span>Available 9am-8pm Daily</span>
               </div>
            </div>
          </div>

          {/* Legal Column */}
          <div>
             <h4 className="font-bold text-lg mb-6 text-white uppercase tracking-wider">Legal</h4>
             <div className="flex flex-col gap-4 text-sm">
                <Link href="/privacy" className="text-blue-200 hover:underline">Privacy Policy</Link>
                <Link href="/terms" className="text-blue-200 hover:underline">Terms & Conditions</Link>
             </div>
          </div>
        </div>
        
        {/* Bottom Bar & Disclaimer */}
        <div className="border-t border-blue-800 pt-8">
          <div className="text-center text-blue-400 text-sm mb-8">
            <p className="mb-2">&copy; 2025 {COMPANY_NAME}. All rights reserved.</p>
          </div>
          
          <div className="bg-blue-950/50 p-6 rounded-xl text-[11px] text-blue-300 leading-relaxed text-center max-w-5xl mx-auto border border-blue-800">
             <p className="mb-4">
                Advertising sponsored by attorneys participating in a joint advertising program, including Nick Alexandroff, licensed to practice law in California. 
             </p>
             <p>
                A list of all attorneys participating in this joint advertising program is available at our corporate office. You may request representation by any attorney listed. TrueRights is a marketing and advertising program, not a law firm and not a lawyer-referral service. Hiring an attorney is an important decision that should not be based solely on advertisements. Before retaining any lawyer, ask for free information about their background and experience.
             </p>
          </div>
        </div>
      </div>
    </footer>
  );
}