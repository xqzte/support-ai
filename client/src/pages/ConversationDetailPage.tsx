import { useQuery } from '@tanstack/react-query';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, User, Bot } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { api } from '@/lib/api';
import { formatDateTime, getLanguageLabel } from '@/lib/utils';
import { cn } from '@/lib/utils';

export function ConversationDetailPage() {
  const { id } = useParams<{ id: string }>();

  const { data, isLoading } = useQuery({
    queryKey: ['conversation', id],
    queryFn: () => api.get(`/conversations/${id}`).then((r) => r.data.data),
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-[600px] w-full rounded-2xl" />
      </div>
    );
  }

  if (!data) return <div className="text-center py-20 text-slate-500">Conversation not found</div>;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/dashboard/conversations">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
        </Link>
        <div>
          <h1 className="text-xl font-bold font-display text-slate-900 dark:text-slate-100">
            Session #{data.sessionId.slice(-6)}
          </h1>
          <div className="flex items-center gap-2 mt-0.5">
            <Badge>{getLanguageLabel(data.language ?? 'english')}</Badge>
            {data.leadCaptured && <Badge variant="success">Lead Captured</Badge>}
            {data.resolved && <Badge variant="info">Resolved</Badge>}
          </div>
        </div>
      </div>

      <Card className="p-0 overflow-hidden">
        <div className="p-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-700/50 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
            <span>{data.messages.length} messages</span>
            <span>·</span>
            <span>{formatDateTime(data.createdAt)}</span>
          </div>
          {data.rating && (
            <div className="flex items-center gap-1 text-gold-500 text-sm font-medium">
              {'★'.repeat(data.rating)}
            </div>
          )}
        </div>

        <div className="p-6 space-y-4 max-h-[600px] overflow-y-auto">
          {data.messages.map((msg: { role: string; content: string; timestamp: string; language?: string }, i: number) => (
            <div
              key={i}
              className={cn('flex gap-3', msg.role === 'user' ? 'flex-row-reverse' : '')}
            >
              <div className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center text-white shrink-0',
                msg.role === 'user' ? 'bg-slate-400' : 'bg-primary-600'
              )}>
                {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>
              <div className={cn('max-w-[75%]', msg.role === 'user' ? 'items-end' : 'items-start', 'flex flex-col gap-1')}>
                <div className={cn(
                  'px-4 py-3 rounded-2xl text-sm',
                  msg.role === 'user'
                    ? 'bg-primary-600 text-white rounded-tr-sm'
                    : 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-tl-sm'
                )}>
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>
                <span className="text-xs text-slate-400 px-1">
                  {formatDateTime(msg.timestamp)}
                  {msg.language && ` · ${getLanguageLabel(msg.language)}`}
                </span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
