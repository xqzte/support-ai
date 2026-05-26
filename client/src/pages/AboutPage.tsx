import { PublicPageLayout } from '@/components/layout/PublicPageLayout';

const STATS = [
  { value: '500+', label: 'Businesses' },
  { value: '4', label: 'Languages' },
  { value: '< 5 min', label: 'Setup time' },
  { value: '24/7', label: 'Uptime' },
];

export function AboutPage() {
  return (
    <PublicPageLayout title="About SupportAI">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">

        {/* Stat cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-2">
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="bg-primary-50 dark:bg-primary-900/20 rounded-xl p-5 text-center"
            >
              <p className="text-2xl font-extrabold text-primary-700 dark:text-primary-400">
                {stat.value}
              </p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 font-medium">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">Our Mission</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            Our mission is to empower Nigerian small and medium-sized businesses with AI-powered customer support
            that truly speaks their language. We believe every Nigerian business — regardless of size or budget —
            deserves a support experience that matches what their customers expect: fast, friendly, and fluent in
            the way Nigerians actually communicate.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">What is SupportAI</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            SupportAI is an AI chatbot builder purpose-built for Nigerian businesses. With SupportAI, you can
            create, train, and deploy multilingual AI chatbots that understand English, Nigerian Pidgin, Yoruba,
            and Hausa — all from a single dashboard.
          </p>
          <ul className="list-disc list-inside space-y-2 text-slate-600 dark:text-slate-400 mt-3">
            <li>Reduce customer response time from hours to seconds.</li>
            <li>Capture leads automatically — 24 hours a day, 7 days a week.</li>
            <li>Scale your customer support without hiring additional staff.</li>
            <li>Deploy with a single script tag — no developers required.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">Built for Nigeria</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            We understand Nigerian customer behaviour because we live it. Our AI is trained to recognise Nigerian
            Pidgin expressions, local slang, and the cultural context that shapes how Nigerians ask questions.
            Pricing is in Naira, billing is straightforward, and our support team operates in Nigerian time zones.
            SupportAI is not a generic global tool adapted for Nigeria — it was designed with Nigerian businesses
            in mind from day one.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">The Company</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            SupportAI is a product of TrueWeb Solutions Ltd, a technology company registered in the Federal
            Republic of Nigeria. We are based in Abuja and were founded in 2024 with a focus on building
            practical AI tools for African businesses.
          </p>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed mt-3">
            For general enquiries, reach us at{' '}
            <a href="mailto:hello@truewebsolutions.ng" className="text-primary-600 hover:underline">
              hello@truewebsolutions.ng
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3">Technology</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            SupportAI is powered by Google Gemini AI as the primary language model, with Groq Llama as a
            fallback layer to ensure reliability during high-demand periods or service disruptions. Conversation
            and account data are stored securely in MongoDB Atlas. Real-time chat is delivered via Socket.IO,
            enabling a smooth, streaming experience for your customers — similar to the interactions they are
            already familiar with from modern messaging apps.
          </p>
        </section>

      </div>
    </PublicPageLayout>
  );
}
