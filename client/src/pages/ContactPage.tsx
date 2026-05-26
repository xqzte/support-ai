import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, MapPin, Clock, MessageSquare, CheckCircle } from 'lucide-react';
import { PublicPageLayout } from '@/components/layout/PublicPageLayout';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';

const schema = z.object({
  name: z.string().min(1, 'Name required'),
  email: z.string().email('Valid email required'),
  subject: z.string().min(1, 'Please select a subject'),
  message: z.string().min(20, 'Message must be at least 20 characters'),
});

type FormData = z.infer<typeof schema>;

const SUBJECTS = [
  { value: '', label: 'Select a subject...' },
  { value: 'general', label: 'General Inquiry' },
  { value: 'support', label: 'Technical Support' },
  { value: 'billing', label: 'Billing' },
  { value: 'partnership', label: 'Partnership' },
  { value: 'other', label: 'Other' },
];

export function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (_values: FormData) => {
    await new Promise((r) => setTimeout(r, 1500));
    setSubmitted(true);
  };

  return (
    <PublicPageLayout title="Contact Us">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Left: contact info */}
          <div>
            <p className="text-lg text-slate-600 dark:text-slate-400 mb-8">
              Have a question, need help, or want to explore a partnership? We would love to hear from you.
            </p>
            <div className="space-y-6">
              {[
                {
                  icon: <Mail className="w-5 h-5 text-primary-600" />,
                  label: 'Email',
                  value: 'support@supportai.com.ng',
                },
                {
                  icon: <MapPin className="w-5 h-5 text-primary-600" />,
                  label: 'Location',
                  value: 'Abuja, Nigeria',
                },
                {
                  icon: <Clock className="w-5 h-5 text-primary-600" />,
                  label: 'Response Time',
                  value: 'Within 24 hours (business days)',
                },
                {
                  icon: <MessageSquare className="w-5 h-5 text-primary-600" />,
                  label: 'WhatsApp',
                  value: '+234 XXX XXX XXXX (coming soon)',
                },
              ].map(({ icon, label, value }) => (
                <div key={label} className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center shrink-0">
                    {icon}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">{label}</p>
                    <p className="text-slate-600 dark:text-slate-400">{value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: contact form */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-8 shadow-sm">
            {submitted ? (
              <div className="text-center py-10">
                <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-2">
                  Message Sent!
                </h3>
                <p className="text-slate-600 dark:text-slate-400">
                  Thanks for reaching out. We will get back to you within 24 hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-4">
                  Send us a message
                </h2>
                <Input label="Your Name" placeholder="Adaeze Okonkwo" error={errors.name?.message} {...register('name')} />
                <Input label="Email Address" type="email" placeholder="you@business.com" error={errors.email?.message} {...register('email')} />
                <Select label="Subject" options={SUBJECTS} error={errors.subject?.message} {...register('subject')} />
                <Textarea
                  label="Message"
                  placeholder="Tell us how we can help..."
                  rows={5}
                  error={errors.message?.message}
                  {...register('message')}
                />
                <Button type="submit" fullWidth loading={isSubmitting} size="lg">
                  Send Message
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </PublicPageLayout>
  );
}
