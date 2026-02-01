import { Ban, Gavel, AlertTriangle, Shield, DollarSign, Clock, Baby, Briefcase, AlertCircle } from 'lucide-react';

export const PHONE_NUMBER = '323-558-1990';
export const COMPANY_NAME = 'TrueRights';
export const CONTACT_EMAIL = 'info@truerights.com';

export const PRACTICE_AREAS = [
  { title: 'Wrongful Termination', icon: Ban, desc: 'Fired illegally or for a protected reason.' },
  { title: 'Discrimination', icon: Gavel, desc: 'Treated unfairly based on race, gender, age, or disability.' },
  { title: 'Retaliation', icon: AlertTriangle, desc: 'Punished for speaking up or filing a complaint.' },
  { title: 'Sexual Harassment', icon: Shield, desc: 'Unwanted advances or a hostile work environment.' },
  { title: 'Unpaid Wages', icon: DollarSign, desc: 'Not paid for all hours worked, including overtime.' },
  { title: 'Meal & Rest Breaks', icon: Clock, desc: 'Denied legal breaks during your shifts.' },
  { title: 'Pregnancy Rights', icon: Baby, desc: 'Discrimination due to pregnancy or maternity leave.' },
  { title: 'Disability Rights', icon: Briefcase, desc: 'Failure to accommodate medical conditions.' },
  { title: 'Whistleblower', icon: AlertCircle, desc: 'Fired for reporting illegal company activities.' },
];

export const FAQS = [
  { q: "Does this cost anything?", a: "No. Our initial case evaluation is 100% free. If we connect you with an attorney, they typically work on a contingency basis." },
  { q: "Are you a law firm?", a: "TrueRights is a legal marketing and advocacy group that connects employees with experienced employment law attorneys. We are not a law firm." },
  { q: "How long will it take for an attorney to reach out?", a: "Typically within 24 hours if your case qualifies." },
  { q: "What if I moved out of California?", a: "If the work happened in CA, California laws usually still apply." },
  { q: "Do I have to sign a contract?", a: "No, there is no obligation to receive a free evaluation." }
];