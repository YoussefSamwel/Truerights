'use client';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export default function FAQSection({ data }: { data: { q: string, a: string }[] }) {
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    return (
        <section className="py-14 sm:py-20 px-4 bg-white">
            <div className="max-w-4xl mx-auto">
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-center text-blue-900 mb-8 sm:mb-12 text-balance">Frequently Asked Questions</h2>
                <div className="space-y-3 sm:space-y-4">
                    {data.map((faq, idx) => (
                        <div key={idx} className="bg-gray-50 rounded-xl overflow-hidden border border-gray-100 transition-all">
                            <button
                                onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
                                aria-expanded={openIndex === idx}
                                aria-controls={`faq-panel-${idx}`}
                                className="w-full px-4 sm:px-6 py-4 sm:py-5 text-left flex justify-between items-center gap-3 hover:bg-gray-100 active:bg-gray-100 transition-colors"
                            >
                                <span className="font-bold text-base sm:text-lg text-gray-900 leading-snug text-pretty">{faq.q}</span>
                                <ChevronDown
                                    className={`transform transition-transform text-blue-900 flex-shrink-0 w-5 h-5 sm:w-6 sm:h-6 ${openIndex === idx ? 'rotate-180' : ''}`}
                                />
                            </button>
                            {openIndex === idx && (
                                <div id={`faq-panel-${idx}`} className="px-4 sm:px-6 py-4 sm:py-5 bg-white border-t border-gray-100 animate-in fade-in slide-in-from-top-2 duration-300">
                                    <p className="text-gray-700 leading-relaxed text-pretty">{faq.a}</p>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}