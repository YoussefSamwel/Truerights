'use client';

import dynamic from 'next/dynamic';

const IntakeForm = dynamic(() => import('@/components/IntakeForm'), {
    ssr: false,
    loading: () => (
        <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg mx-auto border-t-4 border-yellow-500 p-8 min-h-[300px] flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin" />
        </div>
    ),
});

export default function IntakeFormClient() {
    return <IntakeForm />;
}
