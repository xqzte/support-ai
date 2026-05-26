import { Link } from 'react-router-dom';
import { Zap } from 'lucide-react';

interface PublicPageLayoutProps {
  children: React.ReactNode;
  title?: string;
  lastUpdated?: string;
}

export function PublicPageLayout({ children, title, lastUpdated }: PublicPageLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2 font-bold text-xl bg-gradient-to-r from-primary-600 to-violet-600 bg-clip-text text-transparent"
          >
            <Zap className="w-6 h-6 text-primary-600" />
            SupportAI
          </Link>

          {/* Nav */}
          <nav className="flex items-center gap-6">
            <Link
              to="/#features"
              className="text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
            >
              Features
            </Link>
            <Link
              to="/#pricing"
              className="text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
            >
              Pricing
            </Link>
            <Link
              to="/login"
              className="text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="text-sm bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg font-semibold transition-colors"
            >
              Get Started
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero section (only when title is provided) */}
      {title && (
        <section className="bg-slate-50 dark:bg-slate-900/50 py-14 border-b border-slate-200 dark:border-slate-800">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
            <h1 className="text-4xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
              {title}
            </h1>
            {lastUpdated && (
              <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                Last updated: {lastUpdated}
              </p>
            )}
          </div>
        </section>
      )}

      {/* Main content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {/* Company links */}
            <div>
              <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-wider mb-4">
                Company
              </h3>
              <ul className="space-y-3">
                <li>
                  <Link to="/about" className="text-sm hover:text-slate-200 transition-colors">
                    About
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="text-sm hover:text-slate-200 transition-colors">
                    Contact
                  </Link>
                </li>
                <li>
                  <Link to="/#pricing" className="text-sm hover:text-slate-200 transition-colors">
                    Pricing
                  </Link>
                </li>
              </ul>
            </div>

            {/* Legal links */}
            <div>
              <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-wider mb-4">
                Legal
              </h3>
              <ul className="space-y-3">
                <li>
                  <Link to="/privacy" className="text-sm hover:text-slate-200 transition-colors">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="text-sm hover:text-slate-200 transition-colors">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link to="/refund" className="text-sm hover:text-slate-200 transition-colors">
                    Refund Policy
                  </Link>
                </li>
                <li>
                  <Link to="/cookies" className="text-sm hover:text-slate-200 transition-colors">
                    Cookie Policy
                  </Link>
                </li>
              </ul>
            </div>

            {/* Socials */}
            <div>
              <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-wider mb-4">
                Follow Us
              </h3>
              <ul className="space-y-3">
                <li>
                  <a
                    href="https://twitter.com/supportai_ng"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm hover:text-slate-200 transition-colors"
                  >
                    X (Twitter)
                  </a>
                </li>
                <li>
                  <a
                    href="https://linkedin.com/company/supportai-ng"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm hover:text-slate-200 transition-colors"
                  >
                    LinkedIn
                  </a>
                </li>
                <li>
                  <a
                    href="https://instagram.com/supportai_ng"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm hover:text-slate-200 transition-colors"
                  >
                    Instagram
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom row */}
          <div className="mt-10 pt-6 border-t border-slate-800 text-center text-sm text-slate-500">
            &copy; 2025 TrueWeb Solutions Ltd. All rights reserved. | Made in Nigeria 🇳🇬
          </div>
        </div>
      </footer>
    </div>
  );
}
