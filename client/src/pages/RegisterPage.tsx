import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Zap } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { api } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import toast from 'react-hot-toast';

const schema = z.object({
  firstName: z.string().min(1, 'First name required'),
  lastName: z.string().min(1, 'Last name required'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  businessName: z.string().min(1, 'Business name required'),
  industry: z.string().min(1, 'Industry required'),
  phone: z.string().min(7, 'Valid phone number required'),
});

type FormData = z.infer<typeof schema>;

const INDUSTRIES = [
  { value: '', label: 'Select industry...' },
  { value: 'Food & Restaurant', label: 'Food & Restaurant' },
  { value: 'Retail & E-commerce', label: 'Retail & E-commerce' },
  { value: 'Fashion & Apparel', label: 'Fashion & Apparel' },
  { value: 'Health & Beauty', label: 'Health & Beauty' },
  { value: 'Real Estate', label: 'Real Estate' },
  { value: 'Finance & Fintech', label: 'Finance & Fintech' },
  { value: 'Education', label: 'Education' },
  { value: 'Logistics & Delivery', label: 'Logistics & Delivery' },
  { value: 'Technology', label: 'Technology' },
  { value: 'Hospitality & Events', label: 'Hospitality & Events' },
  { value: 'Other', label: 'Other' },
];

export function RegisterPage() {
  const [showPass, setShowPass] = useState(false);
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (values: FormData) => {
    try {
      const { data } = await api.post('/auth/register', values);
      setAuth(data.data.user, data.data.accessToken, data.data.refreshToken);
      toast.success('Account created! Welcome to SupportAI 🎉');
      navigate('/dashboard');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message ?? 'Registration failed');
    }
  };

  const onGoogleSuccess = async (credentialResponse: { credential?: string }) => {
    try {
      const { data } = await api.post('/auth/google', { credential: credentialResponse.credential });
      setAuth(data.data.user, data.data.accessToken, data.data.refreshToken);
      toast.success('Account created! Welcome to SupportAI 🎉');
      navigate('/dashboard');
    } catch {
      toast.error('Google sign-in failed');
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-900">
      <div className="hidden lg:flex lg:w-5/12 gradient-bg items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          {Array.from({ length: 15 }).map((_, i) => (
            <div
              key={i}
              className="absolute rounded-full bg-white"
              style={{ width: Math.random() * 150 + 50, height: Math.random() * 150 + 50, left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`, opacity: 0.2 }}
            />
          ))}
        </div>
        <div className="relative text-white max-w-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center">
              <Zap className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold font-display">SupportAI</span>
          </div>
          <h2 className="text-3xl font-bold font-display mb-3">Start free, grow fast</h2>
          <p className="text-white/80 mb-8">No credit card required. Deploy your first AI bot in under 5 minutes.</p>
          <div className="space-y-3">
            {['✓ 500 free chats per month', '✓ 4 Nigerian languages', '✓ 1 AI bot included', '✓ Lead capture & CRM'].map((f) => (
              <p key={f} className="text-white/90 text-sm">{f}</p>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-lg py-8"
        >
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="text-xl font-bold font-display text-slate-900 dark:text-white">SupportAI</span>
          </div>

          <div className="card p-8">
            <h2 className="text-2xl font-bold font-display text-slate-900 dark:text-slate-100 mb-1">
              Create your account
            </h2>
            <p className="text-slate-500 mb-8">Free plan, no credit card required</p>

            <div className="mb-6">
              <GoogleLogin
                onSuccess={onGoogleSuccess}
                onError={() => toast.error('Google sign-in failed')}
                width="100%"
                text="signup_with"
                shape="rectangular"
              />
              <div className="flex items-center gap-3 my-4">
                <div className="flex-1 h-px bg-slate-200 dark:bg-slate-600" />
                <span className="text-xs text-slate-400">or sign up with email</span>
                <div className="flex-1 h-px bg-slate-200 dark:bg-slate-600" />
              </div>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Input label="First Name" placeholder="Adaeze" error={errors.firstName?.message} {...register('firstName')} />
                <Input label="Last Name" placeholder="Okonkwo" error={errors.lastName?.message} {...register('lastName')} />
              </div>
              <Input label="Work Email" type="email" placeholder="you@business.com" error={errors.email?.message} {...register('email')} />
              <Input
                label="Password"
                type={showPass ? 'text' : 'password'}
                placeholder="Min. 8 characters"
                error={errors.password?.message}
                rightIcon={
                  <button type="button" onClick={() => setShowPass(!showPass)}>
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                }
                {...register('password')}
              />
              <Input label="Business Name" placeholder="Lagoon Kitchen" error={errors.businessName?.message} {...register('businessName')} />
              <Select label="Industry" options={INDUSTRIES} error={errors.industry?.message} {...register('industry')} />
              <Input label="Phone Number" placeholder="0812-345-6789" error={errors.phone?.message} {...register('phone')} />

              <Button type="submit" fullWidth loading={isSubmitting} size="lg" className="mt-2">
                Create Free Account
              </Button>
            </form>

            <p className="text-center text-sm text-slate-500 mt-6">
              Already have an account?{' '}
              <Link to="/login" className="text-primary-600 hover:text-primary-700 font-medium">
                Sign in
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
