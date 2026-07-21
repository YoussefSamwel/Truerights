import { Phone } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { PHONE_NUMBER } from '@/lib/constants';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      {children}
      <Footer />
      {/* Persistent mobile CTA. The calc() padding keeps it clear of the iPhone home indicator. */}
      <a
        href={`tel:${PHONE_NUMBER}`}
        aria-label={`Call for a free consultation: ${PHONE_NUMBER}`}
        className="fixed bottom-0 left-0 right-0 bg-yellow-500 active:bg-yellow-400 text-black font-bold px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] text-center shadow-[0_-4px_10px_rgba(0,0,0,0.1)] md:hidden z-40 flex items-center justify-center gap-2 transition-colors"
      >
        <Phone size={18} className="fill-current flex-shrink-0" />
        <span>Call for Free Consultation</span>
      </a>
    </>
  );
}