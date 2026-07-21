import IntakeFormClient from '@/components/IntakeFormClient';
import { PRACTICE_AREAS, FAQS } from '@/lib/constants';
import { Check } from 'lucide-react';
import FAQSection from '@/components/FAQSection';

export default function Home() {
  return (
    <main className="bg-white">
      {/* Hero Section */}
      <section className="relative bg-slate-900 text-white">
        <div className="absolute inset-0 bg-blue-900/95 z-0"></div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 py-10 sm:py-12 lg:py-20">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            {/* Text Content */}
            <div className="space-y-5 sm:space-y-6">
              <div className="inline-block bg-yellow-500 text-black px-3 sm:px-4 py-1 rounded-full font-bold text-xs sm:text-sm tracking-wide mb-1 sm:mb-2">CALIFORNIA EMPLOYEE PROTECTION</div>
              <h1 className="text-[2rem] leading-[1.15] sm:text-4xl md:text-5xl lg:text-6xl font-black sm:leading-tight text-balance">Were You Fired From <span className="text-yellow-500">Your Job?</span></h1>
              <p className="text-lg sm:text-xl text-blue-100 leading-relaxed max-w-lg text-pretty">California protects employees from illegal firing. Check if your firing was illegal.</p>

              <div className="space-y-3 pt-2 sm:pt-4">
                {['No Cost to Check', 'No Pressure. Just Answers.', 'We have helped people get the justice they deserve'].map((text, i) => (
                  <div key={i} className="flex items-start sm:items-center gap-3 text-base sm:text-lg font-medium">
                    <div className="bg-yellow-500 rounded-full p-1 text-black flex-shrink-0 mt-0.5 sm:mt-0"><Check size={16} strokeWidth={4} /></div>
                    <span className="text-pretty">{text}</span>
                  </div>
                ))}
              </div>
            </div>
            {/* Intake Form */}
            <div className="w-full">
              <IntakeFormClient />
            </div>
          </div>
        </div>
      </section>

      {/* Practice Areas */}
      <section className="py-14 sm:py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-blue-900 mb-4 sm:mb-6 text-balance">We Help California Workers Take Action</h2>
            <p className="text-base sm:text-lg text-gray-600 text-pretty">If you've experienced wrongful termination, retaliation, or harassment, you're not alone.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-8">
            {PRACTICE_AREAS.map((area, idx) => (
              <div key={idx} className="bg-white rounded-xl p-6 sm:p-8 shadow-lg border-b-4 border-transparent hover:border-yellow-500 group transition-all">
                <div className="text-blue-600 mb-4 sm:mb-6 group-hover:scale-110 transition-transform duration-300">
                  <area.icon size={32} />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2 sm:mb-3">{area.title}</h3>
                <p className="text-gray-600 leading-relaxed text-pretty">{area.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <FAQSection data={FAQS} />
    </main>
  );
}