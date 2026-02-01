export const metadata = { title: 'Privacy Policy | TrueRights' };

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white pb-20">
      <div className="bg-blue-900 text-white py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold">Privacy Policy</h1>
        </div>
      </div>
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="prose prose-blue max-w-none whitespace-pre-wrap text-gray-700">
          <p>Last updated: December 01, 2025</p>
          <p>SMS opt-in or phone numbers for the purpose of SMS are not being shared with any third party and affiliate company for marketing purposes.</p>
          <h3>Interpretation and Definitions</h3>
          <p>The words of which the initial letter is capitalized have meanings defined under the following conditions. The following definitions shall have the same meaning regardless of whether they appear in singular or in plural.</p>
          {/* You can paste the rest of your long privacy text here */}
          <p>If you have any questions about this Privacy Policy, You can contact us by email: info@truerights.com</p>
        </div>
      </div>
    </div>
  );
}