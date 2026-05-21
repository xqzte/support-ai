import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Crown, Zap, Building2, X, CreditCard, Bot, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import toast from 'react-hot-toast';

type Plan = 'free' | 'pro' | 'enterprise';

interface BillingInfo {
  plan: Plan;
  businessName: string;
  usage: {
    bots: { used: number; limit: number | null };
    chats: { used: number; limit: number | null };
  };
}

const PLANS = [
  {
    id: 'free' as Plan,
    name: 'Free',
    price: '₦0',
    period: '',
    icon: Zap,
    features: ['1 AI bot', '500 chats/month', '4 Nigerian languages', 'Lead capture', 'Basic analytics', 'SupportAI branding'],
    popular: false,
    color: 'slate',
  },
  {
    id: 'pro' as Plan,
    name: 'Pro',
    price: '₦5,000',
    period: '/month',
    icon: Crown,
    features: ['5 AI bots', '5,000 chats/month', '4 Nigerian languages', 'Lead capture + CRM', 'Full analytics', 'Remove branding', 'CSV export', 'Priority support'],
    popular: true,
    color: 'primary',
  },
  {
    id: 'enterprise' as Plan,
    name: 'Enterprise',
    price: '₦15,000',
    period: '/month',
    icon: Building2,
    features: ['Unlimited bots', 'Unlimited chats', 'White-label widget', 'Custom analytics', 'API access', 'Dedicated support', 'SLA guarantee'],
    popular: false,
    color: 'purple',
  },
];

const CONFETTI_COLORS = ['#059669', '#D97706', '#0891b2', '#7c3aed', '#db2777'];

function SuccessAnimation() {
  return (
    <div className="relative flex flex-col items-center justify-center py-8 gap-4">
      <div className="relative flex items-center justify-center h-24">
        {Array.from({ length: 12 }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{
              x: Math.cos((i * 30 * Math.PI) / 180) * 60,
              y: Math.sin((i * 30 * Math.PI) / 180) * 60,
              opacity: 0,
              scale: 0,
            }}
            transition={{ duration: 0.9, delay: 0.1 + i * 0.04, ease: 'easeOut' }}
            className="absolute w-3 h-3 rounded-full"
            style={{ backgroundColor: CONFETTI_COLORS[i % CONFETTI_COLORS.length] }}
          />
        ))}
        <motion.div
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 250, damping: 12, delay: 0.15 }}
          className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center"
        >
          <Check className="w-10 h-10 text-green-600" strokeWidth={3} />
        </motion.div>
      </div>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="text-center"
      >
        <p className="text-xl font-bold text-slate-900 dark:text-slate-100">Plan upgraded! 🎉</p>
        <p className="text-slate-500 text-sm mt-1">Your new features are now active.</p>
      </motion.div>
    </div>
  );
}

interface PaymentModalProps {
  plan: 'pro' | 'enterprise';
  onClose: () => void;
  onSuccess: () => void;
}

function PaymentModal({ plan, onClose, onSuccess }: PaymentModalProps) {
  const [step, setStep] = useState<'form' | 'processing' | 'success'>('form');
  const planInfo = PLANS.find((p) => p.id === plan)!;
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: () => api.post('/billing/upgrade', { plan }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['billing-info'] });
    },
  });

  const handlePay = async () => {
    setStep('processing');
    await new Promise((r) => setTimeout(r, 2000));
    try {
      await mutation.mutateAsync();
      setStep('success');
      setTimeout(() => {
        onSuccess();
        toast.success(`Upgraded to ${planInfo.name}!`);
      }, 2200);
    } catch {
      setStep('form');
      toast.error('Upgrade failed. Please try again.');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && step === 'form' && onClose()}
    >
      <motion.div
        initial={{ scale: 0.92, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.92, opacity: 0 }}
        className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
      >
        {step === 'success' ? (
          <SuccessAnimation />
        ) : (
          <>
            <div className="flex items-center justify-between p-5 border-b border-slate-200 dark:border-slate-700">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-slate-100">
                  Upgrade to {planInfo.name}
                </h3>
                <p className="text-sm text-slate-500">{planInfo.price}{planInfo.period}</p>
              </div>
              {step === 'form' && (
                <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700">
                  <X className="w-4 h-4 text-slate-500" />
                </button>
              )}
            </div>

            <div className="p-5 space-y-4">
              <div className="flex items-start gap-3 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-200 dark:border-amber-700/50">
                <span className="text-lg shrink-0">🧪</span>
                <div>
                  <p className="text-sm font-semibold text-amber-800 dark:text-amber-400">TEST MODE — No real charges</p>
                  <p className="text-xs text-amber-700 dark:text-amber-500 mt-0.5">Use the pre-filled test card details below. No money will be debited.</p>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="label text-xs">Card Number</label>
                  <div className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-600 rounded-xl text-sm flex items-center gap-2 bg-slate-50 dark:bg-slate-700/50 cursor-not-allowed opacity-75">
                    <CreditCard className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="font-mono text-sm text-slate-600 dark:text-slate-400">4242 4242 4242 4242</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label text-xs">Expiry Date</label>
                    <div className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-600 rounded-xl text-sm bg-slate-50 dark:bg-slate-700/50 cursor-not-allowed opacity-75">
                      <span className="font-mono text-sm text-slate-600 dark:text-slate-400">12 / 28</span>
                    </div>
                  </div>
                  <div>
                    <label className="label text-xs">CVV</label>
                    <div className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-600 rounded-xl text-sm bg-slate-50 dark:bg-slate-700/50 cursor-not-allowed opacity-75">
                      <span className="font-mono text-sm text-slate-600 dark:text-slate-400">123</span>
                    </div>
                  </div>
                </div>
                <div>
                  <label className="label text-xs">Cardholder Name</label>
                  <div className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-600 rounded-xl text-sm bg-slate-50 dark:bg-slate-700/50 cursor-not-allowed opacity-75">
                    <span className="text-sm text-slate-600 dark:text-slate-400">Test User</span>
                  </div>
                </div>
              </div>

              <Button
                fullWidth
                size="lg"
                onClick={handlePay}
                loading={step === 'processing'}
              >
                {step === 'processing' ? 'Processing...' : `Pay ${planInfo.price}`}
              </Button>
            </div>
          </>
        )}
      </motion.div>
    </motion.div>
  );
}

function UsageBar({ used, limit, label, icon }: { used: number; limit: number | null; label: string; icon: React.ReactNode }) {
  const pct = limit ? Math.min((used / limit) * 100, 100) : 0;
  const isNearLimit = limit ? pct > 80 : false;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
          {icon}
          <span>{label}</span>
        </div>
        <span className={cn('font-medium', isNearLimit ? 'text-amber-600' : 'text-slate-900 dark:text-slate-100')}>
          {used} / {limit ?? '∞'}
        </span>
      </div>
      {limit && (
        <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className={cn('h-full rounded-full', isNearLimit ? 'bg-amber-500' : 'bg-primary-500')}
          />
        </div>
      )}
    </div>
  );
}

export function BillingPage() {
  const [selectedPlan, setSelectedPlan] = useState<'pro' | 'enterprise' | null>(null);
  const queryClient = useQueryClient();

  const { data: billing, isLoading } = useQuery<BillingInfo>({
    queryKey: ['billing-info'],
    queryFn: () => api.get('/billing/info').then((r) => r.data.data),
  });

  const downgradeMutation = useMutation({
    mutationFn: () => api.post('/billing/downgrade'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['billing-info'] });
      toast.success('Downgraded to Free plan');
    },
    onError: () => toast.error('Downgrade failed'),
  });

  const currentPlan = billing?.plan ?? 'free';

  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-slate-100">Billing & Plan</h1>
        <p className="text-slate-500 text-sm mt-0.5">Manage your subscription and usage</p>
      </div>

      {/* Current plan + usage */}
      <div className="card p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 mb-1">Current Plan</p>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 capitalize">{currentPlan}</h2>
              <Badge variant={currentPlan === 'free' ? 'default' : 'success'}>
                {currentPlan === 'free' ? 'Free' : currentPlan === 'pro' ? '⚡ Pro' : '🏢 Enterprise'}
              </Badge>
            </div>
          </div>
          {currentPlan !== 'free' && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => downgradeMutation.mutate()}
              loading={downgradeMutation.isPending}
            >
              Downgrade to Free
            </Button>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => <div key={i} className="h-10 animate-pulse bg-slate-100 dark:bg-slate-700 rounded-xl" />)}
          </div>
        ) : (
          <div className="space-y-4 pt-2">
            <UsageBar
              used={billing?.usage.bots.used ?? 0}
              limit={billing?.usage.bots.limit ?? null}
              label="Bots"
              icon={<Bot className="w-4 h-4" />}
            />
            <UsageBar
              used={billing?.usage.chats.used ?? 0}
              limit={billing?.usage.chats.limit ?? null}
              label="Chats this month"
              icon={<MessageSquare className="w-4 h-4" />}
            />
          </div>
        )}
      </div>

      {/* Pricing cards */}
      <div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-4">Available Plans</h2>
        <div className="grid md:grid-cols-3 gap-5">
          {PLANS.map((plan) => {
            const isCurrent = plan.id === currentPlan;
            const PlanIcon = plan.icon;

            return (
              <motion.div
                key={plan.id}
                whileHover={!isCurrent ? { y: -3 } : {}}
                className={cn(
                  'rounded-2xl p-6 border relative transition-all',
                  plan.popular
                    ? 'border-primary-400 dark:border-primary-600 bg-primary-50 dark:bg-primary-900/10 shadow-lg shadow-primary-100 dark:shadow-primary-900/20'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800',
                  isCurrent && 'ring-2 ring-primary-500'
                )}
              >
                {plan.popular && !isCurrent && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary-600 text-white text-xs font-bold px-3 py-1 rounded-full whitespace-nowrap">
                    MOST POPULAR
                  </div>
                )}
                {isCurrent && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-green-600 text-white text-xs font-bold px-3 py-1 rounded-full whitespace-nowrap">
                    CURRENT PLAN
                  </div>
                )}

                <div className="flex items-center gap-2 mb-3">
                  <div className={cn(
                    'w-9 h-9 rounded-xl flex items-center justify-center',
                    plan.popular ? 'bg-primary-100 dark:bg-primary-900/30' : 'bg-slate-100 dark:bg-slate-700'
                  )}>
                    <PlanIcon className={cn('w-5 h-5', plan.popular ? 'text-primary-600 dark:text-primary-400' : 'text-slate-600 dark:text-slate-400')} />
                  </div>
                  <h3 className="font-bold text-slate-900 dark:text-slate-100">{plan.name}</h3>
                </div>

                <div className="mb-4">
                  <span className="text-3xl font-bold text-slate-900 dark:text-slate-100">{plan.price}</span>
                  <span className="text-sm text-slate-500">{plan.period}</span>
                </div>

                <ul className="space-y-2 mb-5">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                      <Check className="w-3.5 h-3.5 text-primary-600 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>

                {isCurrent ? (
                  <Button fullWidth variant="secondary" disabled>Active</Button>
                ) : plan.id === 'free' ? (
                  <Button
                    fullWidth
                    variant="secondary"
                    onClick={() => downgradeMutation.mutate()}
                    loading={downgradeMutation.isPending}
                    disabled={currentPlan === 'free'}
                  >
                    Downgrade to Free
                  </Button>
                ) : (
                  <Button
                    fullWidth
                    variant={plan.popular ? 'primary' : 'secondary'}
                    onClick={() => setSelectedPlan(plan.id as 'pro' | 'enterprise')}
                  >
                    Upgrade to {plan.name}
                  </Button>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      <AnimatePresence>
        {selectedPlan && (
          <PaymentModal
            plan={selectedPlan}
            onClose={() => setSelectedPlan(null)}
            onSuccess={() => setSelectedPlan(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
