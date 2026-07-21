'use client';
import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, AlertCircle, Shield, Phone, Loader2 } from 'lucide-react';
import { COMPANY_NAME, PHONE_NUMBER, DEMO_MODE } from '@/lib/constants';
import { createClient } from '@/lib/supabase/client';
import clsx from 'clsx';
import { submitIntake } from '../app/(site)/actions';

export default function IntakeForm() {
    const [step, setStep] = useState(1);
    const [answers, setAnswers] = useState<Record<string, any>>({});
    const [error, setError] = useState('');
    const [isDisqualified, setIsDisqualified] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false); // Loading state
    const [agreed, setAgreed] = useState(false);
    const [shake, setShake] = useState(false);

    // Initialize Supabase Client
    const supabase = createClient();

    const topRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to top on step change.
    // 'start' (not 'center') so tall steps don't push the question above the fold on
    // phones; the scroll-mt-* on the card clears the sticky navbar.
    useEffect(() => {
        if (step > 1) {
            topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }, [step]);

    // Phone formatting logic
    const formatPhone = (value: string) => {
        const raw = value.replace(/\D/g, '');
        if (raw.length === 0) return '';
        if (raw.length <= 3) return raw;
        if (raw.length <= 6) return `${raw.slice(0, 3)} ${raw.slice(3)}`;
        return `${raw.slice(0, 3)} ${raw.slice(3, 6)} ${raw.slice(6, 10)}`;
    };

    const updateAnswer = (key: string, value: string) => {
        setAnswers(prev => ({ ...prev, [key]: value }));
        setError('');
    };

    // Logic to advance steps
    const handleNext = () => {
        setError('');

        if (step === 1) {
            if (!answers.fired) { setError('Oops! Please make a selection'); return; }
            if (answers.fired === 'No') { setIsDisqualified(true); return; }
            setStep(2);
        }
        else if (step === 2) {
            if (!answers.timeframe) { setError('Oops! Please make a selection'); return; }
            setStep(3);
        }
        else if (step === 3) {
            if (!answers.companyType) { setError('Oops! Please make a selection'); return; }
            setStep(4);
        }
        else if (step === 4) {
            if (!answers.companySize) { setError('Oops! Please make a selection'); return; }
            setStep(5);
        }
        else if (step === 5) {
            if (!answers.willingToHire) { setError('Oops! Please make a selection'); return; }
            setStep(6);
        }
        else if (step === 6) {
            if (!answers.employmentStatus) { setError('Oops! Please make a selection'); return; }
            if (answers.employmentStatus === 'independent-contractor') setStep(6.5);
            else setStep(7);
        }
        else if (step === 6.5) {
            if (!answers.appCompany) { setError('Oops! Please make a selection'); return; }
            setStep(7);
        }
        else if (step === 7) {
            const zipRegex = /^\d{5}$/;
            if (!answers.zip || !zipRegex.test(answers.zip)) {
                setError('Oops! Please enter a valid 5-digit zip code');
                return;
            }
            setStep(8);
        }
        else if (step === 8) {
            if (!answers.tenure) { setError('Oops! Please make a selection'); return; }
            setStep(9);
        }
        else if (step === 9) {
            if (!answers.firstName?.trim()) { setError('Oops! Please enter your first name'); return; }
            setStep(10);
        }
        else if (step === 10) {
            if (!answers.lastName?.trim()) { setError('Oops! Please enter your last name'); return; }
            setStep(11);
        }
        else if (step === 11) {
            const cleanPhone = (answers.phone || '').replace(/\D/g, '');
            if (cleanPhone.length !== 10) {
                setError('Please enter a valid 10-digit phone number.');
                return;
            }
            setStep(12);
        }
        else if (step === 12) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!answers.email || !emailRegex.test(answers.email)) {
                setError('Please enter a valid email address.');
                return;
            }
            if (!agreed) {
                setShake(true);
                setTimeout(() => setShake(false), 500);
                return;
            }
            // Trigger Database Submission
            handleSubmit();
        }
    };

    // 250ms Delay to show the selection state visually before moving
    const handleOptionClick = (key: string, value: string) => {
        updateAnswer(key, value);

        setTimeout(() => {
            if (key === 'fired') {
                if (value === 'No') setIsDisqualified(true);
                else setStep(2);
            }
            else if (key === 'timeframe') setStep(3);
            else if (key === 'companyType') setStep(4);
            else if (key === 'companySize') setStep(5);
            else if (key === 'willingToHire') setStep(6);
            else if (key === 'employmentStatus') {
                if (value === 'independent-contractor') setStep(6.5);
                else setStep(7);
            }
            else if (key === 'appCompany') setStep(7);
            else if (key === 'tenure') setStep(9);
        }, 250);
    };



    // --- DATABASE SUBMISSION LOGIC ---
    const handleSubmit = async () => {
        setIsSubmitting(true);
        setError('');

        try {
            // Call Server Action
            const result = await submitIntake(answers);

            if (!result.success) {
                throw new Error(result.error);
            }

            // Success!
            setIsSubmitted(true);
            setIsSubmitting(false);

        } catch (err: any) {
            // In demo mode we never show a failure state to the visitor.
            if (DEMO_MODE) {
                console.warn('[demo mode] submission fell back to success:', err);
                setIsSubmitted(true);
                setIsSubmitting(false);
                return;
            }
            console.error('Submission Error:', err);
            const msg = err.message || JSON.stringify(err);
            setError('System busy (' + msg + '). Please call us at ' + PHONE_NUMBER);
            setIsSubmitting(false);
        }
    };

    // Common Button Style for Options
    const OptionButton = ({ label, onClick, isSelected }: { label: string, onClick: () => void, isSelected?: boolean }) => (
        <button
            onClick={onClick}
            className={clsx(
                "w-full text-left p-4 rounded-lg border transition-all duration-200 font-medium active:scale-[0.98]",
                isSelected
                    ? "bg-blue-100 border-blue-600 text-blue-900 shadow-md ring-1 ring-blue-600 font-bold"
                    : "border-gray-200 text-gray-800 hover:border-blue-300 hover:bg-gray-50"
            )}
        >
            {label}
        </button>
    );

    // --- RENDER STATES ---

    if (isSubmitted) {
        return (
            <div ref={topRef} className="scroll-mt-20 md:scroll-mt-28 bg-white rounded-xl shadow-xl p-6 sm:p-8 min-h-[400px] flex flex-col items-center justify-center text-center">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
                    <Check className="text-green-600 w-10 h-10" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Review in Progress</h3>
                <p className="text-gray-600 mb-6">Thank you, {answers.firstName}. We have received your information securely.</p>
                <div className="bg-blue-50 p-4 rounded-lg text-sm text-blue-900">
                    <p>An agent will review your case shortly.</p>
                    <p>If urgent, please call <strong>{PHONE_NUMBER}</strong></p>
                </div>
            </div>
        );
    }

    if (isDisqualified) {
        return (
            <div ref={topRef} className="scroll-mt-20 md:scroll-mt-28 bg-white rounded-xl shadow-xl p-6 sm:p-8 min-h-[300px] flex flex-col items-center justify-center text-center">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Thank you for your interest</h3>
                <p className="text-gray-600 mb-4">Based on your answers, we are unable to assist with your case at this time.</p>
                <button onClick={() => { setIsDisqualified(false); setStep(1); setAnswers({}); }} className="text-blue-600 font-semibold hover:underline">Start Over</button>
            </div>
        );
    }

    return (
        <div ref={topRef} className="scroll-mt-20 md:scroll-mt-28 bg-white rounded-xl shadow-2xl overflow-hidden w-full max-w-lg mx-auto border-t-4 border-yellow-500">
            <div className="p-5 sm:p-8">

                {/* Header only on Step 1 */}
                {step === 1 && (
                    <>
                        <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 text-center mb-5 sm:mb-6 leading-snug text-balance">
                            Answer a few questions to see if you have a case <span className="underline decoration-2">in under 60 seconds</span>
                        </h2>
                        <div className="mb-4">
                            <p className="text-sm font-semibold text-gray-400 mb-2">&rarr; Lets start here:</p>
                        </div>
                    </>
                )}

                {/* --- STEPS --- */}

                {step === 1 && (
                    <div className="space-y-4">
                        <label className="block text-lg sm:text-xl font-bold text-gray-800">Have you been fired from your job?</label>
                        <div className="relative">
                            <select
                                onChange={(e) => handleOptionClick('fired', e.target.value)}
                                className="w-full p-4 bg-white border-b-2 border-gray-300 text-gray-900 text-lg focus:border-blue-500 outline-none cursor-pointer appearance-none active:bg-blue-50"
                                value={answers.fired || ''}
                            >
                                <option value="" disabled>Please Select...</option>
                                <option value="Yes">Yes</option>
                                <option value="No">No</option>
                            </select>
                            <ChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 pointer-events-none" />
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div className="space-y-3">
                        <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-5 sm:mb-6 text-pretty">How long ago were you fired?</h3>
                        {['Less than 6 months ago', '6 months to 2 years', '2 to 3 years', 'Over 3 years'].map(opt => (
                            <OptionButton key={opt} label={opt} onClick={() => handleOptionClick('timeframe', opt)} isSelected={answers.timeframe === opt} />
                        ))}
                    </div>
                )}

                {step === 3 && (
                    <div className="space-y-3">
                        <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-5 sm:mb-6 text-pretty">What type of company did you work for?</h3>
                        {['Private company or business', 'Government agency', 'Union job', 'Other'].map(opt => (
                            <OptionButton key={opt} label={opt} onClick={() => handleOptionClick('companyType', opt)} isSelected={answers.companyType === opt} />
                        ))}
                    </div>
                )}

                {step === 4 && (
                    <div className="space-y-3">
                        <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-5 sm:mb-6 text-pretty">How many employees does your company have?</h3>
                        {['1 to 10 employees', '11 to 24 employees', '25 to 50 employees', '51 to 100 employees', '101 to 500 employees', '500+ employees'].map(opt => (
                            <OptionButton key={opt} label={opt} onClick={() => handleOptionClick('companySize', opt)} isSelected={answers.companySize === opt} />
                        ))}
                    </div>
                )}

                {step === 5 && (
                    <div className="space-y-3">
                        <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-5 sm:mb-6 text-pretty">Are you willing to hire a law firm later if they can solve your issue?</h3>
                        {['Yes', 'No'].map(opt => (
                            <OptionButton key={opt} label={opt} onClick={() => handleOptionClick('willingToHire', opt)} isSelected={answers.willingToHire === opt} />
                        ))}
                    </div>
                )}

                {step === 6 && (
                    <div className="space-y-3">
                        <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-5 sm:mb-6 text-pretty">Employment status before being let go?</h3>
                        <OptionButton label="Employee (W-2)" onClick={() => handleOptionClick('employmentStatus', 'employee')} isSelected={answers.employmentStatus === 'employee'} />
                        <OptionButton label="Independent Contractor (1099)" onClick={() => handleOptionClick('employmentStatus', 'independent-contractor')} isSelected={answers.employmentStatus === 'independent-contractor'} />
                    </div>
                )}

                {step === 6.5 && (
                    <div className="space-y-3">
                        <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-5 sm:mb-6 text-pretty">Did your 1099 work involve any of these apps?</h3>
                        <div className="flex flex-col gap-3">
                            {['No', 'Uber', 'Lyft', 'DoorDash', 'Postmates', 'Uber Eats', 'Instacart', 'Grubhub', 'Amazon Flex', 'Shipt'].map(opt => (
                                <OptionButton key={opt} label={opt} onClick={() => handleOptionClick('appCompany', opt)} isSelected={answers.appCompany === opt} />
                            ))}
                        </div>
                    </div>
                )}

                {step === 7 && (
                    <div>
                        <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-5 sm:mb-6 text-pretty">What is your zip code?</h3>
                        <input
                            type="tel"
                            inputMode="numeric"
                            autoComplete="postal-code"
                            enterKeyHint="next"
                            maxLength={5}
                            className="w-full p-4 text-lg sm:text-xl border-b-2 border-gray-300 text-gray-900 focus:border-blue-500 outline-none bg-transparent placeholder-gray-400"
                            placeholder="e.g. 90001"
                            value={answers.zip || ''}
                            onChange={(e) => updateAnswer('zip', e.target.value)}
                        />
                    </div>
                )}

                {step === 8 && (
                    <div className="space-y-3">
                        <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-5 sm:mb-6 text-pretty">How long did you work for the company?</h3>
                        {['Less than 6 months', '6 months to 2 years', '3 to 5 years', '6 to 10 years', '11+ years'].map(opt => (
                            <OptionButton key={opt} label={opt} onClick={() => handleOptionClick('tenure', opt)} isSelected={answers.tenure === opt} />
                        ))}
                    </div>
                )}

                {step === 9 && (
                    <div>
                        <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-5 sm:mb-6 text-pretty">What's your first name?</h3>
                        <input type="text" autoComplete="given-name" autoCapitalize="words" enterKeyHint="next" className="w-full p-4 text-lg sm:text-xl border-b-2 border-gray-300 text-gray-900 focus:border-blue-500 outline-none" placeholder="First Name" value={answers.firstName || ''} onChange={(e) => updateAnswer('firstName', e.target.value)} />
                    </div>
                )}

                {step === 10 && (
                    <div>
                        <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-5 sm:mb-6 text-pretty">What's your last name?</h3>
                        <input type="text" autoComplete="family-name" autoCapitalize="words" enterKeyHint="next" className="w-full p-4 text-lg sm:text-xl border-b-2 border-gray-300 text-gray-900 focus:border-blue-500 outline-none" placeholder="Last Name" value={answers.lastName || ''} onChange={(e) => updateAnswer('lastName', e.target.value)} />
                    </div>
                )}

                {step === 11 && (
                    <div>
                        <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-5 sm:mb-6 text-pretty">What's your phone number?</h3>
                        <input type="tel" inputMode="tel" autoComplete="tel-national" enterKeyHint="next" maxLength={12} className="w-full p-4 text-lg sm:text-xl border-b-2 border-gray-300 text-gray-900 focus:border-blue-500 outline-none" placeholder="xxx xxx xxxx" value={answers.phone || ''} onChange={(e) => updateAnswer('phone', formatPhone(e.target.value))} />
                    </div>
                )}

                {step === 12 && (
                    <div>
                        <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-5 sm:mb-6 text-pretty">What's your email address?</h3>
                        <input type="email" inputMode="email" autoComplete="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} enterKeyHint="done" className="w-full p-4 text-lg sm:text-xl border-b-2 border-gray-300 text-gray-900 focus:border-blue-500 outline-none" placeholder="name@example.com" value={answers.email || ''} onChange={(e) => updateAnswer('email', e.target.value)} />
                        <div className="mt-6 flex items-start gap-3">
                            <input type="checkbox" id="consent" className={clsx("mt-0.5 w-6 h-6 sm:w-5 sm:h-5 flex-shrink-0 rounded border-gray-300 text-blue-600 focus:ring-blue-500", shake && "border-red-500 ring-2 ring-red-500")} checked={agreed} onChange={(e) => { setAgreed(e.target.checked); setShake(false); }} />
                            <label htmlFor="consent" className="text-xs text-gray-500 leading-relaxed">
                                By clicking 'Agree and Continue' below, I am providing my express written consent agreement to permit {COMPANY_NAME} and parties calling on their behalf, to contact me at the number provided below for marketing purposes including through the use of automated technology, SMS/MMS messages, AI generative voice, and prerecorded and/or artificial messages. I acknowledge my consent is not required to obtain any good or service and to be connected with sellers that can fit my needs without providing consent I can call {PHONE_NUMBER}.
                            </label>
                        </div>
                    </div>
                )}

                {/* Error Message */}
                {error && <div className="mt-4 text-red-600 font-bold text-sm flex items-center animate-pulse"><AlertCircle size={16} className="mr-1" />{error}</div>}

                {/* Action Buttons */}
                <div className="mt-6 sm:mt-8 space-y-2 sm:space-y-3">
                    {step === 1 ? (
                        <button onClick={handleNext} className="w-full bg-yellow-500 hover:bg-yellow-400 text-black text-lg sm:text-xl font-bold py-4 px-4 rounded-full shadow-lg active:scale-[0.98] transition-all">Start My Free Case Review</button>
                    ) : (
                        <button
                            onClick={handleNext}
                            disabled={isSubmitting}
                            className={clsx(
                                "w-full text-black text-lg sm:text-xl font-bold py-4 px-4 rounded-full shadow-lg active:scale-[0.98] transition-all flex items-center justify-center gap-2",
                                shake ? "animate-shake bg-red-100" : "bg-yellow-500 hover:bg-yellow-400",
                                isSubmitting && "opacity-75 cursor-not-allowed"
                            )}
                        >
                            {isSubmitting ? <Loader2 className="animate-spin" /> : step === 12 ? 'Agree and Continue' : 'Continue'}
                        </button>
                    )}

                    {step > 1 && !isSubmitting && (
                        <button onClick={() => setStep(prev => prev - 1)} className="w-full text-gray-800 hover:text-gray-600 text-lg font-semibold underline py-2">Back</button>
                    )}
                </div>

                {/* Footer Notes */}
                {step === 12 && (
                    <div className="mt-4 text-center text-xs text-gray-500 font-medium flex items-center justify-center gap-1">
                        <Shield size={12} /> 100% Confidential • No Fees • No Commitment
                    </div>
                )}

                {!isSubmitted && step === 1 && (
                    <div className="mt-5 sm:mt-6 text-center">
                        <a href={`tel:${PHONE_NUMBER}`} className="text-sm sm:text-base text-gray-800 font-medium flex items-center justify-center gap-2 py-2 hover:text-blue-600 transition-colors">
                            <Phone size={16} className="fill-red-500 text-red-500 flex-shrink-0" />
                            Prefer to talk? Call us: {PHONE_NUMBER}
                        </a>
                    </div>
                )}
            </div>
        </div>
    );
}