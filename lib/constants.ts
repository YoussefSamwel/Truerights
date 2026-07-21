import { Ban, Gavel, AlertTriangle, Shield, DollarSign, Clock, Baby, Briefcase, AlertCircle } from 'lucide-react';

/**
 * Portfolio/demo mode. When on, the intake form always confirms successfully
 * even if the database is unreachable or not configured.
 * Set NEXT_PUBLIC_DEMO_MODE=false to enforce real submissions.
 */
export const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE !== 'false';

export const PHONE_NUMBER = '323-558-1990';
export const COMPANY_NAME = 'TrueRights';
export const CONTACT_EMAIL = 'support@truerights.com';

export const BUSINESS_HOURS = 'Mon-Fri 9am-8pm · Sat-Sun 9am-6pm';
export const BUSINESS_HOURS_SHORT = 'Mon-Fri 9am-8pm';

export const RESPONSIBLE_ATTORNEY = {
  name: 'Nick Alexandroff',
  address: '16542 Ventura Blvd, Suite 203, Encino, CA 91436-5019',
};

/**
 * Attorneys and firms participating in the joint advertising program.
 * Listed on /sponsors as required by California advertising rules.
 */
export const SPONSORS = [
  {
    firm: 'Antony Tung & Associates',
    attorney: 'Antony Kimball Tung',
    barNumber: '259158',
    address: '445 S Figueroa St, Ste 2650, Los Angeles, CA 90071',
    licensedIn: 'CA',
  },
  {
    firm: 'Bob Nehoray APC',
    attorney: 'Babak "Bob" Nehoray',
    barNumber: '210793',
    address: '16542 Ventura Blvd, Ste 417, Encino, CA 91436',
    licensedIn: 'CA',
  },
  {
    firm: 'LOYR, APC',
    attorney: 'Young W. Ryu, Esq.',
    barNumber: '266372',
    address: '1055 Wilshire Blvd., Suite 1460, Los Angeles, CA 90017',
    licensedIn: 'CA',
  },
  {
    firm: 'Sina Law Group',
    attorney: 'Reza Sina',
    barNumber: '250428',
    address: '700 N. Brand Blvd. #1180, Glendale, CA 91203',
    licensedIn: 'CA',
  },
  {
    firm: 'Weisband, APC',
    attorney: 'Douglas Weisband',
    barNumber: '332262',
    address: '2307 Fenton Parkway, Suite 107-202, San Diego, California 92108',
    licensedIn: 'CA',
  },
  {
    firm: 'Wilshire Law Firm',
    attorney: 'Bobby Babak Saadian',
    barNumber: '250377',
    address: '600 South Figueroa Street Sky Lobby, Los Angeles, CA 90017',
    licensedIn: 'CA',
  },
];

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