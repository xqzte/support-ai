import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import { Copy, Check, ExternalLink } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';
import { api } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import toast from 'react-hot-toast';

const schema = z.object({
  name: z.string().min(1),
  industry: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(7),
  website: z.string().url().optional().or(z.literal('')),
  address: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

const PLAN_FEATURES = {
  free: ['1 bot', '500 chats/month', '4 languages', 'Lead capture', 'Basic analytics', 'SupportAI branding'],
  pro: ['5 bots', '5,000 chats/month', '4 languages', 'Lead capture + CRM', 'Full analytics', 'Remove branding', 'Priority support'],
  enterprise: ['Unlimited bots', 'Unlimited chats', 'White-label widget', 'Custom analytics', 'API access', 'Dedicated support', 'SLA guarantee'],
};

export function SettingsPage() {
  const { user } = useAuthStore();
  const qc = useQueryClient();
  const [copied, setCopied] = useState<string | null>(null);

  const { data: business } = useQuery({
    queryKey: ['business'],
    queryFn: () => api.get('/business/profile').then((r) => r.data.data),
  });

  const { data: bots } = useQuery({
    queryKey: ['bots'],
    queryFn: () => api.get('/bot/list').then((r) => r.data.data),
  });

  const { register, handleSubmit, formState: { errors, isSubmitting, isDirty }, reset } = useForm<FormData>({
    resolver: zodResolver(schema),
    values: business ?? {},
  });

  const updateMutation = useMutation({
    mutationFn: (data: FormData) => api.put('/business/profile', data),
    onSuccess: (res) => {
      qc.setQueryData(['business'], res.data.data);
      reset(res.data.data);
      toast.success('Profile updated');
    },
    onError: () => toast.error('Update failed'),
  });

  const copyEmbed = (botId: string) => {
    const code = `<script src="${import.meta.env.VITE_SOCKET_URL ?? 'http://localhost:5000'}/widget/${botId}.js"></script>`;
    navigator.clipboard.writeText(code);
    setCopied(botId);
    toast.success('Copied!');
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-slate-100">Settings</h1>
        <p className="text-slate-500 text-sm mt-0.5">Manage your business profile and account</p>
      </div>

      <Card>
        <h2 className="font-semibold text-slate-900 dark:text-slate-100 mb-5">Business Profile</h2>
        <form onSubmit={handleSubmit((data) => updateMutation.mutate(data))} className="space-y-4">
          <Input label="Business Name" error={errors.name?.message} {...register('name')} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Email" type="email" error={errors.email?.message} {...register('email')} />
            <Input label="Phone" error={errors.phone?.message} {...register('phone')} />
          </div>
          <Select
            label="Industry"
            options={[
              { value: 'Food & Restaurant', label: 'Food & Restaurant' },
              { value: 'Retail & E-commerce', label: 'Retail & E-commerce' },
              { value: 'Fashion & Apparel', label: 'Fashion & Apparel' },
              { value: 'Health & Beauty', label: 'Health & Beauty' },
              { value: 'Real Estate', label: 'Real Estate' },
              { value: 'Finance & Fintech', label: 'Finance & Fintech' },
              { value: 'Education', label: 'Education' },
              { value: 'Technology', label: 'Technology' },
              { value: 'Other', label: 'Other' },
            ]}
            error={errors.industry?.message}
            {...register('industry')}
          />
          <Input label="Website" placeholder="https://yoursite.com" error={errors.website?.message} {...register('website')} />
          <Input label="Address" placeholder="14 Admiralty Way, Lagos" error={errors.address?.message} {...register('address')} />
          <Button type="submit" loading={isSubmitting} disabled={!isDirty}>
            Save Changes
          </Button>
        </form>
      </Card>

      <Card>
        <h2 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">Embed Codes</h2>
        <p className="text-sm text-slate-500 mb-4">Add these script tags to your website to deploy a bot</p>
        {bots?.length === 0 ? (
          <p className="text-sm text-slate-400">No bots created yet</p>
        ) : (
          <div className="space-y-3">
            {bots?.map((bot: { _id: string; name: string; primaryColor: string }) => (
              <div key={bot._id} className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded" style={{ backgroundColor: bot.primaryColor }} />
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{bot.name}</span>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => copyEmbed(bot._id)}>
                    {copied === bot._id ? <Check className="w-4 h-4 text-primary-600" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>
                <code className="text-xs text-slate-500 dark:text-slate-400 font-mono break-all">
                  {`<script src="${import.meta.env.VITE_SOCKET_URL ?? 'http://localhost:5000'}/widget/${bot._id}.js"></script>`}
                </code>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-slate-900 dark:text-slate-100">Current Plan</h2>
          <Badge variant={business?.plan === 'free' ? 'default' : business?.plan === 'pro' ? 'success' : 'warning'} className="capitalize">
            {business?.plan ?? 'free'}
          </Badge>
        </div>
        <div className="space-y-2 mb-5">
          {(PLAN_FEATURES[business?.plan as keyof typeof PLAN_FEATURES ?? 'free'] ?? PLAN_FEATURES.free).map((f) => (
            <div key={f} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
              <span className="text-primary-600">✓</span>
              {f}
            </div>
          ))}
        </div>
        {business?.plan === 'free' && (
          <Link to="/dashboard/billing">
            <Button variant="primary" fullWidth>
              Upgrade to Pro — ₦5,000/month
            </Button>
          </Link>
        )}
      </Card>
    </div>
  );
}
