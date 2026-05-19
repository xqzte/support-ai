import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { MessageSquare, Search, Filter, Star } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { SkeletonTable } from '@/components/ui/Skeleton';
import { api } from '@/lib/api';
import { formatRelativeTime, getLanguageLabel, truncate } from '@/lib/utils';

export function ConversationsPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['conversations', page],
    queryFn: () => api.get(`/conversations?page=${page}&limit=20`).then((r) => r.data),
  });

  const conversations = data?.data ?? [];
  const pagination = data?.pagination;

  const filtered = conversations.filter((c: { sessionId: string; language?: string; messages: Array<{ content: string }> }) =>
    search === '' ||
    c.sessionId.toLowerCase().includes(search.toLowerCase()) ||
    (c.language ?? '').toLowerCase().includes(search.toLowerCase()) ||
    c.messages.some((m) => m.content.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-slate-100">Conversations</h1>
        <p className="text-slate-500 text-sm mt-0.5">Full history of all customer chats</p>
      </div>

      <div className="flex gap-3">
        <Input
          placeholder="Search conversations..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leftIcon={<Search className="w-4 h-4" />}
          className="max-w-sm"
        />
      </div>

      {isLoading ? (
        <SkeletonTable />
      ) : filtered.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-20 text-center">
          <MessageSquare className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500">No conversations yet</p>
        </Card>
      ) : (
        <>
          <div className="card overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-700/50">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Session</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Last Message</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Language</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Messages</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {filtered.map((conv: { _id: string; sessionId: string; language?: string; messages: Array<{ content: string; role: string }>; resolved: boolean; rating?: number; leadCaptured: boolean; createdAt: string }) => {
                    const lastMsg = conv.messages[conv.messages.length - 1];
                    return (
                      <tr
                        key={conv._id}
                        className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors"
                      >
                        <td className="px-4 py-3">
                          <Link to={`/dashboard/conversations/${conv._id}`} className="text-sm font-medium text-primary-600 hover:text-primary-700">
                            #{conv.sessionId.slice(-6)}
                          </Link>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-sm text-slate-700 dark:text-slate-300">
                            {truncate(lastMsg?.content ?? '—', 60)}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="default">{getLanguageLabel(conv.language ?? 'english')}</Badge>
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-500">{conv.messages.length}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            {conv.leadCaptured && <Badge variant="success">Lead</Badge>}
                            {conv.resolved && <Badge variant="info">Resolved</Badge>}
                            {conv.rating && <span className="flex items-center gap-1 text-gold-500 text-xs"><Star className="w-3 h-3 fill-current" />{conv.rating}</span>}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-500">{formatRelativeTime(conv.createdAt)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {pagination && pagination.pages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Showing {(page - 1) * 20 + 1}–{Math.min(page * 20, pagination.total)} of {pagination.total}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => p - 1)}
                  disabled={page === 1}
                  className="px-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-50 hover:bg-slate-50 dark:hover:bg-slate-700"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage((p) => p + 1)}
                  disabled={page >= pagination.pages}
                  className="px-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-50 hover:bg-slate-50 dark:hover:bg-slate-700"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
