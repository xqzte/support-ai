import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select } from '@/components/ui/Select';
import { Card } from '@/components/ui/Card';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import toast from 'react-hot-toast';

const STEPS = [
  { id: 1, title: 'Identity', description: 'Name & appearance' },
  { id: 2, title: 'Knowledge', description: 'Business information' },
  { id: 3, title: 'Languages', description: 'Supported languages' },
  { id: 4, title: 'Personality', description: 'Tone & style' },
  { id: 5, title: 'Messages', description: 'Greeting & fallback' },
  { id: 6, title: 'Deploy', description: 'Preview & go live' },
];

const COLORS = ['#059669', '#0891b2', '#7c3aed', '#db2777', '#ea580c', '#ca8a04', '#1d4ed8'];

const LANGUAGES = [
  { id: 'english', label: 'English', flag: '🇬🇧', desc: 'Professional Nigerian English' },
  { id: 'pidgin', label: 'Pidgin', flag: '🇳🇬', desc: 'Authentic Naija grammar' },
  { id: 'yoruba', label: 'Yoruba', flag: '🟢', desc: 'Standard Yoruba with tone marks' },
  { id: 'hausa', label: 'Hausa', flag: '🟡', desc: 'Standard Hausa greetings' },
];

interface BotData {
  name: string;
  primaryColor: string;
  kbText: string;
  languages: string[];
  tone: 'formal' | 'friendly' | 'casual';
  greeting: string;
  fallbackMessage: string;
}

const DEFAULTS: BotData = {
  name: '',
  primaryColor: '#059669',
  kbText: '',
  languages: ['english'],
  tone: 'friendly',
  greeting: 'Hello! How can I help you today?',
  fallbackMessage: "I don't have that information. Please contact us directly for more help.",
};

export function BotWizard() {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<BotData>(DEFAULTS);
  const [loading, setLoading] = useState(false);
  const [createdBotId, setCreatedBotId] = useState<string | null>(null);
  const navigate = useNavigate();

  const update = (updates: Partial<BotData>) => setData((d) => ({ ...d, ...updates }));

  const toggleLang = (lang: string) => {
    update({
      languages: data.languages.includes(lang)
        ? data.languages.filter((l) => l !== lang)
        : [...data.languages, lang],
    });
  };

  const handleNext = () => {
    if (step < 6) setStep((s) => s + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep((s) => s - 1);
  };

  const handleDeploy = async () => {
    if (createdBotId) {
      navigate('/dashboard/bots');
      return;
    }

    setLoading(true);
    try {
      const { data: botRes } = await api.post('/bot/create', {
        name: data.name,
        primaryColor: data.primaryColor,
        languages: data.languages,
        tone: data.tone,
        greeting: data.greeting,
        fallbackMessage: data.fallbackMessage,
      });

      const botId = botRes.data._id;

      if (data.kbText.trim()) {
        await api.post(`/kb/${botId}/upload`, {
          text: data.kbText,
          source: 'wizard',
          replace: true,
        });
      }

      setCreatedBotId(botId);
      toast.success('Bot deployed successfully!');
    } catch (err) {
      toast.error('Failed to create bot');
    } finally {
      setLoading(false);
    }
  };

  const canProceed = () => {
    if (step === 1) return data.name.length >= 2;
    if (step === 3) return data.languages.length > 0;
    if (step === 5) return data.greeting.length > 0 && data.fallbackMessage.length > 0;
    return true;
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-slate-100 mb-2">
          Create New Bot
        </h1>
        <p className="text-slate-500">Set up your AI customer support bot in 6 easy steps</p>
      </div>

      <div className="flex items-center gap-1 mb-8 overflow-x-auto pb-2">
        {STEPS.map((s, i) => (
          <div key={s.id} className="flex items-center">
            <button
              onClick={() => s.id < step && setStep(s.id)}
              className={cn(
                'flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all',
                step === s.id
                  ? 'bg-primary-600 text-white'
                  : s.id < step
                  ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 cursor-pointer hover:bg-primary-100'
                  : 'bg-slate-100 dark:bg-slate-700/50 text-slate-400 cursor-not-allowed'
              )}
            >
              <span className={cn(
                'w-5 h-5 rounded-full flex items-center justify-center text-xs',
                step === s.id ? 'bg-white/20' : s.id < step ? 'bg-primary-100 dark:bg-primary-800' : ''
              )}>
                {s.id < step ? <Check className="w-3 h-3" /> : s.id}
              </span>
              <span className="hidden sm:inline whitespace-nowrap">{s.title}</span>
            </button>
            {i < STEPS.length - 1 && (
              <div className={cn('w-6 h-0.5 mx-1', s.id < step ? 'bg-primary-300' : 'bg-slate-200 dark:bg-slate-700')} />
            )}
          </div>
        ))}
      </div>

      <Card>
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Bot Identity</h2>
                  <p className="text-sm text-slate-500 mt-1">Give your bot a name and pick its brand color</p>
                </div>
                <Input
                  label="Bot Name"
                  placeholder="e.g. Lagoon AI, Ada, Support Bot"
                  value={data.name}
                  onChange={(e) => update({ name: e.target.value })}
                />
                <div>
                  <label className="label">Brand Color</label>
                  <div className="flex gap-3 flex-wrap">
                    {COLORS.map((color) => (
                      <button
                        key={color}
                        onClick={() => update({ primaryColor: color })}
                        className={cn(
                          'w-10 h-10 rounded-xl transition-all',
                          data.primaryColor === color ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white scale-110' : 'hover:scale-105'
                        )}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={data.primaryColor}
                        onChange={(e) => update({ primaryColor: e.target.value })}
                        className="w-10 h-10 rounded-xl border border-slate-300 cursor-pointer"
                      />
                    </div>
                  </div>
                  <div className="mt-4 p-4 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm"
                        style={{ backgroundColor: data.primaryColor }}
                      >
                        {data.name?.[0]?.toUpperCase() ?? 'B'}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-slate-100">{data.name || 'Bot Name'}</p>
                        <p className="text-xs text-slate-500">Preview</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Knowledge Base</h2>
                  <p className="text-sm text-slate-500 mt-1">Paste your business info, menu, FAQ, policies — anything the bot should know</p>
                </div>
                <Textarea
                  label="Business Information"
                  placeholder={`Menu:\n- Jollof Rice — ₦2,500\n- Pepper Soup — ₦2,000\n\nDelivery:\nWe deliver to Lagos Island\nDelivery fee: ₦500\n\nHours:\nMon-Sat: 10am-9pm...`}
                  value={data.kbText}
                  onChange={(e) => update({ kbText: e.target.value })}
                  className="min-h-[250px]"
                  hint="The more detail you add, the better your bot will answer customer questions"
                />
                <div className="p-3 bg-primary-50 dark:bg-primary-900/20 rounded-xl text-sm text-primary-700 dark:text-primary-400">
                  💡 Tip: Include your menu/product list with prices, delivery areas, hours, and common FAQs for best results.
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Languages</h2>
                  <p className="text-sm text-slate-500 mt-1">Your bot will auto-detect and respond in the customer's language</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {LANGUAGES.map((lang) => (
                    <button
                      key={lang.id}
                      onClick={() => toggleLang(lang.id)}
                      className={cn(
                        'p-4 rounded-xl border-2 text-left transition-all',
                        data.languages.includes(lang.id)
                          ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                          : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                      )}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xl">{lang.flag}</span>
                        <span className="font-semibold text-slate-900 dark:text-slate-100">{lang.label}</span>
                        {data.languages.includes(lang.id) && (
                          <Check className="w-4 h-4 text-primary-600 ml-auto" />
                        )}
                      </div>
                      <p className="text-xs text-slate-500">{lang.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Personality</h2>
                  <p className="text-sm text-slate-500 mt-1">How should your bot communicate with customers?</p>
                </div>
                <div className="grid grid-cols-1 gap-3">
                  {[
                    { id: 'formal', label: 'Formal', emoji: '👔', desc: 'Professional and business-like. Best for banks, law firms, enterprise.' },
                    { id: 'friendly', label: 'Friendly', emoji: '😊', desc: 'Warm and approachable. Best for restaurants, retail, services.' },
                    { id: 'casual', label: 'Casual', emoji: '😎', desc: 'Relaxed and conversational. Best for youth brands, social media.' },
                  ].map((tone) => (
                    <button
                      key={tone.id}
                      onClick={() => update({ tone: tone.id as BotData['tone'] })}
                      className={cn(
                        'p-4 rounded-xl border-2 text-left flex items-center gap-4 transition-all',
                        data.tone === tone.id
                          ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                          : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                      )}
                    >
                      <span className="text-3xl">{tone.emoji}</span>
                      <div className="flex-1">
                        <p className="font-semibold text-slate-900 dark:text-slate-100">{tone.label}</p>
                        <p className="text-sm text-slate-500">{tone.desc}</p>
                      </div>
                      {data.tone === tone.id && <Check className="w-5 h-5 text-primary-600" />}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Messages</h2>
                  <p className="text-sm text-slate-500 mt-1">Set the first thing your bot says and its fallback response</p>
                </div>
                <Textarea
                  label="Welcome Greeting"
                  placeholder="Hello! Welcome to [Business Name]. How can I help you today?"
                  value={data.greeting}
                  onChange={(e) => update({ greeting: e.target.value })}
                  rows={3}
                  hint="This is the first message customers see when they open the chat"
                />
                <Textarea
                  label="Fallback Message"
                  placeholder="I don't have that information. Please contact us at..."
                  value={data.fallbackMessage}
                  onChange={(e) => update({ fallbackMessage: e.target.value })}
                  rows={3}
                  hint="Used when the bot can't find an answer in the knowledge base"
                />
              </div>
            )}

            {step === 6 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                    {createdBotId ? '🎉 Bot Deployed!' : 'Review & Deploy'}
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    {createdBotId ? 'Your bot is live and ready to serve customers' : 'Everything looks good? Deploy your bot!'}
                  </p>
                </div>

                <div className="space-y-3">
                  {[
                    { label: 'Bot Name', value: data.name },
                    { label: 'Color', value: <span className="inline-flex items-center gap-2"><span className="w-4 h-4 rounded" style={{ backgroundColor: data.primaryColor }} />{data.primaryColor}</span> },
                    { label: 'Languages', value: data.languages.map((l) => l.charAt(0).toUpperCase() + l.slice(1)).join(', ') },
                    { label: 'Tone', value: data.tone.charAt(0).toUpperCase() + data.tone.slice(1) },
                    { label: 'Knowledge Base', value: data.kbText ? `${data.kbText.length} characters` : 'None added' },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-700">
                      <span className="text-sm text-slate-500">{label}</span>
                      <span className="text-sm font-medium text-slate-900 dark:text-slate-100">{value}</span>
                    </div>
                  ))}
                </div>

                {createdBotId && (
                  <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Embed Code</p>
                    <code className="text-xs text-primary-700 dark:text-primary-400 font-mono break-all">
                      {`<script src="${import.meta.env.VITE_SOCKET_URL ?? 'http://localhost:5000'}/widget/${createdBotId}.js"></script>`}
                    </code>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-200 dark:border-slate-700">
          <Button variant="secondary" onClick={handleBack} disabled={step === 1}>
            <ChevronLeft className="w-4 h-4" />
            Back
          </Button>

          {step < 6 ? (
            <Button onClick={handleNext} disabled={!canProceed()}>
              Next
              <ChevronRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button onClick={handleDeploy} loading={loading}>
              {createdBotId ? 'View My Bots' : '🚀 Deploy Bot'}
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
