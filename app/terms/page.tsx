export const metadata = { title: 'Terms of Use | TrueRights' };

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-white pb-20">
      <div className="bg-blue-900 text-white py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold">Terms of Use</h1>
        </div>
      </div>
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="prose prose-blue max-w-none whitespace-pre-wrap text-gray-700">
          <p>PLEASE READ THE FOLLOWING TERMS OF USE AND PRIVACY POLICY CAREFULLY BEFORE USING THE TrueRights WEBSITE.</p>
          <h3>Copyright</h3>
          <p>The entire content included on this site, including but not limited to text, graphics or code is copyrighted as a collective work under the United States and other copyright laws.</p>
          {/* You can paste the rest of your long terms text here */}
        </div>
      </div>
    </div>
  );
}