import { PublicPageLayout } from '@/components/layout/PublicPageLayout';

export function PrivacyPage() {
  return (
    <PublicPageLayout title="Privacy Policy" lastUpdated="January 1, 2025">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">Introduction</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            SupportAI is operated by TrueWeb Solutions Ltd ("we", "us", or "our"). This Privacy Policy explains how
            we collect, use, disclose, and protect your personal information when you use our platform. By accessing
            or using SupportAI, you agree to the practices described in this policy. If you do not agree, please
            discontinue use of the service.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">Information We Collect</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed mb-3">
            We collect the following categories of information to provide and improve our service:
          </p>
          <ul className="list-disc list-inside space-y-2 text-slate-600 dark:text-slate-400">
            <li>
              <strong>Email address</strong> — collected at registration and used for account authentication,
              billing communications, and product updates.
            </li>
            <li>
              <strong>Business name</strong> — provided during onboarding to personalise your workspace and
              the chatbots you create.
            </li>
            <li>
              <strong>Chat logs</strong> — conversations between your website visitors and your deployed chatbots
              are stored to provide conversation history to customers and to give you access to analytics and
              transcripts within your dashboard.
            </li>
            <li>
              <strong>Usage data</strong> — page views, feature interactions, session duration, and error events
              collected to help us diagnose issues and improve the platform.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">How We Use Your Data</h2>
          <ul className="list-disc list-inside space-y-2 text-slate-600 dark:text-slate-400">
            <li>To create and maintain your account and subscription.</li>
            <li>To operate the chatbot infrastructure and deliver AI-powered responses on your behalf.</li>
            <li>To send transactional emails such as receipts, password resets, and service notices.</li>
            <li>To monitor platform performance and fix bugs.</li>
            <li>To comply with legal obligations under Nigerian law.</li>
          </ul>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed mt-3">
            We do <strong>not</strong> use your chat conversations or business data to train our AI models.
            Your data remains yours. It is never sold or shared with third parties for marketing purposes.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">Third-Party Services</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed mb-3">
            We rely on the following trusted third-party services to operate SupportAI:
          </p>
          <ul className="list-disc list-inside space-y-2 text-slate-600 dark:text-slate-400">
            <li>
              <strong>Google OAuth</strong> — used to allow users to sign in with their Google account securely
              without storing a password on our servers.
            </li>
            <li>
              <strong>Google Gemini AI</strong> — processes natural-language queries from your website visitors
              and generates responses based on the knowledge base you configure.
            </li>
            <li>
              <strong>MongoDB Atlas</strong> — our primary database provider, used to store account data, bot
              configurations, and conversation logs. Data is stored in secure, encrypted clusters.
            </li>
          </ul>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed mt-3">
            Each provider maintains its own privacy policy and data processing agreements. We recommend reviewing
            their policies for full details on how they handle data passed through our integrations.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">Data Security</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            We implement industry-standard security measures, including TLS encryption in transit, bcrypt password
            hashing, JWT-based session management, and role-based access controls. Access to production data is
            restricted to authorised personnel only. While we take every reasonable precaution, no transmission over
            the internet is completely secure, and we cannot guarantee absolute security.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">Your Rights</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed mb-3">
            You have the following rights regarding your personal data:
          </p>
          <ul className="list-disc list-inside space-y-2 text-slate-600 dark:text-slate-400">
            <li><strong>Access</strong> — request a copy of the personal data we hold about you.</li>
            <li><strong>Deletion</strong> — request deletion of your account and all associated data.</li>
            <li><strong>Export</strong> — request an export of your conversation logs and account information
              in a portable format.
            </li>
            <li><strong>Correction</strong> — update inaccurate personal information via your account settings.</li>
          </ul>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed mt-3">
            To exercise any of these rights, email us at support@supportai.com.ng. We will respond within 10
            business days.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">NDPR Compliance</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            TrueWeb Solutions Ltd operates in compliance with the Nigeria Data Protection Regulation (NDPR) issued
            by the National Information Technology Development Agency (NITDA). We collect only the data necessary
            for the stated purposes, store it securely, and provide individuals with the rights described above.
            Users who believe their data rights have been violated may lodge a complaint with NITDA.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">Children's Privacy</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            SupportAI is intended for use by businesses and is not directed at children under the age of 13. We do
            not knowingly collect personal information from anyone under 13. If you believe a child has provided us
            with personal data, please contact us and we will delete it promptly.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">Contact</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            If you have questions or concerns about this Privacy Policy, please reach out to our team at{' '}
            <a href="mailto:support@supportai.com.ng" className="text-primary-600 hover:underline">
              support@supportai.com.ng
            </a>
            . For formal data protection enquiries, write to: TrueWeb Solutions Ltd, Abuja, Federal Republic of
            Nigeria.
          </p>
        </section>

      </div>
    </PublicPageLayout>
  );
}
