import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import { BarChart3, TrendingUp, MessageSquare, Users } from 'lucide-react';
import { StatCard } from '@/components/ui/Card';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { api } from '@/lib/api';
import { getLanguageLabel } from '@/lib/utils';

const PERIODS = [
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
  { value: '90d', label: '90 days' },
];

const LANG_COLORS: Record<string, string> = {
  english: '#059669',
  pidgin: '#0891b2',
  yoruba: '#7c3aed',
  hausa: '#d97706',
};

export function AnalyticsPage() {
  const [period, setPeriod] = useState('7d');

  const { data: overview, isLoading: overviewLoading } = useQuery({
    queryKey: ['analytics-overview'],
    queryFn: () => api.get('/analytics/overview').then((r) => r.data.data),
  });

  const { data: messages, isLoading: messagesLoading } = useQuery({
    queryKey: ['analytics-messages', period],
    queryFn: () => api.get(`/analytics/messages?period=${period}`).then((r) => r.data.data),
  });

  const { data: languages, isLoading: langLoading } = useQuery({
    queryKey: ['analytics-languages'],
    queryFn: () => api.get('/analytics/languages').then((r) => r.data.data),
  });

  const { data: unanswered } = useQuery({
    queryKey: ['analytics-unanswered'],
    queryFn: () => api.get('/analytics/unanswered').then((r) => r.data.data),
  });

  const langData = (languages ?? []).map((l: { _id: string; count: number }) => ({
    name: getLanguageLabel(l._id ?? 'english'),
    value: l.count,
    color: LANG_COLORS[l._id] ?? '#94a3b8',
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-slate-100">Analytics</h1>
        <p className="text-slate-500 text-sm mt-0.5">Understand how your AI bot is performing</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {overviewLoading
          ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
          : [
              { title: 'Total Conversations', value: overview?.totalConversations ?? 0, icon: <MessageSquare className="w-5 h-5" /> },
              { title: 'Total Leads', value: overview?.totalLeads ?? 0, icon: <Users className="w-5 h-5" /> },
              { title: 'Resolution Rate', value: `${overview?.resolvedRate ?? 0}%`, icon: <TrendingUp className="w-5 h-5" /> },
              { title: 'Today Active', value: overview?.activeToday ?? 0, icon: <BarChart3 className="w-5 h-5" /> },
            ].map((s) => <StatCard key={s.title} {...s} />)}
      </div>

      <div className="card p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-semibold text-slate-900 dark:text-slate-100">Conversation Volume</h2>
          <div className="flex gap-1 bg-slate-100 dark:bg-slate-700 rounded-xl p-1">
            {PERIODS.map((p) => (
              <button
                key={p.value}
                onClick={() => setPeriod(p.value)}
                className={`px-3 py-1.5 text-sm rounded-lg font-medium transition-all ${
                  period === p.value
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {messagesLoading ? (
          <div className="h-64 animate-pulse bg-slate-100 dark:bg-slate-700 rounded-xl" />
        ) : messages?.length === 0 ? (
          <div className="h-64 flex items-center justify-center text-slate-400">
            No data for this period
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={messages} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
              <defs>
                <linearGradient id="convGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#059669" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="_id" tick={{ fontSize: 12 }} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
              />
              <Area
                type="monotone"
                dataKey="count"
                stroke="#059669"
                strokeWidth={2}
                fill="url(#convGradient)"
                name="Conversations"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="font-semibold text-slate-900 dark:text-slate-100 mb-4">Language Distribution</h2>
          {langLoading ? (
            <div className="h-48 animate-pulse bg-slate-100 dark:bg-slate-700 rounded-xl" />
          ) : langData.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-slate-400 text-sm">No data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={langData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {langData.map((entry: { name: string; color: string }, i: number) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => [`${val} convs`]} />
                <Legend
                  formatter={(value) => <span className="text-sm">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card p-6">
          <h2 className="font-semibold text-slate-900 dark:text-slate-100 mb-4">Unanswered Questions</h2>
          {!unanswered || unanswered.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-center">
              <div className="text-4xl mb-2">🎉</div>
              <p className="text-slate-500 text-sm">No unanswered questions!</p>
              <p className="text-xs text-slate-400 mt-1">All conversations have been handled</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-48 overflow-y-auto">
              {unanswered.map((q: { sessionId: string; lastMessage: string; language?: string; createdAt: string }, i: number) => (
                <div key={i} className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                  <p className="text-sm text-slate-700 dark:text-slate-300 font-medium">{q.lastMessage}</p>
                  <p className="text-xs text-slate-400 mt-1">Session #{q.sessionId.slice(-6)}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
