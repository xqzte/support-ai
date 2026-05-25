import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Copy, Check, Save, Trash2, BookOpen } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Toggle } from '@/components/ui/Toggle';
import { Badge } from '@/components/ui/Badge';
import { api } from '@/lib/api';
import { getLanguageLabel } from '@/lib/utils';
import toast from 'react-hot-toast';

const schema = z.object({
  name: z.string().min(1),
  primaryColor: z.string(),
  tone: z.enum(['formal', 'friendly', 'casual']),
  greeting: z.string().min(1),
  fallbackMessage: z.string().min(1),
});

type FormData = z.infer<typeof schema>;

const LANGS = ['english', 'pidgin', 'yoruba', 'hausa'];

export function BotDetailPage() {
  const { botId } = useParams<{ botId: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [copied, setCopied] = useState(false);
  const [kbText, setKbText] = useState('');
  const [kbLoading, setKbLoading] = useState(false);
  const [selectedLangs, setSelectedLangs] = useState<string[]>([]);

  const { data: bot, isLoading } = useQuery({
    queryKey: ['bot', botId],
    queryFn: () => api.get(`/bot/${botId}`).then((r) => r.data.data),
  });

  useEffect(() => {
    if (bot?.languages) setSelectedLangs(bot.languages);
  }, [bot]);

  const { data: kb } = useQuery({
    queryKey: ['kb', botId],
    queryFn: () => api.get(`/kb/${botId}`).then((r) => r.data.data),
  });

  const { register, handleSubmit, formState: { errors, isSubmitting, isDirty }, reset } = useForm<FormData>({
    resolver: zodResolver(schema),
    values: bot,
  });

  const updateMutation = useMutation({
    mutationFn: (data: FormData & { languages: string[] }) => api.put(`/bot/${botId}`, data),
    onSuccess: (res) => {
      qc.setQueryData(['bot', botId], res.data.data);
      qc.invalidateQueries({ queryKey: ['bots'] });
      reset(res.data.data);
      toast.success('Bot updated');
    },
    onError: () => toast.error('Update failed'),
  });

  const deleteMutation = useMutation({
    mutationFn: () => api.delete(`/bot/${botId}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['bots'] });
      toast.success('Bot deleted');
      navigate('/dashboard/bots');
    },
  });

  const onSubmit = (data: FormData) => {
    updateMutation.mutate({ ...data, languages: selectedLangs });
  };

  const handleDelete = () => {
    if (!confirm(`Delete "${bot?.name}"? This cannot be undone.`)) return;
    deleteMutation.mutate();
  };

  const handleKbUpdate = async () => {
    if (!kbText.trim()) return;
    setKbLoading(true);
    try {
      await api.post(`/kb/${botId}/upload`, { text: kbText, replace: true });
      setKbText('');
      qc.invalidateQueries({ queryKey: ['kb', botId] });
      toast.success('Knowledge base updated!');
    } catch {
      toast.error('Failed to update KB');
    } finally {
      setKbLoading(false);
    }
  };

  const toggleLang = (lang: string) => {
    setSelectedLangs((prev) =>
      prev.includes(lang) ? (prev.length > 1 ? prev.filter((l) => l !== lang) : prev) : [...prev, lang]
    );
  };

  const serverUrl = (import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api').replace('/api', '');
  const embedCode = `<script src="${serverUrl}/widget.js" data-bot-id="${botId}"></script>`;

  const copyEmbed = () => {
    navigator.clipboard.writeText(embedCode);
    setCopied(true);
    toast.success('Embed code copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  if (isLoading) return <div className="text-center py-20 text-slate-500">Loading...</div>;
  if (!bot) return <div className="text-center py-20 text-slate-500">Bot not found</div>;

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/dashboard/bots">
          <Button variant="ghost" size="sm"><ArrowLeft className="w-4 h-4" />Back</Button>
        </Link>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm" style={{ backgroundColor: bot.primaryColor }}>
            {bot.name[0]}
          </div>
          <h1 className="text-xl font-bold font-display text-slate-900 dark:text-slate-100">{bot.name}</h1>
          <Badge variant={bot.isActive ? 'success' : 'default'}>{bot.isActive ? 'Active' : 'Inactive'}</Badge>
        </div>
      </div>

      <Card>
        <h2 className="font-semibold text-slate-900 dark:text-slate-100 mb-4">Bot Settings</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Bot Name" error={errors.name?.message} {...register('name')} />
          <div>
            <label className="label">Brand Color</label>
            <input type="color" {...register('primaryColor')} className="w-10 h-10 rounded-xl border border-slate-300 cursor-pointer" />
          </div>
          <div>
            <label className="label">Languages</label>
            <div className="flex flex-wrap gap-2">
              {LANGS.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => toggleLang(lang)}
                  className={`px-3 py-1.5 text-sm rounded-lg border transition-all font-medium ${
                    selectedLangs.includes(lang)
                      ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600'
                  }`}
                >
                  {getLanguageLabel(lang)}
                </button>
              ))}
            </div>
          </div>
          <Select
            label="Tone"
            options={[
              { value: 'formal', label: 'Formal' },
              { value: 'friendly', label: 'Friendly' },
              { value: 'casual', label: 'Casual' },
            ]}
            error={errors.tone?.message}
            {...register('tone')}
          />
          <Textarea label="Welcome Greeting" rows={2} error={errors.greeting?.message} {...register('greeting')} />
          <Textarea label="Fallback Message" rows={2} error={errors.fallbackMessage?.message} {...register('fallbackMessage')} />
          <div className="flex justify-between pt-2">
            <Button type="button" variant="danger" onClick={handleDelete} loading={deleteMutation.isPending}>
              <Trash2 className="w-4 h-4" />Delete Bot
            </Button>
            <Button type="submit" loading={isSubmitting}>
              <Save className="w-4 h-4" />Save Changes
            </Button>
          </div>
        </form>
      </Card>

      <Card>
        <div className="flex items-center gap-2 mb-4">
          <BookOpen className="w-4 h-4 text-primary-600" />
          <h2 className="font-semibold text-slate-900 dark:text-slate-100">Knowledge Base</h2>
          {kb?.chunks?.length > 0 && (
            <Badge variant="info">{kb.chunks.length} chunks</Badge>
          )}
        </div>
        <Textarea
          label="Update Knowledge Base"
          placeholder="Paste your updated business info, menu, FAQ..."
          value={kbText}
          onChange={(e) => setKbText(e.target.value)}
          className="min-h-[150px]"
          hint="This will replace the existing knowledge base"
        />
        <Button onClick={handleKbUpdate} loading={kbLoading} disabled={!kbText.trim()} className="mt-3">
          Update Knowledge Base
        </Button>
      </Card>

      <Card>
        <h2 className="font-semibold text-slate-900 dark:text-slate-100 mb-3">Embed Code</h2>
        <p className="text-sm text-slate-500 mb-3">Add this script tag to your website's HTML, just before <code className="bg-slate-100 dark:bg-slate-700 px-1 rounded">&lt;/body&gt;</code></p>
        <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl font-mono text-xs text-slate-600 dark:text-slate-400 break-all">
          {embedCode}
        </div>
        <Button variant="outline" size="sm" onClick={copyEmbed} className="mt-3">
          {copied ? <Check className="w-4 h-4 text-primary-600" /> : <Copy className="w-4 h-4" />}
          {copied ? 'Copied!' : 'Copy Embed Code'}
        </Button>
      </Card>
    </div>
  );
}
