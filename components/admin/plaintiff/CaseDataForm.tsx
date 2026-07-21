'use client';
import { Plaintiff, UserRole } from '@/types';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

interface Props {
    plaintiff: Plaintiff;
    role: UserRole;
}

type QuestionType = 'Employment Law' | 'Workers Comp' | '1099';

export default function CaseDataForm({ plaintiff, role }: Props) {
    const [answers, setAnswers] = useState<Record<string, any>>(
        (plaintiff as any).questionnaire_data || {}
    );
    // Default to plaintiff's questionnaire type if valid, else Employment Law
    const initialType = (['Employment Law', 'Workers Comp', '1099'].includes(plaintiff.questionnaire_type || '')
        ? plaintiff.questionnaire_type
        : 'Employment Law') as QuestionType;

    const [selectedType, setSelectedType] = useState<QuestionType>(initialType);
    const [saving, setSaving] = useState(false);

    const canEdit = ['admin', 'superadmin'].includes(role);
    const supabase = createClient();

    const updateAnswer = (key: string, value: any) => {
        if (!canEdit) return;
        setAnswers(prev => ({ ...prev, [key]: value }));
    };

    const handleSave = async () => {
        setSaving(true);
        const { error } = await supabase
            .from('plaintiffs')
            .update({
                questionnaire_data: answers,
                questionnaire_type: selectedType
            })
            .eq('id', plaintiff.id);
        setSaving(false);
        if (!error) alert("Case data saved.");
        else alert("Error saving data: " + error.message);
    };

    const renderInput = (label: string, key: string, type: 'text' | 'date' | 'textarea' = 'text', placeholder = '') => (
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <label className="block text-sm font-bold text-slate-800 mb-2">{label}</label>
            {type === 'textarea' ? (
                <textarea
                    className="w-full px-3 py-2 border rounded-lg h-24 focus:ring-2 focus:ring-blue-500 outline-none"
                    value={answers[key] || ''}
                    onChange={e => updateAnswer(key, e.target.value)}
                    placeholder={placeholder}
                    disabled={!canEdit}
                />
            ) : (
                <input
                    type={type}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    value={answers[key] || ''}
                    onChange={e => updateAnswer(key, e.target.value)}
                    placeholder={placeholder}
                    disabled={!canEdit}
                />
            )}
        </div>
    );

    const renderSelect = (label: string, key: string, options: string[]) => (
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <label className="block text-sm font-bold text-slate-800 mb-2">{label}</label>
            <div className="relative">
                <select
                    className="w-full px-3 py-2 border rounded-lg appearance-none bg-white focus:ring-2 focus:ring-blue-500 outline-none text-slate-700 font-medium"
                    value={answers[key] || ''}
                    onChange={e => updateAnswer(key, e.target.value)}
                    disabled={!canEdit}
                >
                    <option value="">Select an option...</option>
                    {options.map(opt => (
                        <option key={opt} value={opt}>{opt}</option>
                    ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-600">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" /></svg>
                </div>
            </div>
        </div>
    );

    // Reusing renderSelect for what were previously radios
    const renderRadioAsSelect = renderSelect;

    const renderCheckbox = (label: string, key: string, options: string[]) => (
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <label className="block text-sm font-bold text-slate-800 mb-2">{label}</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {options.map(opt => (
                    <label key={opt} className="flex items-center gap-3 cursor-pointer p-2 hover:bg-slate-100 rounded-lg transition-colors">
                        <input
                            type="checkbox"
                            checked={(answers[key] || []).includes(opt)}
                            onChange={e => {
                                if (!canEdit) return;
                                const current = answers[key] || [];
                                if (e.target.checked) updateAnswer(key, [...current, opt]);
                                else updateAnswer(key, current.filter((i: string) => i !== opt));
                            }}
                            className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500 border-gray-300"
                        />
                        <span className="text-sm font-medium text-slate-700">{opt}</span>
                    </label>
                ))}
            </div>
        </div>
    );

    // US States for dropdown
    const usStates = [
        "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA",
        "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD",
        "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ",
        "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC",
        "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY"
    ];

    return (
        <div className="space-y-8 max-w-4xl">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b pb-4 gap-4">
                <h3 className="text-lg font-bold text-slate-800">Case Questionnaire</h3>
                <div className="flex bg-slate-100 p-1 rounded-lg w-full sm:w-auto overflow-x-auto">
                    {(['Employment Law', 'Workers Comp', '1099'] as QuestionType[]).map(type => (
                        <button
                            key={type}
                            onClick={() => setSelectedType(type)}
                            className={`px-4 py-2 text-sm font-bold rounded-md transition-all whitespace-nowrap ${selectedType === type
                                ? 'bg-white shadow text-blue-600'
                                : 'text-slate-500 hover:text-slate-700'
                                }`}
                        >
                            {type}
                        </button>
                    ))}
                </div>
            </div>

            {/* --- EMPLOYMENT LAW --- */}
            {selectedType === 'Employment Law' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {renderRadioAsSelect("1- Have you been fired from your job?", "el_fired", ["Yes", "No"])}
                    {renderSelect("2- What State did you work in?", "el_state", usStates)}
                    {renderInput("3- What county did you work in?", "el_county")}
                    {renderRadioAsSelect("4- What best describes why you think the firing was illegal?", "el_illegal_reason", [
                        "Other / Not sure",
                        "Asked for medical leave / pregnancy leave / disability accommodation",
                        "Reported illegal activity or safety issues",
                        "Complained about missing pay / unpaid overtime / no breaks",
                        "Discriminated against because of who I am",
                        "Reported discrimination/harassment"
                    ])}
                    {renderRadioAsSelect("5- Are you currently working with an attorney for this matter or a similar matter?", "el_attorney", ["Yes", "No"])}
                    {renderRadioAsSelect("6- What sector did you work in?", "el_sector", ["Union", "Government", "Private", "Other"])}
                    {renderRadioAsSelect("7- Did you work from home?", "el_wfh", ["Yes", "No"])}
                    {renderInput("8- What language do you speak?", "el_language")}
                    {renderRadioAsSelect("9- Were you injured on the job?", "el_injured", ["Yes", "No"])}
                    {renderRadioAsSelect("10- Did you sign a severance package from your employer?", "el_severance", ["Yes", "No"])}
                    {renderRadioAsSelect("11- What was your employment status?", "el_status", ["Employee (W-2)", "Independent Contractor"])}
                    {renderRadioAsSelect("12- Were you part of a union?", "el_union", ["Yes", "No"])}
                    {renderRadioAsSelect("13- Are you currently employed with the same company?", "el_employed", ["Yes", "No"])}
                    {renderSelect("14- How long ago were you fired?", "el_fired_time", ["Less than 6 months ago", "6 months to 2 years", "2 to 3 years", "Over 3 years ago"])}
                    {renderSelect("15- How long did you work there?", "el_tenure", ["Less than 6 months", "6 months to 2 years", "3 to 5 years", "6 to 10 years", "11+ years"])}
                    {renderRadioAsSelect("16- Full time / Part time", "el_type", ["Full Time", "Part Time"])}
                    {renderInput("17- How many hours per week?", "el_hours")}
                    {renderInput("18- What was your hourly wage or annual salary?", "el_wage")}

                    {renderRadioAsSelect("19- Were you paid hourly or salary?", "el_pay_type", ["Hourly", "Salary"])}

                    {answers['el_pay_type'] === 'Hourly' && (
                        <div className="pl-6 border-l-4 border-blue-100 space-y-4">
                            {renderRadioAsSelect("19.1- Did you ever work more than 8 hours in a day or 40 in a week, or do any work before clocking in, after clocking out, or during breaks without being paid?", "el_hourly_ot", ["Yes", "No"])}
                            {renderRadioAsSelect("19.2- Were you ever unable to take a full, uninterrupted 30-minute meal break before your 5th hour of work?", "el_hourly_meal", ["Yes", "No"])}
                            {renderRadioAsSelect("19.3- Did you miss any of your 10-minute paid rest breaks due to workload, staffing, or being told you were too busy?", "el_hourly_rest", ["Yes", "No"])}
                            {renderRadioAsSelect("19.4- Do you believe you have any unpaid hours, missing time, or shortened paychecks?", "el_hourly_unpaid", ["Yes", "No"])}
                            {renderRadioAsSelect("19.5- Did you ever pay out-of-pocket for work expenses—such as phone, mileage, tools, uniforms, supplies, or equipment—without reimbursement?", "el_hourly_expenses", ["Yes", "No"])}
                        </div>
                    )}

                    {renderSelect("20- How many employees does your company have in total?", "el_company_size", ["1 to 10 employees", "11 to 24 employees", "25 to 50 employees", "51 to 100 employees", "101 to 500 employees", "501+ employees"])}

                    {renderRadioAsSelect("21- Since being fired, have you found a new job?", "el_new_job", ["Yes", "No"])}
                    {answers['el_new_job'] === 'Yes' && (
                        <div className="pl-6 border-l-4 border-blue-100 space-y-4">
                            {renderInput("21.1- When did you start?", "el_new_job_start", "date")}
                            {renderInput("21.2- What is the new pay?", "el_new_job_pay")}
                        </div>
                    )}

                    {renderRadioAsSelect("22- Before you were fired, did you complain about your issue in writing?", "el_complaint", ["Yes", "No"])}
                    {renderRadioAsSelect("23- During your time there, were you ever written up or given a 'PIP'?", "el_pip", ["Yes", "No"])}
                    {renderRadioAsSelect("24- Were you over the age of 40?", "el_over_40", ["Yes", "No"])}
                    {renderRadioAsSelect("25- Do you have any physical or mental disabilities that the employer was aware of?", "el_disability", ["Yes", "No"])}

                    {renderInput("26- Start Date", "work_start_date", "date")}
                    {renderInput("27- End Date", "work_end_date", "date")}
                    {renderInput("28- Name of the company", "company_name")}
                    {renderInput("29- Employer Address", "el_employer_address")}
                    {renderInput("30- Employer Website", "el_employer_website")}
                    {renderInput("31- Employer Phone", "el_employer_phone")}
                    {renderInput("32- Employer Email", "el_employer_email")}
                    {renderRadioAsSelect("33- Does the owner have any other companies?", "el_owner_other_companies", ["Yes", "No"])}
                    {renderInput("34- Job Title", "job_title")}
                    {renderInput("35- Job Description", "el_job_desc", "textarea")}
                    {renderInput("36- Do you have any pics, videos, audios or writing supporting your claim?", "el_evidence", "textarea")}
                    {renderInput("37- Message to the lawyer", "el_message_lawyer", "textarea")}
                    {renderInput("38- Intake Note", "el_intake_note", "textarea")}
                    {renderInput("39- Case Summary", "el_case_summary", "textarea")}
                    {renderInput("40- Call Transcription", "el_transcription", "textarea")}
                </div>
            )}

            {/* --- WORKERS COMP --- */}
            {selectedType === 'Workers Comp' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {renderInput("1- Date of injury", "wc_date", "date")}
                    {renderInput("2- Time of injury", "wc_time")}
                    {renderInput("3- How did the injury happen? (Describe the accident)", "wc_desc", "textarea")}
                    {renderInput("4- Exact location where injury happened", "wc_location")}
                    {renderRadioAsSelect("5- Type of injury", "wc_type", ["Specific Incident (One-time accident)", "Cumulative Trauma (Pain that got worse over time)"])}

                    {renderRadioAsSelect("6- Were there any witnesses?", "wc_witnesses_exist", ["Yes", "No"])}
                    {answers['wc_witnesses_exist'] === 'Yes' && renderInput("Witness Names", "wc_witnesses_names")}

                    {renderCheckbox("7- What body part(s) were injured?", "wc_body_parts", [
                        "Head", "Neck", "Upper Back", "Lower Back", "Shoulders", "Arms",
                        "Hands/Fingers", "Hips", "Legs", "Knees", "Feet/Toes", "Internal/Stress"
                    ])}

                    {renderSelect("8- Pain Level (1-10)", "wc_pain_level", ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"])}
                    {renderRadioAsSelect("9- Did you go to ER/Urgent Care on the day it happened?", "wc_er", ["Yes", "No"])}
                    {renderRadioAsSelect("10- Have you seen a doctor since the day of injury?", "wc_doctor", ["Yes", "No"])}
                    {renderRadioAsSelect("11- Have you had tests like X-Rays, MRI, CT?", "wc_tests", ["Yes", "No"])}
                    {renderRadioAsSelect("12- Have you ever injured this same body part in the past?", "wc_prior_injury", ["Yes", "No"])}
                    {renderRadioAsSelect("13- Did you report the injury to supervisor/HR?", "wc_reported", ["Yes", "No"])}
                    {renderInput("14- Who did you report to? (Name/Title)", "wc_reported_to")}
                    {renderRadioAsSelect("15- How did you report it?", "wc_report_method", ["Verbally", "In writing", "Formal incident report"])}
                    {renderRadioAsSelect("16- Did employer provide Workers' Comp Claim Form (DWC-1)?", "wc_dwc1", ["Yes", "No"])}
                    {renderRadioAsSelect("17- Did employer send you to a specific clinic?", "wc_company_doctor", ["Yes", "No"])}
                    {renderSelect("18- Current work status", "wc_work_status", ["Still working full duty", "Working 'Light Duty'", "Off work completely"])}
                    {renderRadioAsSelect("19- Has a doctor given you a written note for work restrictions?", "wc_restrictions_note", ["Yes", "No"])}
                    {renderRadioAsSelect("20- Are you receiving 'Temporary Disability' checks?", "wc_disability_checks", ["Yes", "No"])}
                    {renderRadioAsSelect("21- Retaliation (Fired/Cut hours due to injury)?", "wc_retaliation", ["Yes", "No"])}
                    {renderRadioAsSelect("22- Did manager threaten 'Don't file a claim'?", "wc_threatened", ["Yes", "No"])}

                    {renderInput("23- Name of the company", "company_name")}
                    {renderInput("24- Workers' Comp Insurance Carrier Name", "wc_insurance_carrier")}
                    {renderInput("25- Average weekly wage before taxes", "wc_wage")}
                    {renderRadioAsSelect("26- Do you have a second job?", "wc_second_job", ["Yes", "No"])}
                    {renderRadioAsSelect("27- Are you receiving Social Security Disability?", "wc_ssdi", ["Yes", "No"])}
                    {renderRadioAsSelect("28- Have you spoken to other attorneys?", "wc_other_attorney", ["Yes", "No"])}
                    {renderRadioAsSelect("29- Can you provide paystubs/notes within 24 hours?", "wc_docs_avail", ["Yes", "No"])}
                    {renderInput("30- Evidence (Pics/Video/Audio)", "wc_evidence", "textarea")}
                    {renderInput("31- Message to the lawyer", "wc_message_lawyer", "textarea")}
                    {renderInput("32- Intake Note", "wc_intake_note", "textarea")}
                    {renderInput("33- Case Summary", "wc_case_summary", "textarea")}
                    {renderInput("34- Call Transcription", "wc_transcription", "textarea")}
                </div>
            )}

            {/* --- 1099 --- */}
            {selectedType === '1099' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {renderRadioAsSelect("1- Have you been fired from your job?", "1099_fired", ["Yes", "No"])}
                    {renderSelect("2- What sector did you work in?", "1099_sector", ["Union", "Government", "Private", "Other"])}
                    {renderSelect("3- What was your employment status?", "1099_status", ["Employee (W-2)", "Independent Contractor"])}
                    {renderInput("4- Name of the company", "company_name")}
                    {renderInput("5- Hourly wage or annual salary", "1099_wage")}
                    {renderSelect("6- How were you compensated?", "1099_compensation", ["Direct deposit", "Check", "Zelle", "Other"])}
                    {renderSelect("7- Total employees in company", "1099_company_size", ["1 to 10 employees", "11 to 24 employees", "25 to 50 employees", "51 to 100 employees", "101 to 500 employees", "501+ employees"])}
                    {renderSelect("8- How long ago were you fired?", "1099_fired_time", ["Less than 6 months ago", "6 months to 2 years", "2 to 3 years", "Over 3 years ago"])}

                    {renderInput("9- Start date", "work_start_date", "date")}
                    {renderInput("10- End date", "work_end_date", "date")}
                    {renderSelect("11- How long did you work there?", "1099_tenure", ["Less than 6 months", "6 months to 2 years", "3 to 5 years", "6 to 10 years", "11+ years"])}

                    {renderRadioAsSelect("12- Did the company tell you how to do your job?", "1099_control_job", ["Yes", "No"])}
                    {renderRadioAsSelect("13- Did the company set your schedule or work hours?", "1099_control_schedule", ["Yes", "No"])}
                    {renderRadioAsSelect("14- Did they make you work at a place they chose?", "1099_control_location", ["Yes", "No"])}
                    {renderRadioAsSelect("15- Did you do the same kind of work the company normally does?", "1099_core_work", ["Yes", "No"])}
                    {renderRadioAsSelect("16- Did you feel like part of their regular team?", "1099_integration", ["Yes", "No"])}
                    {renderRadioAsSelect("17- Did the company give you the tools or equipment to do the job?", "1099_tools", ["Yes", "No"])}
                    {renderRadioAsSelect("18- Did the company train you on how they want the job done?", "1099_training", ["Yes", "No"])}
                    {renderRadioAsSelect("19- Could the company punish you or fire you if you didn't follow their rules?", "1099_discipline", ["Yes", "No"])}
                    {renderRadioAsSelect("20- Were you paid hourly or with regular paychecks?", "1099_paid_regularly", ["Yes", "No"])}
                    {renderRadioAsSelect("21- Were you working only for this company?", "1099_exclusive", ["Yes", "No"])}
                    {renderRadioAsSelect("22- Did you pay for work expenses yourself (without reimbursement)?", "1099_expenses", ["Yes", "No"])}
                    {renderRadioAsSelect("23- Was the job ongoing with no real end date?", "1099_continuous", ["Yes", "No"])}
                    {renderRadioAsSelect("24- Did the company require you to wear a uniform, carry business cards, or use company email?", "1099_branding", ["Yes", "No"])}

                    {renderRadioAsSelect("25- Can you provide paystubs/termination letter within 24 hours?", "1099_docs_avail", ["Yes", "No"])}
                    {renderInput("26- Evidence (Pics/Video/Audio)", "1099_evidence", "textarea")}
                    {renderInput("27- Message to the lawyer", "1099_message_lawyer", "textarea")}
                    {renderInput("28- Intake note", "1099_intake_note", "textarea")}
                    {renderInput("29- Case summary", "1099_case_summary", "textarea")}
                    {renderInput("30- Call transcription", "1099_transcription", "textarea")}
                </div>
            )}

            {canEdit && (
                <div className="flex justify-end pt-6 border-t pt-8">
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="bg-green-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-green-700 shadow-lg shadow-green-500/20 disabled:opacity-50 transition-all transform hover:scale-[1.02]"
                    >
                        {saving ? 'Saving Data...' : 'Save Questionnaire Data'}
                    </button>
                </div>
            )}
        </div>
    );
}
