import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Zap } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { api } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import toast from 'react-hot-toast';

const schema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password required'),
});

type FormData = z.infer<typeof schema>;

export function LoginPage() {
  const [showPass, setShowPass] = useState(false);
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string })?.from ?? '/dashboard';

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (values: FormData) => {
    try {
      const { data } = await api.post('/auth/login', values);
      setAuth(data.data.user, data.data.accessToken, data.data.refreshToken);
      toast.success(`Welcome back, ${data.data.user.firstName}!`);
      navigate(from);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message ?? 'Login failed');
    }
  };

  const onGoogleSuccess = async (credentialResponse: { credential?: string }) => {
    try {
      const { data } = await api.post('/auth/google', { credential: credentialResponse.credential });
      setAuth(data.data.user, data.data.accessToken, data.data.refreshToken);
      toast.success(`Welcome, ${data.data.user.firstName}!`);
      navigate(from);
    } catch {
      toast.error('Google sign-in failed');
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-900">
      <div className="hidden lg:flex lg:w-1/2 gradient-bg items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          {Array.from({ length: 20 }).map((_, i) => (
            <div
              key={i}
              className="absolute rounded-full bg-white"
              style={{
                width: Math.random() * 200 + 50,
                height: Math.random() * 200 + 50,
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                opacity: Math.random() * 0.3,
              }}
            />
          ))}
        </div>
        <div className="relative text-white max-w-md">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
              <Zap className="w-6 h-6" />
            </div>
            <span className="text-2xl font-bold font-display">SupportAI</span>
          </div>
          <h1 className="text-4xl font-bold font-display mb-4 leading-tight">
            AI Customer Support for Every Nigerian Business
          </h1>
          <p className="text-white/80 text-lg">
            Deploy a multilingual AI bot in minutes. English, Pidgin, Yoruba, Hausa — your customers, your language.
          </p>
          <div className="mt-10 space-y-4">
            {[
              { stat: '500+', label: 'Nigerian businesses' },
              { stat: '4 languages', label: 'Including Pidgin' },
              { stat: '< 5 mins', label: 'To deploy' },
            ].map(({ stat, label }) => (
              <div key={stat} className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-white/60" />
                <span className="text-white font-semibold">{stat}</span>
                <span className="text-white/70">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="text-xl font-bold font-display text-slate-900 dark:text-white">SupportAI</span>
          </div>

          <div className="card p-8">
            <h2 className="text-2xl font-bold font-display text-slate-900 dark:text-slate-100 mb-1">
              Welcome back
            </h2>
            <p className="text-slate-500 mb-8">Sign in to your dashboard</p>

            <div className="mb-6">
              <GoogleLogin
                onSuccess={onGoogleSuccess}
                onError={() => toast.error('Google sign-in failed')}
                width="100%"
                text="signin_with"
                shape="rectangular"
              />
              <div className="flex items-center gap-3 my-4">
                <div className="flex-1 h-px bg-slate-200 dark:bg-slate-600" />
                <span className="text-xs text-slate-400">or</span>
                <div className="flex-1 h-px bg-slate-200 dark:bg-slate-600" />
              </div>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input
                label="Email"
                type="email"
                placeholder="you@business.com"
                error={errors.email?.message}
                {...register('email')}
              />
              <Input
                label="Password"
                type={showPass ? 'text' : 'password'}
                placeholder="Your password"
                error={errors.password?.message}
                rightIcon={
                  <button type="button" onClick={() => setShowPass(!showPass)} className="hover:text-slate-600">
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                }
                {...register('password')}
              />

              <div className="text-right">
                <Link to="/forgot-password" className="text-sm text-primary-600 hover:text-primary-700">
                  Forgot password?
                </Link>
              </div>

              <Button type="submit" fullWidth loading={isSubmitting} size="lg">
                Sign In
              </Button>
            </form>

            <p className="text-center text-sm text-slate-500 mt-6">
              Don't have an account?{' '}
              <Link to="/register" className="text-primary-600 hover:text-primary-700 font-medium">
                Sign up free
              </Link>
            </p>

            <div className="mt-4 p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl text-xs text-slate-500 text-center">
              Demo: demo@lagoonkitchen.com / Demo1234!
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
