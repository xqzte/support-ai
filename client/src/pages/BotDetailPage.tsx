import { useState, useMemo } from 'react';
import { useParams, Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ArrowLeft, Copy, Check, Save, Trash2, BookOpen, Code2,
  BarChart2, Settings, Plus, Search, Edit2, X, ChevronDown,
  ExternalLink, AlertTriangle, RefreshCw, Wifi, WifiOff,
  Activity, FileText, Clock,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Toggle } from '@/components/ui/Toggle';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { api } from '@/lib/api';
import { getLanguageLabel, formatDate, formatRelativeTime, truncate } from '@/lib/utils';
import toast from 'react-hot-toast';

// ─── Types ────────────────────────────────────────────────────────────────────

type Tab = 'settings' | 'kb' | 'widget' | 'analytics';
type InstallTab = 'html' | 'wordpress' | 'shopify' | 'wix' | 'react';

interface KBChunk {
  _id: string;
  text: string;
  source?: string;
}

interface BotHealth {
  status: 'online' | 'degraded' | 'offline';
  issues: string[];
  chunksCount: number;
  lastKBUpdate: string | null;
  isActive: boolean;
}

// ─── Zod schema ───────────────────────────────────────────────────────────────

const schema = z.object({
  name: z.string().min(1, 'Name required'),
  primaryColor: z.string(),
  tone: z.enum(['formal', 'friendly', 'casual']),
  greeting: z.string().min(1, 'Greeting required'),
  fallbackMessage: z.string().min(1, 'Fallback required'),
  widgetConfig: z.object({
    position: z.enum(['bottom-right', 'bottom-left']).optional(),
    size: z.enum(['compact', 'full']).optional(),
    autoOpenDelay: z.number().min(0).max(30).optional(),
    customCSS: z.string().optional(),
  }).optional(),
});

type FormData = z.infer<typeof schema>;
const LANGS = ['english', 'pidgin', 'yoruba', 'hausa'];

// ─── Small helpers ────────────────────────────────────────────────────────────

const serverUrl = (import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api').replace('/api', '');

function StatusDot({ status }: { status: 'online' | 'degraded' | 'offline' }) {
  const colors = { online: 'bg-emerald-500', degraded: 'bg-amber-500', offline: 'bg-red-500' };
  const labels = { online: 'Online', degraded: 'Degraded', offline: 'Offline' };
  return (
    <span className="flex items-center gap-1.5">
      <span className={`w-2 h-2 rounded-full ${colors[status]}`} />
      <span className="text-sm font-medium">{labels[status]}</span>
    </span>
  );
}

function InstallCode({ code, lang }: { code: string; lang?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="relative group rounded-xl overflow-hidden">
      <pre className="bg-slate-900 text-slate-100 p-4 text-xs font-mono leading-relaxed overflow-x-auto whitespace-pre-wrap break-all">
        {lang && <span className="text-slate-500 text-[10px] block mb-2 uppercase tracking-wider">{lang}</span>}
        {code}
      </pre>
      <button
        onClick={copy}
        className="absolute top-3 right-3 px-2 py-1 text-xs bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
      >
        {copied ? 'Copied!' : 'Copy'}
      </button>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function BotDetailPage() {
  const { botId } = useParams<{ botId: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeTab = (searchParams.get('tab') as Tab) ?? 'settings';
  const setTab = (tab: Tab) => setSearchParams({ tab });

  // ── Data fetching ──────────────────────────────────────────────────────────

  const { data: bot, isLoading } = useQuery({
    queryKey: ['bot', botId],
    queryFn: () => api.get(`/bot/${botId}`).then((r) => r.data.data),
  });

  const { data: kb, isLoading: kbLoading } = useQuery({
    queryKey: ['kb', botId],
    queryFn: () => api.get(`/kb/${botId}`).then((r) => r.data.data),
    enabled: activeTab === 'kb' || activeTab === 'analytics',
  });

  const { data: health, refetch: refetchHealth } = useQuery({
    queryKey: ['bot-health', botId],
    queryFn: () => api.get(`/bot/${botId}/health`).then((r) => r.data.data as BotHealth),
    refetchInterval: 60000,
  });

  // ── Settings tab state ─────────────────────────────────────────────────────

  const [selectedLangs, setSelectedLangs] = useState<string[]>([]);
  const [isActive, setIsActive] = useState(true);

  const { register, handleSubmit, formState: { errors, isSubmitting, isDirty }, reset, watch, setValue } =
    useForm<FormData>({
      resolver: zodResolver(schema),
      values: bot
        ? {
            name: bot.name,
            primaryColor: bot.primaryColor,
            tone: bot.tone,
            greeting: bot.greeting,
            fallbackMessage: bot.fallbackMessage,
            widgetConfig: bot.widgetConfig ?? {},
          }
        : undefined,
    });

  // Sync local state when bot loads
  const [initialised, setInitialised] = useState(false);
  if (bot && !initialised) {
    setSelectedLangs(bot.languages ?? ['english']);
    setIsActive(bot.isActive ?? true);
    setInitialised(true);
  }

  const toggleLang = (lang: string) => {
    setSelectedLangs((prev) =>
      prev.includes(lang) ? (prev.length > 1 ? prev.filter((l) => l !== lang) : prev) : [...prev, lang]
    );
  };

  // ── KB tab state ───────────────────────────────────────────────────────────

  const [searchQuery, setSearchQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [showAddKB, setShowAddKB] = useState(false);
  const [kbText, setKbText] = useState('');
  const [kbSource, setKbSource] = useState('');
  const [showReplaceModal, setShowReplaceModal] = useState(false);
  const [showDeleteChunkId, setShowDeleteChunkId] = useState<string | null>(null);

  const chunks: KBChunk[] = kb?.chunks ?? [];
  const filteredChunks = useMemo(() => {
    if (!searchQuery.trim()) return chunks;
    const q = searchQuery.toLowerCase();
    return chunks.filter(
      (c) => c.text.toLowerCase().includes(q) || c.source?.toLowerCase().includes(q)
    );
  }, [chunks, searchQuery]);

  const kbStats = useMemo(() => ({
    count: chunks.length,
    chars: chunks.reduce((sum, c) => sum + c.text.length, 0),
    lastUpdated: kb?.lastUpdated ?? null,
  }), [chunks, kb]);

  // ── Widget tab state ───────────────────────────────────────────────────────

  const [installTab, setInstallTab] = useState<InstallTab>('html');
  const [embedCopied, setEmbedCopied] = useState(false);

  const embedCode = `<script src="${serverUrl}/widget.js" data-bot-id="${botId}"></script>`;

  const copyEmbed = () => {
    navigator.clipboard.writeText(embedCode);
    setEmbedCopied(true);
    toast.success('Embed code copied!');
    setTimeout(() => setEmbedCopied(false), 2000);
  };

  // ── Mutations ──────────────────────────────────────────────────────────────

  const updateMutation = useMutation({
    mutationFn: (data: FormData & { languages: string[]; isActive: boolean }) =>
      api.put(`/bot/${botId}`, data),
    onSuccess: (res) => {
      qc.setQueryData(['bot', botId], res.data.data);
      qc.invalidateQueries({ queryKey: ['bots'] });
      qc.invalidateQueries({ queryKey: ['bot-health', botId] });
      reset(res.data.data);
      toast.success('Bot updated');
    },
    onError: () => toast.error('Update failed'),
  });

  const deleteBotMutation = useMutation({
    mutationFn: () => api.delete(`/bot/${botId}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['bots'] });
      toast.success('Bot deleted');
      navigate('/dashboard/bots');
    },
  });

  const updateChunkMutation = useMutation({
    mutationFn: ({ chunkId, text }: { chunkId: string; text: string }) =>
      api.put(`/kb/${botId}/chunk/${chunkId}`, { text }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['kb', botId] });
      setEditingId(null);
      toast.success('Chunk updated');
    },
    onError: () => toast.error('Update failed'),
  });

  const deleteChunkMutation = useMutation({
    mutationFn: (chunkId: string) => api.delete(`/kb/${botId}/chunk/${chunkId}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['kb', botId] });
      qc.invalidateQueries({ queryKey: ['bot-health', botId] });
      setShowDeleteChunkId(null);
      toast.success('Chunk deleted');
    },
    onError: () => toast.error('Delete failed'),
  });

  const uploadKBMutation = useMutation({
    mutationFn: ({ text, source, replace }: { text: string; source?: string; replace: boolean }) =>
      api.post(`/kb/${botId}/upload`, { text, source, replace }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['kb', botId] });
      qc.invalidateQueries({ queryKey: ['bot-health', botId] });
      setKbText('');
      setKbSource('');
      setShowAddKB(false);
      setShowReplaceModal(false);
      toast.success('Knowledge base updated');
    },
    onError: () => toast.error('Upload failed'),
  });

  // ── Handlers ───────────────────────────────────────────────────────────────

  const onSettingsSubmit = (data: FormData) => {
    updateMutation.mutate({ ...data, languages: selectedLangs, isActive });
  };

  const handleDeleteBot = () => {
    if (!confirm(`Delete "${bot?.name}"? This cannot be undone.`)) return;
    deleteBotMutation.mutate();
  };

  const startEdit = (chunk: KBChunk) => {
    setEditingId(chunk._id);
    setEditText(chunk.text);
    setExpandedIds((prev) => new Set([...prev, chunk._id]));
  };

  const cancelEdit = () => { setEditingId(null); setEditText(''); };

  const saveEdit = () => {
    if (!editingId || !editText.trim()) return;
    updateChunkMutation.mutate({ chunkId: editingId, text: editText });
  };

  // ── Render ─────────────────────────────────────────────────────────────────

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-primary-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  if (!bot) return <div className="text-center py-20 text-slate-500">Bot not found</div>;

  const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
    { id: 'kb', label: 'Knowledge Base', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'widget', label: 'Widget', icon: <Code2 className="w-4 h-4" /> },
    { id: 'analytics', label: 'Health', icon: <Activity className="w-4 h-4" /> },
  ];

  return (
    <div className="max-w-3xl space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link to="/dashboard/bots">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4" /> Back
          </Button>
        </Link>
        <div className="flex items-center gap-2 flex-1">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0"
            style={{ backgroundColor: bot.primaryColor }}
          >
            {bot.name[0]}
          </div>
          <div>
            <h1 className="text-xl font-bold font-display text-slate-900 dark:text-slate-100 leading-tight">
              {bot.name}
            </h1>
            {health && (
              <span className={`text-xs ${health.status === 'online' ? 'text-emerald-600' : health.status === 'degraded' ? 'text-amber-600' : 'text-red-600'}`}>
                ● {health.status === 'online' ? 'Online' : health.status === 'degraded' ? 'Degraded' : 'Offline'}
              </span>
            )}
          </div>
        </div>
        <Toggle checked={isActive} onChange={(v) => { setIsActive(v); updateMutation.mutate({ name: bot.name, primaryColor: bot.primaryColor, tone: bot.tone, greeting: bot.greeting, fallbackMessage: bot.fallbackMessage, languages: selectedLangs, isActive: v }); }} label={isActive ? 'Active' : 'Inactive'} />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-slate-200 dark:border-slate-700">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
              activeTab === tab.id
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            {tab.icon}
            {tab.label}
            {tab.id === 'kb' && chunks.length > 0 && (
              <span className="ml-1 px-1.5 py-0.5 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 text-xs rounded-full">
                {chunks.length}
              </span>
            )}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.15 }}
        >

          {/* ── Settings Tab ────────────────────────────────────────────────── */}
          {activeTab === 'settings' && (
            <form onSubmit={handleSubmit(onSettingsSubmit)} className="space-y-5">
              <Card>
                <h2 className="font-semibold text-slate-900 dark:text-slate-100 mb-4">Bot Identity</h2>
                <div className="space-y-4">
                  <Input label="Bot Name" error={errors.name?.message} {...register('name')} />
                  <div className="flex gap-4 items-end">
                    <div>
                      <label className="label">Brand Color</label>
                      <input
                        type="color"
                        {...register('primaryColor')}
                        className="w-10 h-10 rounded-xl border border-slate-300 cursor-pointer block"
                      />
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
                              : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {getLanguageLabel(lang)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>

              <Card>
                <h2 className="font-semibold text-slate-900 dark:text-slate-100 mb-4">Bot Responses</h2>
                <div className="space-y-4">
                  <Textarea label="Welcome Greeting" rows={2} error={errors.greeting?.message} {...register('greeting')} hint="First message shown when widget opens" />
                  <Textarea label="Fallback Message" rows={2} error={errors.fallbackMessage?.message} {...register('fallbackMessage')} hint="Shown when the bot can't answer" />
                </div>
              </Card>

              <Card>
                <h2 className="font-semibold text-slate-900 dark:text-slate-100 mb-4">Widget Position</h2>
                <div className="grid grid-cols-2 gap-4">
                  {(['bottom-right', 'bottom-left'] as const).map((pos) => {
                    const currentPos = watch('widgetConfig.position') ?? bot.widgetConfig?.position ?? 'bottom-right';
                    return (
                      <button
                        key={pos}
                        type="button"
                        onClick={() => setValue('widgetConfig.position', pos, { shouldDirty: true })}
                        className={`p-4 rounded-xl border-2 text-sm font-medium transition-all ${
                          currentPos === pos
                            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-700'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <div className={`w-full h-8 bg-slate-100 dark:bg-slate-700 rounded-lg relative mb-2`}>
                          <div className={`absolute w-4 h-4 rounded-full bg-current bottom-1 ${pos === 'bottom-right' ? 'right-1' : 'left-1'}`} />
                        </div>
                        {pos === 'bottom-right' ? 'Bottom Right' : 'Bottom Left'}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-4">
                  <label className="label">Auto-open delay (seconds, 0 = disabled)</label>
                  <input
                    type="number"
                    min={0}
                    max={30}
                    className="input w-32"
                    {...register('widgetConfig.autoOpenDelay', { valueAsNumber: true })}
                  />
                </div>
              </Card>

              <Card>
                <h2 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">Custom CSS</h2>
                <p className="text-xs text-slate-500 mb-3">Advanced: inject custom CSS into the widget</p>
                <Textarea
                  placeholder={`.sai-launcher { border-radius: 50% !important; }`}
                  rows={4}
                  className="font-mono text-xs"
                  {...register('widgetConfig.customCSS')}
                />
              </Card>

              <div className="flex justify-between pt-2">
                <Button type="button" variant="danger" onClick={handleDeleteBot} loading={deleteBotMutation.isPending}>
                  <Trash2 className="w-4 h-4" /> Delete Bot
                </Button>
                <Button type="submit" loading={isSubmitting || updateMutation.isPending} disabled={!isDirty}>
                  <Save className="w-4 h-4" /> Save Changes
                </Button>
              </div>
            </form>
          )}

          {/* ── Knowledge Base Tab ───────────────────────────────────────────── */}
          {activeTab === 'kb' && (
            <div className="space-y-4">
              {/* Stats bar */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Chunks', value: kbStats.count, icon: <FileText className="w-4 h-4" /> },
                  { label: 'Characters', value: kbStats.chars.toLocaleString(), icon: <BookOpen className="w-4 h-4" /> },
                  { label: 'Last Updated', value: kbStats.lastUpdated ? formatRelativeTime(kbStats.lastUpdated) : 'Never', icon: <Clock className="w-4 h-4" /> },
                ].map((s) => (
                  <div key={s.label} className="card p-4 flex items-center gap-3">
                    <div className="text-primary-600">{s.icon}</div>
                    <div>
                      <p className="text-lg font-bold text-slate-900 dark:text-slate-100">{s.value}</p>
                      <p className="text-xs text-slate-500">{s.label}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Actions bar */}
              <div className="flex gap-2 flex-wrap">
                <div className="flex-1 min-w-48">
                  <Input
                    placeholder="Search chunks..."
                    leftIcon={<Search className="w-4 h-4" />}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <Button size="sm" onClick={() => setShowAddKB(true)}>
                  <Plus className="w-4 h-4" /> Add Knowledge
                </Button>
                <Button size="sm" variant="outline" onClick={() => setShowReplaceModal(true)}>
                  <RefreshCw className="w-4 h-4" /> Replace All
                </Button>
              </div>

              {/* Add knowledge inline */}
              <AnimatePresence>
                {showAddKB && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <Card className="border-primary-200 dark:border-primary-800 bg-primary-50/50 dark:bg-primary-900/10">
                      <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-3">Add New Knowledge</h3>
                      <div className="space-y-3">
                        <Input
                          label="Source label (optional)"
                          placeholder="e.g. FAQ, Menu, Policy"
                          value={kbSource}
                          onChange={(e) => setKbSource(e.target.value)}
                        />
                        <Textarea
                          label="Knowledge content"
                          placeholder="Paste your FAQ, product info, policies..."
                          value={kbText}
                          onChange={(e) => setKbText(e.target.value)}
                          rows={6}
                        />
                        <div className="flex gap-2 justify-end">
                          <Button variant="ghost" size="sm" onClick={() => { setShowAddKB(false); setKbText(''); setKbSource(''); }}>
                            Cancel
                          </Button>
                          <Button
                            size="sm"
                            loading={uploadKBMutation.isPending}
                            disabled={!kbText.trim()}
                            onClick={() => uploadKBMutation.mutate({ text: kbText, source: kbSource || undefined, replace: false })}
                          >
                            Add to Knowledge Base
                          </Button>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Chunks list */}
              {kbLoading ? (
                <div className="text-center py-10 text-slate-500">Loading knowledge base...</div>
              ) : filteredChunks.length === 0 ? (
                <div className="text-center py-16">
                  <BookOpen className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                  {chunks.length === 0 ? (
                    <>
                      <p className="font-medium text-slate-600 dark:text-slate-400">No knowledge added yet</p>
                      <p className="text-sm text-slate-400 mt-1">Add content so your bot can answer questions</p>
                      <Button size="sm" className="mt-4" onClick={() => setShowAddKB(true)}>
                        <Plus className="w-4 h-4" /> Add First Chunk
                      </Button>
                    </>
                  ) : (
                    <p className="text-slate-500">No chunks match your search</p>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredChunks.map((chunk) => {
                    const isExpanded = expandedIds.has(chunk._id);
                    const isEditing = editingId === chunk._id;
                    return (
                      <div
                        key={chunk._id}
                        className="card p-4 transition-shadow hover:shadow-md"
                      >
                        {/* Chunk header */}
                        <div className="flex items-start gap-2">
                          {chunk.source && (
                            <Badge variant="info" className="shrink-0 mt-0.5 text-xs">{chunk.source}</Badge>
                          )}
                          <p className="flex-1 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                            {isExpanded || isEditing ? '' : truncate(chunk.text, 150)}
                          </p>
                          <div className="flex items-center gap-1 shrink-0 ml-auto">
                            {!isEditing && (
                              <>
                                <button
                                  onClick={() => startEdit(chunk)}
                                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 transition-colors"
                                  title="Edit chunk"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => setShowDeleteChunkId(chunk._id)}
                                  className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-500 transition-colors"
                                  title="Delete chunk"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() =>
                                    setExpandedIds((prev) => {
                                      const next = new Set(prev);
                                      next.has(chunk._id) ? next.delete(chunk._id) : next.add(chunk._id);
                                      return next;
                                    })
                                  }
                                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 transition-colors"
                                >
                                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                                </button>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Expanded / editing content */}
                        {isEditing ? (
                          <div className="mt-3 space-y-2">
                            <textarea
                              value={editText}
                              onChange={(e) => setEditText(e.target.value)}
                              rows={6}
                              className="input w-full text-sm font-mono resize-y"
                            />
                            <div className="flex gap-2 justify-end">
                              <Button variant="ghost" size="sm" onClick={cancelEdit}><X className="w-3.5 h-3.5" /> Cancel</Button>
                              <Button
                                size="sm"
                                loading={updateChunkMutation.isPending}
                                disabled={!editText.trim() || editText === chunk.text}
                                onClick={saveEdit}
                              >
                                <Save className="w-3.5 h-3.5" /> Save
                              </Button>
                            </div>
                          </div>
                        ) : isExpanded ? (
                          <p className="mt-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                            {chunk.text}
                          </p>
                        ) : null}

                        {/* Char count */}
                        <p className="text-xs text-slate-400 mt-2">{chunk.text.length} chars</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ── Widget Tab ───────────────────────────────────────────────────── */}
          {activeTab === 'widget' && (
            <div className="space-y-5">
              {/* Embed code */}
              <Card>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-semibold text-slate-900 dark:text-slate-100">Embed Code</h2>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => window.open(`${serverUrl}/widget/test/${botId}`, '_blank')}
                    >
                      <ExternalLink className="w-4 h-4" /> Preview
                    </Button>
                    <Button size="sm" variant="outline" onClick={copyEmbed}>
                      {embedCopied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                      {embedCopied ? 'Copied!' : 'Copy Code'}
                    </Button>
                  </div>
                </div>
                <p className="text-sm text-slate-500 mb-3">
                  Add this before <code className="bg-slate-100 dark:bg-slate-700 px-1 rounded text-xs">&lt;/body&gt;</code> on your website
                </p>
                <InstallCode code={embedCode} />
              </Card>

              {/* Platform installation guides */}
              <Card>
                <h2 className="font-semibold text-slate-900 dark:text-slate-100 mb-4">Installation Guide</h2>
                <div className="flex gap-1 mb-4 flex-wrap">
                  {(['html', 'wordpress', 'shopify', 'wix', 'react'] as InstallTab[]).map((t) => (
                    <button
                      key={t}
                      onClick={() => setInstallTab(t)}
                      className={`px-3 py-1.5 text-sm rounded-lg font-medium transition-colors ${
                        installTab === t
                          ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400'
                          : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                      }`}
                    >
                      {t === 'react' ? 'React / Next.js' : t.charAt(0).toUpperCase() + t.slice(1)}
                    </button>
                  ))}
                </div>

                {installTab === 'html' && (
                  <div className="space-y-3">
                    <p className="text-sm text-slate-600 dark:text-slate-400">Add the script tag to your HTML file, just before <code className="bg-slate-100 dark:bg-slate-700 px-1 rounded text-xs">&lt;/body&gt;</code>:</p>
                    <InstallCode lang="html" code={`<!DOCTYPE html>\n<html>\n  <head>...</head>\n  <body>\n    <!-- your content -->\n\n    ${embedCode}\n  </body>\n</html>`} />
                  </div>
                )}

                {installTab === 'wordpress' && (
                  <div className="space-y-3">
                    <p className="text-sm text-slate-600 dark:text-slate-400 font-medium">Option A — Theme Editor:</p>
                    <ol className="text-sm text-slate-600 dark:text-slate-400 space-y-1 list-decimal list-inside">
                      <li>Go to Appearance → Theme Editor → footer.php</li>
                      <li>Paste the script tag just before <code className="bg-slate-100 dark:bg-slate-700 px-1 rounded text-xs">&lt;/body&gt;</code></li>
                      <li>Click Update File</li>
                    </ol>
                    <p className="text-sm text-slate-600 dark:text-slate-400 font-medium mt-3">Option B — Plugin (recommended):</p>
                    <ol className="text-sm text-slate-600 dark:text-slate-400 space-y-1 list-decimal list-inside">
                      <li>Install plugin: "Insert Headers and Footers"</li>
                      <li>Go to Settings → Insert Headers and Footers</li>
                      <li>Paste in the "Footer" section</li>
                    </ol>
                    <InstallCode lang="html" code={embedCode} />
                  </div>
                )}

                {installTab === 'shopify' && (
                  <div className="space-y-3">
                    <ol className="text-sm text-slate-600 dark:text-slate-400 space-y-1 list-decimal list-inside">
                      <li>Go to Online Store → Themes → Edit Code</li>
                      <li>Open <code className="bg-slate-100 dark:bg-slate-700 px-1 rounded text-xs">theme.liquid</code></li>
                      <li>Paste the script just before <code className="bg-slate-100 dark:bg-slate-700 px-1 rounded text-xs">&lt;/body&gt;</code></li>
                      <li>Click Save</li>
                    </ol>
                    <InstallCode lang="html" code={embedCode} />
                  </div>
                )}

                {installTab === 'wix' && (
                  <div className="space-y-3">
                    <ol className="text-sm text-slate-600 dark:text-slate-400 space-y-1 list-decimal list-inside">
                      <li>Go to Settings → Custom Code</li>
                      <li>Click Add Custom Code</li>
                      <li>Paste the script tag</li>
                      <li>Set placement to "Body - end"</li>
                      <li>Apply to "All pages" and click Apply</li>
                    </ol>
                    <InstallCode lang="html" code={embedCode} />
                  </div>
                )}

                {installTab === 'react' && (
                  <div className="space-y-3">
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      For Next.js, use the <code className="bg-slate-100 dark:bg-slate-700 px-1 rounded text-xs">Script</code> component in your layout:
                    </p>
                    <InstallCode lang="tsx" code={`// app/layout.tsx or pages/_app.tsx\nimport Script from 'next/script';\n\nexport default function RootLayout({ children }) {\n  return (\n    <html>\n      <body>\n        {children}\n        <Script\n          src="${serverUrl}/widget.js"\n          data-bot-id="${botId}"\n          strategy="lazyOnload"\n        />\n      </body>\n    </html>\n  );\n}`} />
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-3">For plain React (CRA / Vite), add to your <code className="bg-slate-100 dark:bg-slate-700 px-1 rounded text-xs">index.html</code>:</p>
                    <InstallCode lang="html" code={embedCode} />
                  </div>
                )}
              </Card>
            </div>
          )}

          {/* ── Health / Analytics Tab ───────────────────────────────────────── */}
          {activeTab === 'analytics' && (
            <div className="space-y-4">
              <Card>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold text-slate-900 dark:text-slate-100">Bot Health</h2>
                  <Button variant="ghost" size="sm" onClick={() => refetchHealth()}>
                    <RefreshCw className="w-4 h-4" /> Refresh
                  </Button>
                </div>
                {health ? (
                  <div className="space-y-4">
                    <div className={`p-4 rounded-xl border-2 ${
                      health.status === 'online'
                        ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-900/20'
                        : health.status === 'degraded'
                        ? 'border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-900/20'
                        : 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20'
                    }`}>
                      <div className="flex items-center gap-3">
                        {health.status === 'online' ? (
                          <Wifi className="w-8 h-8 text-emerald-600" />
                        ) : health.status === 'degraded' ? (
                          <AlertTriangle className="w-8 h-8 text-amber-600" />
                        ) : (
                          <WifiOff className="w-8 h-8 text-red-600" />
                        )}
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-slate-100 text-lg">
                            <StatusDot status={health.status} />
                          </p>
                          {health.issues.length > 0 && (
                            <ul className="mt-1 space-y-0.5">
                              {health.issues.map((issue) => (
                                <li key={issue} className="text-sm text-slate-600 dark:text-slate-400">• {issue}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="card p-4">
                        <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{health.chunksCount}</p>
                        <p className="text-sm text-slate-500">KB Chunks</p>
                      </div>
                      <div className="card p-4">
                        <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                          {health.isActive ? 'Yes' : 'No'}
                        </p>
                        <p className="text-sm text-slate-500">Active</p>
                      </div>
                    </div>

                    {health.lastKBUpdate && (
                      <p className="text-sm text-slate-500">
                        Knowledge base last updated: <span className="font-medium text-slate-700 dark:text-slate-300">{formatRelativeTime(health.lastKBUpdate)}</span>
                      </p>
                    )}

                    {health.status === 'degraded' && (
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => setTab('kb')}>
                          <BookOpen className="w-4 h-4" /> Add Knowledge Base
                        </Button>
                      </div>
                    )}
                    {health.status === 'offline' && (
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => { setTab('settings'); }}>
                          <Settings className="w-4 h-4" /> Go to Settings to activate
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8 text-slate-500">Loading health data...</div>
                )}
              </Card>
            </div>
          )}

        </motion.div>
      </AnimatePresence>

      {/* ── Modals ──────────────────────────────────────────────────────────── */}

      <Modal
        isOpen={showReplaceModal}
        onClose={() => setShowReplaceModal(false)}
        title="Replace Entire Knowledge Base"
      >
        <div className="space-y-4">
          <div className="flex gap-3 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-sm text-amber-800 dark:text-amber-300">
              This will permanently delete all {chunks.length} existing chunks and replace them with new content.
            </p>
          </div>
          <Input
            label="Source label (optional)"
            placeholder="e.g. FAQ v2, Updated Menu"
            value={kbSource}
            onChange={(e) => setKbSource(e.target.value)}
          />
          <Textarea
            label="New knowledge base content"
            placeholder="Paste your complete FAQ, product info, policies..."
            value={kbText}
            onChange={(e) => setKbText(e.target.value)}
            rows={8}
          />
          <div className="flex gap-2 justify-end">
            <Button variant="ghost" onClick={() => setShowReplaceModal(false)}>Cancel</Button>
            <Button
              variant="danger"
              loading={uploadKBMutation.isPending}
              disabled={!kbText.trim()}
              onClick={() => uploadKBMutation.mutate({ text: kbText, source: kbSource || undefined, replace: true })}
            >
              Replace Knowledge Base
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={!!showDeleteChunkId}
        onClose={() => setShowDeleteChunkId(null)}
        title="Delete Chunk"
        size="sm"
      >
        <p className="text-slate-600 dark:text-slate-400 mb-4">
          Delete this knowledge chunk? This cannot be undone.
        </p>
        <div className="flex gap-2 justify-end">
          <Button variant="ghost" onClick={() => setShowDeleteChunkId(null)}>Cancel</Button>
          <Button
            variant="danger"
            loading={deleteChunkMutation.isPending}
            onClick={() => showDeleteChunkId && deleteChunkMutation.mutate(showDeleteChunkId)}
          >
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}
