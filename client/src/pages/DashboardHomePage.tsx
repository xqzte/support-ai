import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { MessageSquare, Users, TrendingUp, Plus, ArrowRight, Zap, Bot } from 'lucide-react';
import { motion } from 'framer-motion';
import { StatCard } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { Badge } from '@/components/ui/Badge';
import { api } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import { formatRelativeTime, getLanguageLabel } from '@/lib/utils';

interface BotRow { _id: string; name: string; primaryColor: string; isActive: boolean; languages: string[] }

function BotHealthRow({ bot }: { bot: BotRow }) {
  const { data: health } = useQuery({
    queryKey: ['bot-health', bot._id],
    queryFn: () => api.get(`/bot/${bot._id}/health`).then((r) => r.data.data),
    staleTime: 60000,
  });

  const dotColor = !health
    ? 'bg-slate-300'
    : health.status === 'online'
    ? 'bg-emerald-500'
    : health.status === 'degraded'
    ? 'bg-amber-500'
    : 'bg-red-500';

  return (
    <Link
      to={`/dashboard/bots/${bot._id}`}
      className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
    >
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-bold shrink-0 relative"
        style={{ backgroundColor: bot.primaryColor }}
      >
        {bot.name[0]}
        <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white dark:border-slate-800 ${dotColor}`} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-slate-900 dark:text-slate-100 truncate">{bot.name}</p>
        <p className="text-xs text-slate-500">{bot.languages.map(getLanguageLabel).join(', ')}</p>
      </div>
      <Badge variant={bot.isActive ? 'success' : 'default'}>
        {bot.isActive ? 'Active' : 'Inactive'}
      </Badge>
    </Link>
  );
}

export function DashboardHomePage() {
  const { user } = useAuthStore();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const { data: overview, isLoading: overviewLoading } = useQuery({
    queryKey: ['analytics-overview'],
    queryFn: () => api.get('/analytics/overview').then((r) => r.data.data),
  });

  const { data: botsData, isLoading: botsLoading } = useQuery({
    queryKey: ['bots'],
    queryFn: () => api.get('/bot/list').then((r) => r.data.data),
  });

  const { data: convsData, isLoading: convsLoading } = useQuery({
    queryKey: ['conversations-recent'],
    queryFn: () => api.get('/conversations?page=1&limit=5').then((r) => r.data.data),
  });

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };
  const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8">
      <motion.div variants={item} className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-slate-100">
            {greeting}, {user?.firstName}! 👋
          </h1>
          <p className="text-slate-500 mt-1">Here's how your AI support is performing</p>
        </div>
        <Link to="/dashboard/bots/new">
          <Button size="sm">
            <Plus className="w-4 h-4" />
            New Bot
          </Button>
        </Link>
      </motion.div>

      <motion.div variants={item} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {overviewLoading
          ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
          : [
              { title: 'Total Conversations', value: overview?.totalConversations ?? 0, icon: <MessageSquare className="w-5 h-5" />, subtitle: `${overview?.activeToday ?? 0} today` },
              { title: 'Total Leads', value: overview?.totalLeads ?? 0, icon: <Users className="w-5 h-5" />, subtitle: `${overview?.leadsToday ?? 0} today` },
              { title: 'Resolution Rate', value: `${overview?.resolvedRate ?? 0}%`, icon: <TrendingUp className="w-5 h-5" />, subtitle: 'of conversations' },
              { title: 'Avg Response Time', value: `${overview?.avgResponseTime ?? 0}s`, icon: <Zap className="w-5 h-5" />, subtitle: 'Lightning fast' },
            ].map((stat) => (
              <StatCard key={stat.title} {...stat} />
            ))}
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-6">
        <motion.div variants={item} className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900 dark:text-slate-100">My Bots</h2>
            <Link to="/dashboard/bots">
              <button className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1">
                View all <ArrowRight className="w-3 h-3" />
              </button>
            </Link>
          </div>

          {botsLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : botsData?.length === 0 ? (
            <div className="text-center py-8">
              <Bot className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">No bots yet</p>
              <Link to="/dashboard/bots/new">
                <Button size="sm" className="mt-3">Create your first bot</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {botsData?.slice(0, 4).map((bot: { _id: string; name: string; primaryColor: string; isActive: boolean; languages: string[] }) => (
                <BotHealthRow key={bot._id} bot={bot} />
              ))}
            </div>
          )}
        </motion.div>

        <motion.div variants={item} className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900 dark:text-slate-100">Recent Conversations</h2>
            <Link to="/dashboard/conversations">
              <button className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1">
                View all <ArrowRight className="w-3 h-3" />
              </button>
            </Link>
          </div>

          {convsLoading ? (
            <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}</div>
          ) : convsData?.length === 0 ? (
            <div className="text-center py-8">
              <MessageSquare className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">No conversations yet</p>
            </div>
          ) : (
            <div className="space-y-1">
              {convsData?.map((conv: { _id: string; sessionId: string; language?: string; messages: Array<{ content: string; role: string }>; createdAt: string; leadCaptured: boolean }) => {
                const lastMsg = conv.messages[conv.messages.length - 1];
                return (
                  <Link
                    key={conv._id}
                    to={`/dashboard/conversations/${conv._id}`}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                  >
                    <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-sm shrink-0">
                      {conv.language === 'pidgin' ? '🇳🇬' : conv.language === 'yoruba' ? '🟢' : conv.language === 'hausa' ? '🟡' : '🇬🇧'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        Session #{conv.sessionId.slice(-6)}
                      </p>
                      <p className="text-xs text-slate-500 truncate">{lastMsg?.content?.slice(0, 60)}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs text-slate-400">{formatRelativeTime(conv.createdAt)}</p>
                      {conv.leadCaptured && <Badge variant="success" className="mt-0.5">Lead</Badge>}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}
