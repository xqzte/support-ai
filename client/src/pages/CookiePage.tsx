import { PublicPageLayout } from '@/components/layout/PublicPageLayout';

export function CookiePage() {
  return (
    <PublicPageLayout title="Cookie Policy" lastUpdated="January 1, 2025">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">What Are Cookies</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            Cookies are small text files placed on your device by a website when you visit it. They are widely
            used to make websites work correctly, remember your preferences, and provide basic usage insights to
            site operators. SupportAI uses a minimal set of cookies that are strictly necessary to operate the
            service.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">Cookies We Use</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed mb-3">
            We use only essential cookies required for the platform to function. We do not use any third-party
            advertising cookies or tracking pixels.
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
              <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3 font-semibold">Cookie / Storage Key</th>
                  <th className="px-4 py-3 font-semibold">Purpose</th>
                  <th className="px-4 py-3 font-semibold">Expiry</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                <tr className="bg-white dark:bg-slate-900">
                  <td className="px-4 py-3 font-mono text-xs">auth_session</td>
                  <td className="px-4 py-3">Keeps you logged in to your SupportAI account.</td>
                  <td className="px-4 py-3">30 days</td>
                </tr>
                <tr className="bg-white dark:bg-slate-900">
                  <td className="px-4 py-3 font-mono text-xs">theme (localStorage)</td>
                  <td className="px-4 py-3">Remembers your light or dark mode preference.</td>
                  <td className="px-4 py-3">Persistent (localStorage)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">What We Do Not Use</h2>
          <ul className="list-disc list-inside space-y-2 text-slate-600 dark:text-slate-400">
            <li>Analytics cookies or tracking scripts (e.g., Google Analytics, Hotjar).</li>
            <li>Advertising cookies or retargeting pixels (e.g., Facebook Pixel, Google Ads).</li>
            <li>Cross-site tracking or fingerprinting technologies.</li>
            <li>Any cookie that identifies you outside of the SupportAI platform.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">How to Disable Cookies</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            You can control and manage cookies through your browser settings. Most browsers allow you to block,
            delete, or receive a warning before cookies are set. Refer to your browser's help documentation for
            specific instructions:
          </p>
          <ul className="list-disc list-inside space-y-2 text-slate-600 dark:text-slate-400 mt-3">
            <li>Chrome: Settings &rarr; Privacy and Security &rarr; Cookies and other site data.</li>
            <li>Firefox: Settings &rarr; Privacy and Security &rarr; Cookies and Site Data.</li>
            <li>Safari: Preferences &rarr; Privacy &rarr; Manage Website Data.</li>
            <li>Edge: Settings &rarr; Cookies and site permissions.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">Important Notice</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            Disabling or deleting the authentication session cookie will log you out of SupportAI immediately.
            You will need to log in again each time you visit the platform if essential cookies are blocked in
            your browser. Clearing localStorage will reset your theme preference to the system default.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">Changes to This Policy</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            We may update this Cookie Policy as we introduce new features or in response to changes in applicable
            law. The "Last updated" date at the top of this page will reflect the most recent revision. We
            encourage you to review this policy periodically.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">Contact</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            If you have questions about our use of cookies, email us at{' '}
            <a href="mailto:support@supportai.com.ng" className="text-primary-600 hover:underline">
              support@supportai.com.ng
            </a>
            .
          </p>
        </section>

      </div>
    </PublicPageLayout>
  );
}
