import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer'; // Assume you extract Footer to components/Footer.tsx

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'TrueRights - California Employment Law Advocates',
  description: 'Were you fired illegally? Check if you have a case in under 60 seconds.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Navbar />
        {children}
        <Footer />
        {/* Mobile Sticky Button */}
        <a href="tel:323-558-1990" className="fixed bottom-0 left-0 right-0 bg-yellow-500 text-black font-bold p-4 text-center shadow-[0_-4px_10px_rgba(0,0,0,0.1)] md:hidden z-40">
           Call for Free Consultation
        </a>
      </body>
    </html>
  );
}