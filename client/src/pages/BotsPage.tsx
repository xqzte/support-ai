import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Plus, Bot, Trash2, Edit2, Copy, Check } from 'lucide-react';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { api } from '@/lib/api';
import { getLanguageLabel } from '@/lib/utils';
import toast from 'react-hot-toast';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL ?? 'http://localhost:5000';

export function BotsPage() {
  const qc = useQueryClient();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['bots'],
    queryFn: () => api.get('/bot/list').then((r) => r.data.data),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/bot/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['bots'] });
      toast.success('Bot deleted');
    },
    onError: () => toast.error('Failed to delete bot'),
  });

  const copyEmbed = (botId: string) => {
    const code = `<script src="${SOCKET_URL}/widget/${botId}.js"></script>`;
    navigator.clipboard.writeText(code);
    setCopiedId(botId);
    toast.success('Embed code copied!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = (id: string, name: string) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    deleteMutation.mutate(id);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-slate-100">My Bots</h1>
          <p className="text-slate-500 text-sm mt-0.5">Manage your AI customer support bots</p>
        </div>
        <Link to="/dashboard/bots/new">
          <Button><Plus className="w-4 h-4" />New Bot</Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : data?.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-20 h-20 rounded-2xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center mb-4">
            <Bot className="w-10 h-10 text-slate-400" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">No bots yet</h3>
          <p className="text-slate-500 mb-6 max-w-sm">Create your first AI customer support bot and deploy it to your website in minutes</p>
          <Link to="/dashboard/bots/new">
            <Button>
              <Plus className="w-4 h-4" />
              Create First Bot
            </Button>
          </Link>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data?.map((bot: { _id: string; name: string; primaryColor: string; isActive: boolean; languages: string[]; tone: string; createdAt: string }) => (
            <motion.div
              key={bot._id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <Card className="hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-white text-lg font-bold"
                      style={{ backgroundColor: bot.primaryColor }}
                    >
                      {bot.name[0]}
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900 dark:text-slate-100">{bot.name}</h3>
                      <Badge variant={bot.isActive ? 'success' : 'default'} className="mt-0.5">
                        {bot.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 mb-4 text-sm text-slate-500">
                  <div className="flex items-center justify-between">
                    <span>Languages</span>
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {bot.languages.map(getLanguageLabel).join(', ')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Tone</span>
                    <span className="font-medium text-slate-700 dark:text-slate-300 capitalize">{bot.tone}</span>
                  </div>
                </div>

                <div className="flex gap-2 pt-3 border-t border-slate-100 dark:border-slate-700">
                  <Link to={`/dashboard/bots/${bot._id}`} className="flex-1">
                    <Button variant="secondary" size="sm" fullWidth>
                      <Edit2 className="w-3 h-3" />
                      Edit
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyEmbed(bot._id)}
                  >
                    {copiedId === bot._id ? <Check className="w-3 h-3 text-primary-600" /> : <Copy className="w-3 h-3" />}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(bot._id, bot.name)}
                    className="text-red-400 hover:text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
