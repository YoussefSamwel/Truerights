'use client';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export default function FAQSection({ data }: { data: { q: string, a: string }[] }) {
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    return (
        <section className="py-20 px-4 bg-white">
            <div className="max-w-4xl mx-auto">
                <h2 className="text-4xl font-black text-center text-blue-900 mb-12">Frequently Asked Questions</h2>
                <div className="space-y-4">
                    {data.map((faq, idx) => (
                        <div key={idx} className="bg-gray-50 rounded-xl overflow-hidden border border-gray-100 transition-all">
                            <button
                                onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
                                className="w-full px-6 py-5 text-left flex justify-between items-center hover:bg-gray-100 transition-colors"
                            >
                                <span className="font-bold text-lg text-gray-900 leading-tight pr-4">{faq.q}</span>
                                <ChevronDown
                                    className={`transform transition-transform text-blue-900 flex-shrink-0 ${openIndex === idx ? 'rotate-180' : ''}`}
                                    size={24}
                                />
                            </button>
                            {openIndex === idx && (
                                <div className="px-6 py-5 bg-white border-t border-gray-100 animate-in fade-in slide-in-from-top-2 duration-300">
                                    <p className="text-gray-700 leading-relaxed">{faq.a}</p>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}