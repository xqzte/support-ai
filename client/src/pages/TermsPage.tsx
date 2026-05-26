import { PublicPageLayout } from '@/components/layout/PublicPageLayout';

export function TermsPage() {
  return (
    <PublicPageLayout title="Terms of Service" lastUpdated="January 1, 2025">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">Acceptance of Terms</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            By creating an account or using SupportAI in any way, you agree to be bound by these Terms of Service
            ("Terms"). These Terms form a legally binding agreement between you ("User" or "you") and TrueWeb
            Solutions Ltd ("Company", "we", or "us"). If you do not agree to these Terms, you must not use the
            service. We reserve the right to update these Terms at any time; continued use after changes constitutes
            acceptance.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">Service Description</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            SupportAI is an AI-powered chatbot builder designed for Nigerian small and medium-sized enterprises
            (SMEs). The platform allows businesses to create, train, and deploy conversational AI bots on their
            websites to handle customer support, lead capture, and FAQs. Features include multilingual support
            (English, Pidgin, Yoruba, Hausa), real-time chat, analytics dashboards, and subscription-based
            access controls.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">Account Registration</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            You must provide accurate and complete information when registering. You are responsible for maintaining
            the confidentiality of your login credentials and for all activity that occurs under your account. You
            must notify us immediately of any unauthorised use of your account. We reserve the right to refuse
            registration or terminate accounts at our discretion.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">Acceptable Use</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed mb-3">
            You agree not to use SupportAI to:
          </p>
          <ul className="list-disc list-inside space-y-2 text-slate-600 dark:text-slate-400">
            <li>Send spam, unsolicited messages, or bulk communications without recipient consent.</li>
            <li>Distribute illegal, defamatory, obscene, or harmful content.</li>
            <li>Impersonate any person, business, or government entity.</li>
            <li>Attempt to reverse-engineer, scrape, or disrupt the platform or its infrastructure.</li>
            <li>Use the service for any purpose that violates Nigerian law or applicable international regulations.</li>
            <li>Train competing AI systems or products using data derived from SupportAI.</li>
          </ul>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed mt-3">
            Violations may result in immediate account suspension without refund.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">AI Disclaimer</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            SupportAI uses large language models to generate responses. While we work to ensure accuracy, AI
            responses may occasionally be incomplete, outdated, or incorrect. You are solely responsible for the
            knowledge base content you upload and for reviewing AI outputs before relying on them in your business
            operations. We do not warrant that chatbot responses will be error-free. Users must train their bots
            carefully and monitor conversations regularly.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">Intellectual Property</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            All platform software, branding, designs, and documentation are the exclusive property of TrueWeb
            Solutions Ltd. You retain ownership of the content and data you upload to SupportAI. By uploading
            content, you grant us a limited, non-exclusive licence to process and store that content solely for
            the purpose of operating the service on your behalf.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">Payment Terms</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            Paid plans are billed on a monthly subscription basis. Subscriptions renew automatically at the end
            of each billing cycle unless you cancel before the renewal date. All prices are listed in Nigerian
            Naira (NGN). Failure to pay may result in service degradation or account suspension. Taxes, where
            applicable, are the responsibility of the subscriber.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">Termination</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            You may cancel your account at any time from your billing settings. We reserve the right to suspend or
            terminate your account for violations of these Terms, non-payment, or at our sole discretion with
            reasonable notice. Upon termination, your data may be retained for up to 30 days before permanent
            deletion, subject to our legal obligations.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">Limitation of Liability</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            To the maximum extent permitted by applicable law, TrueWeb Solutions Ltd shall not be liable for any
            indirect, incidental, special, consequential, or punitive damages arising out of your use of or
            inability to use the service. Our total aggregate liability to you for any claim shall not exceed the
            amount you paid us in the three months preceding the claim.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">Indemnification</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            You agree to indemnify, defend, and hold harmless TrueWeb Solutions Ltd and its officers, employees,
            and agents from any claims, damages, losses, or expenses (including legal fees) arising from your use
            of SupportAI, your violation of these Terms, or your infringement of any third-party rights.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">Governing Law</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            These Terms are governed by and construed in accordance with the laws of the Federal Republic of
            Nigeria. Any dispute arising from these Terms shall be subject to the exclusive jurisdiction of the
            courts of Nigeria.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">Changes to Terms</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            We may revise these Terms from time to time. When we make material changes, we will update the
            "Last updated" date at the top of this page and, where appropriate, notify you by email. Your
            continued use of SupportAI after changes become effective constitutes your acceptance of the
            revised Terms.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">Contact</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            For questions about these Terms, contact us at{' '}
            <a href="mailto:support@supportai.com.ng" className="text-primary-600 hover:underline">
              support@supportai.com.ng
            </a>
            . TrueWeb Solutions Ltd, Abuja, Federal Republic of Nigeria.
          </p>
        </section>

      </div>
    </PublicPageLayout>
  );
}
