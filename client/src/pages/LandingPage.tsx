import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BotMascot } from '@/components/landing/BotMascot';
import {
  Zap, MessageSquare, Users, BarChart3, Globe, Shield, Rocket,
  Check, ChevronRight, Star, ArrowRight, Bot, Menu, X,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { useThemeStore } from '@/stores/themeStore';

const DEMO_MESSAGES = [
  { role: 'user', lang: '🇬🇧', text: 'Do you deliver to Lekki?' },
  { role: 'bot', text: 'Yes! We deliver to Lekki with a ₦500 fee. Free delivery above ₦5,000! 🛵' },
  { role: 'user', lang: '🇳🇬', text: 'How far! E get jollof rice?' },
  { role: 'bot', text: 'E dey o! Jollof Rice na ₦2,500 (large) or ₦1,500 (small). Wetin else you wan add? 😄' },
  { role: 'user', lang: '🟢', text: 'Ẹ káàárọ̀! Iye Egusi Soup melo ni?' },
  { role: 'bot', text: 'Ẹ káàárọ̀! Egusi Soup + Pounded Yam ni ₦3,000. E dara gan! 🍲' },
];

const FEATURES = [
  { icon: <Globe className="w-6 h-6" />, title: '4 Nigerian Languages', desc: 'English, Pidgin, Yoruba, and Hausa. Your bot speaks your customers\' language.' },
  { icon: <Rocket className="w-6 h-6" />, title: 'Deploy in 5 Minutes', desc: 'Copy one script tag to your website. No coding required.' },
  { icon: <Users className="w-6 h-6" />, title: 'Automatic Lead Capture', desc: 'Bot collects customer names and phone numbers naturally during conversation.' },
  { icon: <BarChart3 className="w-6 h-6" />, title: 'Full Analytics', desc: 'See conversations, languages, peak hours, and unanswered questions.' },
  { icon: <Shield className="w-6 h-6" />, title: 'RAG-Powered Accuracy', desc: 'Answers only from your business data. No hallucinations, no wrong prices.' },
  { icon: <MessageSquare className="w-6 h-6" />, title: 'Real-Time Streaming', desc: 'Responses stream in real-time like ChatGPT. Fast, smooth experience.' },
];

const PRICING = [
  {
    name: 'Free',
    price: '₦0',
    period: '',
    features: ['1 AI bot', '500 chats/month', '4 languages', 'Lead capture', 'Basic analytics', 'SupportAI branding'],
    cta: 'Get Started',
    popular: false,
  },
  {
    name: 'Pro',
    price: '₦5,000',
    period: '/month',
    features: ['5 AI bots', '5,000 chats/month', '4 languages', 'Lead capture + CRM', 'Full analytics', 'Remove branding', 'CSV export', 'Priority support'],
    cta: 'Start Free Trial',
    popular: true,
  },
  {
    name: 'Enterprise',
    price: '₦15,000',
    period: '/month',
    features: ['Unlimited bots', 'Unlimited chats', 'White-label widget', 'Custom analytics', 'API access', 'Dedicated support', 'SLA guarantee'],
    cta: 'Contact Us',
    popular: false,
  },
];

const TESTIMONIALS = [
  { name: 'Tolu Adeyemi', role: 'Owner, Tolu\'s Kitchen', text: 'Before SupportAI, I was answering the same questions 50 times a day. Now my bot handles it all and I get real leads.', rating: 5, avatar: 'TA' },
  { name: 'Emeka Okafor', role: 'CEO, QuickDeliver Lagos', text: 'My customers love chatting in Pidgin. The bot sounds just like one of my staff. Incredible.', rating: 5, avatar: 'EO' },
  { name: 'Fatima Aliyu', role: 'Founder, Hausa Fabrics', text: 'The Hausa language support is perfect. My customers from Kano feel right at home.', rating: 5, avatar: 'FA' },
];

function AnimatedChat() {
  const [visibleCount, setVisibleCount] = useState(1);

  useEffect(() => {
    if (visibleCount >= DEMO_MESSAGES.length) return;
    const timer = setTimeout(() => setVisibleCount((c) => c + 1), 1500);
    return () => clearTimeout(timer);
  }, [visibleCount]);

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl overflow-hidden max-w-sm mx-auto">
      <div className="bg-primary-600 px-4 py-3 flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
          <Bot className="w-4 h-4 text-white" />
        </div>
        <div>
          <p className="text-white text-sm font-semibold">Lagoon AI</p>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-green-300 animate-pulse" />
            <span className="text-white/70 text-xs">Online</span>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-3 min-h-[260px] bg-slate-50 dark:bg-slate-900/50">
        {DEMO_MESSAGES.slice(0, visibleCount).map((msg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn('flex gap-2', msg.role === 'user' ? 'flex-row-reverse' : '')}
          >
            {msg.role === 'user' && (
              <span className="text-base shrink-0 mt-1">{msg.lang}</span>
            )}
            {msg.role === 'bot' && (
              <div className="w-7 h-7 rounded-full bg-primary-600 flex items-center justify-center shrink-0 mt-0.5">
                <Bot className="w-3.5 h-3.5 text-white" />
              </div>
            )}
            <div className={cn(
              'max-w-[80%] px-3 py-2 rounded-2xl text-sm',
              msg.role === 'user'
                ? 'bg-primary-600 text-white rounded-tr-sm'
                : 'bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 shadow-sm rounded-tl-sm'
            )}>
              {msg.text}
            </div>
          </motion.div>
        ))}
        {visibleCount < DEMO_MESSAGES.length && (
          <div className="flex gap-1.5 ml-9">
            {[0, 1, 2].map((i) => (
              <div key={i} className={cn('w-2 h-2 rounded-full bg-slate-300 animate-bounce', `animation-delay-${(i + 1) * 100}`)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function LandingPage() {
  const [mobileMenu, setMobileMenu] = useState(false);
  const { isDark, toggle } = useThemeStore();

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900">
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold font-display text-slate-900 dark:text-white">SupportAI</span>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-400">
            <a href="#features" className="hover:text-slate-900 dark:hover:text-white transition-colors">Features</a>
            <a href="#languages" className="hover:text-slate-900 dark:hover:text-white transition-colors">Languages</a>
            <a href="#pricing" className="hover:text-slate-900 dark:hover:text-white transition-colors">Pricing</a>
          </nav>

          <div className="flex items-center gap-3">
            <button onClick={toggle} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500">
              {isDark ? '☀️' : '🌙'}
            </button>
            <Link to="/login" className="hidden sm:block text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white">
              Sign In
            </Link>
            <Link to="/register">
              <Button size="sm">Get Started Free</Button>
            </Link>
            <button className="md:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800" onClick={() => setMobileMenu(!mobileMenu)}>
              {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenu && (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-800 p-4 space-y-3 bg-white dark:bg-slate-900">
            <a href="#features" className="block text-sm font-medium text-slate-600" onClick={() => setMobileMenu(false)}>Features</a>
            <a href="#languages" className="block text-sm font-medium text-slate-600" onClick={() => setMobileMenu(false)}>Languages</a>
            <a href="#pricing" className="block text-sm font-medium text-slate-600" onClick={() => setMobileMenu(false)}>Pricing</a>
            <Link to="/login" className="block text-sm font-medium text-slate-600">Sign In</Link>
          </div>
        )}
      </header>

      <section className="relative overflow-hidden pt-16 pb-24 px-4">
        <div className="absolute inset-0 gradient-bg opacity-5" />
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 rounded-full text-sm font-medium mb-6">
              <span className="w-2 h-2 rounded-full bg-primary-500 animate-pulse" />
              Now with Pidgin, Yoruba & Hausa support
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold font-display text-slate-900 dark:text-white leading-tight text-balance">
              AI Customer Support for Every{' '}
              <span className="gradient-text">Nigerian Business</span>
            </h1>
            <p className="text-lg text-slate-600 dark:text-slate-400 mt-6 text-balance">
              Deploy a multilingual AI chatbot to your website in 5 minutes. Answer customer questions 24/7, capture leads automatically, and grow your sales.
            </p>
            <div className="flex flex-wrap gap-3 mt-8">
              <Link to="/register">
                <Button size="lg">
                  Start Free — No Credit Card
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <a href="#demo">
                <Button variant="outline" size="lg">See Demo</Button>
              </a>
            </div>
            <div className="flex items-center gap-4 mt-6 text-sm text-slate-500">
              {['Free plan available', 'Deploy in 5 min', '4 languages'].map((t) => (
                <div key={t} className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-primary-600" />
                  {t}
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            id="demo"
            className="flex flex-col lg:flex-row items-center gap-6 justify-center"
          >
            <BotMascot />
            <AnimatedChat />
          </motion.div>
        </div>
      </section>

      <section className="py-16 px-4 bg-slate-50 dark:bg-slate-800/50">
        <div className="max-w-7xl mx-auto text-center mb-4">
          <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">How it works</p>
          <h2 className="text-3xl font-bold font-display text-slate-900 dark:text-white mt-2">Deploy your bot in 3 steps</h2>
        </div>
        <div className="max-w-4xl mx-auto grid sm:grid-cols-3 gap-8 mt-10">
          {[
            { step: '1', icon: '📝', title: 'Add your business info', desc: 'Paste your menu, FAQ, and policies. Our AI learns your business in seconds.' },
            { step: '2', icon: '🤖', title: 'Configure your bot', desc: 'Pick languages, set the tone, and customize the greeting. Ready in minutes.' },
            { step: '3', icon: '🚀', title: 'Paste one script tag', desc: 'Copy the embed code to your website. Your AI bot is live instantly.' },
          ].map(({ step, icon, title, desc }) => (
            <div key={step} className="text-center">
              <div className="text-4xl mb-3">{icon}</div>
              <div className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-primary-600 text-white text-sm font-bold mb-3">{step}</div>
              <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">{title}</h3>
              <p className="text-sm text-slate-500">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="features" className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold font-display text-slate-900 dark:text-white">Everything you need</h2>
            <p className="text-slate-500 mt-2 text-lg">Built for Nigerian SMEs, packed with enterprise features</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(({ icon, title, desc }) => (
              <motion.div
                key={title}
                whileHover={{ y: -4 }}
                className="p-6 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-primary-200 dark:hover:border-primary-800 hover:shadow-lg transition-all"
              >
                <div className="w-12 h-12 rounded-xl bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center text-primary-600 dark:text-primary-400 mb-4">
                  {icon}
                </div>
                <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">{title}</h3>
                <p className="text-sm text-slate-500">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section id="languages" className="py-20 px-4 bg-slate-50 dark:bg-slate-800/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold font-display text-slate-900 dark:text-white">Speaks every Nigerian language</h2>
            <p className="text-slate-500 mt-2">Auto-detects the customer's language and responds naturally</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { flag: '🇬🇧', lang: 'English', example: '"Hello! How can I help you today?"', color: 'from-blue-500 to-blue-600' },
              { flag: '🇳🇬', lang: 'Pidgin', example: '"How far! Wetin you wan order?"', color: 'from-green-500 to-emerald-600' },
              { flag: '🟢', lang: 'Yoruba', example: '"Ẹ káàárọ̀! Kí ni ẹ fẹ́?"', color: 'from-teal-500 to-teal-600' },
              { flag: '🟡', lang: 'Hausa', example: '"Sannu da zuwa! Menene kuke bukata?"', color: 'from-amber-500 to-amber-600' },
            ].map(({ flag, lang, example, color }) => (
              <div key={lang} className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
                <div className="text-3xl mb-3">{flag}</div>
                <h3 className="font-bold text-slate-900 dark:text-slate-100 mb-2">{lang}</h3>
                <p className="text-sm text-slate-500 italic">"{example}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold font-display text-slate-900 dark:text-white">Simple, honest pricing</h2>
            <p className="text-slate-500 mt-2">Start free. Upgrade as you grow. All prices in Naira.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {PRICING.map(({ name, price, period, features, cta, popular }) => (
              <div
                key={name}
                className={cn(
                  'rounded-2xl p-6 border relative',
                  popular
                    ? 'border-primary-500 bg-primary-600 text-white shadow-2xl shadow-primary-200 dark:shadow-primary-900/30 scale-105'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800'
                )}
              >
                {popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gold-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                    MOST POPULAR
                  </div>
                )}
                <h3 className={cn('font-bold text-lg', popular ? 'text-white' : 'text-slate-900 dark:text-slate-100')}>{name}</h3>
                <div className="mt-3 mb-5">
                  <span className={cn('text-4xl font-bold', popular ? 'text-white' : 'text-slate-900 dark:text-slate-100')}>{price}</span>
                  <span className={cn('text-sm', popular ? 'text-white/70' : 'text-slate-500')}>{period}</span>
                </div>
                <div className="space-y-2.5 mb-6">
                  {features.map((f) => (
                    <div key={f} className={cn('flex items-center gap-2 text-sm', popular ? 'text-white/90' : 'text-slate-600 dark:text-slate-400')}>
                      <Check className={cn('w-4 h-4 shrink-0', popular ? 'text-white' : 'text-primary-600')} />
                      {f}
                    </div>
                  ))}
                </div>
                <Link to="/register">
                  <Button
                    fullWidth
                    variant={popular ? 'secondary' : 'primary'}
                    className={popular ? 'bg-white text-primary-700 hover:bg-white/90' : ''}
                  >
                    {cta}
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-4 bg-slate-50 dark:bg-slate-800/50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold font-display text-slate-900 dark:text-white">What Nigerian business owners say</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map(({ name, role, text, rating, avatar }) => (
              <div key={name} className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
                <div className="flex text-gold-400 mb-3">
                  {'★'.repeat(rating)}
                </div>
                <p className="text-slate-600 dark:text-slate-400 text-sm mb-4 italic">"{text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-primary-600 flex items-center justify-center text-white text-sm font-bold">
                    {avatar}
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-slate-900 dark:text-slate-100">{name}</p>
                    <p className="text-xs text-slate-500">{role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <div className="rounded-3xl gradient-bg p-12 text-white relative overflow-hidden">
            <div className="absolute inset-0 opacity-10">
              {Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="absolute rounded-full bg-white" style={{ width: Math.random() * 100 + 30, height: Math.random() * 100 + 30, left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`, opacity: 0.2 }} />
              ))}
            </div>
            <div className="relative">
              <h2 className="text-3xl font-bold font-display mb-3">Ready to grow your business?</h2>
              <p className="text-white/80 mb-8">Join hundreds of Nigerian businesses already using SupportAI</p>
              <Link to="/register">
                <Button variant="secondary" size="lg" className="bg-white text-primary-700 hover:bg-white/90">
                  Get Started Free
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-slate-900 text-slate-400 py-12 px-4">
        <div className="max-w-7xl mx-auto grid sm:grid-cols-4 gap-8">
          <div className="sm:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-lg gradient-bg flex items-center justify-center">
                <Zap className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="font-bold text-white">SupportAI</span>
            </div>
            <p className="text-sm text-slate-500">AI Customer Support for Every Nigerian Business. English, Pidgin, Yoruba, Hausa.</p>
          </div>
          <div>
            <h4 className="text-white font-semibold text-sm mb-3">Product</h4>
            <div className="space-y-2 text-sm">
              <a href="#features" className="block hover:text-white transition-colors">Features</a>
              <a href="#pricing" className="block hover:text-white transition-colors">Pricing</a>
              <Link to="/register" className="block hover:text-white transition-colors">Sign Up</Link>
            </div>
          </div>
          <div>
            <h4 className="text-white font-semibold text-sm mb-3">Support</h4>
            <div className="space-y-2 text-sm">
              <a href="#" className="block hover:text-white transition-colors">Documentation</a>
              <a href="#" className="block hover:text-white transition-colors">Contact</a>
              <a href="#" className="block hover:text-white transition-colors">Privacy Policy</a>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-8 pt-8 border-t border-slate-800 text-center text-xs text-slate-600">
          © {new Date().getFullYear()} SupportAI. Built for Nigerian businesses. 🇳🇬
        </div>
      </footer>
    </div>
  );
}
