import { PublicPageLayout } from '@/components/layout/PublicPageLayout';

export function RefundPage() {
  return (
    <PublicPageLayout title="Refund Policy" lastUpdated="January 1, 2025">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">Our Commitment</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            We want you to feel confident when upgrading your SupportAI plan. If you are not satisfied with
            your subscription, this policy explains the conditions under which you may request a refund. Please
            read the terms carefully before making a purchase.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">7-Day Money-Back Guarantee</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            First-time upgrades to the Pro or Enterprise plan are eligible for a full refund within 7 calendar
            days of the initial charge. This guarantee applies only to your first paid subscription on a given
            account — it does not apply to renewals, plan changes between paid tiers, or accounts that have
            previously received a refund.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">Usage Threshold Exception</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            If your account has consumed more than 500 chat conversations during the 7-day evaluation period,
            your request will not be eligible for a refund. This threshold exists to prevent abuse of the
            money-back guarantee while still giving genuine users ample opportunity to evaluate the platform.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">Prorated Refunds</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            Where a refund is approved within the 7-day window, we will refund only the unused portion of your
            billing period calculated on a per-day basis. For example, if you cancel on day 4 of a 30-day
            billing cycle, you will receive a refund for the remaining 26 days.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">Downgrades</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            You may downgrade to a lower plan or to the free tier at any time from your billing settings. When
            you downgrade, the change takes effect at the start of the next billing cycle. No refund will be
            issued for the remaining days in your current billing period following a downgrade.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">Non-Refundable Situations</h2>
          <ul className="list-disc list-inside space-y-2 text-slate-600 dark:text-slate-400">
            <li>Subscription renewals (monthly recurring charges after the first billing cycle).</li>
            <li>Accounts suspended or terminated for violations of our Terms of Service.</li>
            <li>Requests submitted more than 7 days after the charge date.</li>
            <li>Accounts that have already received a refund previously.</li>
            <li>Usage exceeding 500 chats during the refund eligibility window.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">How to Request a Refund</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed mb-3">
            To request a refund, send an email to{' '}
            <a href="mailto:billing@supportai.com.ng" className="text-primary-600 hover:underline">
              billing@supportai.com.ng
            </a>{' '}
            with the following information:
          </p>
          <ul className="list-disc list-inside space-y-2 text-slate-600 dark:text-slate-400">
            <li>The email address associated with your SupportAI account.</li>
            <li>A brief reason for your refund request.</li>
          </ul>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed mt-3">
            Our billing team will review your request and respond within 3 business days. If approved, refunds
            are processed back to the original payment method and may take an additional 5 to 10 business days
            to appear depending on your bank or card issuer.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">Contact</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            For billing enquiries, email{' '}
            <a href="mailto:billing@supportai.com.ng" className="text-primary-600 hover:underline">
              billing@supportai.com.ng
            </a>
            . For general support, email{' '}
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
