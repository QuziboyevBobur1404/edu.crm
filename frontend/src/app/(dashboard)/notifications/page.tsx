'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, BellOff, Check, CheckCheck, CreditCard, Users, ClipboardList, Calendar, AlertTriangle, Info } from 'lucide-react';
import { toast } from 'sonner';
import { notificationsApi } from '@/lib/api/index';
import { cn } from '@/lib/utils';

const TYPE_META: Record<string, { icon: any; color: string; bg: string }> = {
  PAYMENT_DUE:      { icon: CreditCard,     color: 'text-yellow-600 dark:text-yellow-400', bg: 'bg-yellow-500/10' },
  PAYMENT_OVERDUE:  { icon: AlertTriangle,  color: 'text-red-600 dark:text-red-400',       bg: 'bg-red-500/10' },
  STUDENT_INACTIVE: { icon: Users,          color: 'text-orange-600 dark:text-orange-400', bg: 'bg-orange-500/10' },
  NEW_STUDENT:      { icon: Users,          color: 'text-green-600 dark:text-green-400',   bg: 'bg-green-500/10' },
  EXAM_RESULT:      { icon: ClipboardList,  color: 'text-blue-600 dark:text-blue-400',     bg: 'bg-blue-500/10' },
  ATTENDANCE_ALERT: { icon: Calendar,       color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-500/10' },
  SYSTEM:           { icon: Info,           color: 'text-primary',                          bg: 'bg-primary/10' },
};

function timeAgo(date: string) {
  const diff = Date.now() - new Date(date).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'Hozirgina';
  if (m < 60) return `${m} daqiqa oldin`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} soat oldin`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d} kun oldin`;
  return new Date(date).toLocaleDateString('uz-UZ');
}

export default function NotificationsPage() {
  const qc = useQueryClient();
  const [onlyUnread, setOnlyUnread] = useState(false);
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['notifications', { onlyUnread, page }],
    queryFn: () => notificationsApi.getAll({ onlyUnread, page, limit: 20 }) as any,
  });

  const notifications: any[] = (data as any)?.data ?? [];
  const meta: any = (data as any)?.meta ?? {};
  const unreadCount: number = (data as any)?.unreadCount ?? 0;

  const markRead = useMutation({
    mutationFn: (id: string) => notificationsApi.markRead(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const markAll = useMutation({
    mutationFn: () => notificationsApi.markAllRead(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notifications'] });
      toast.success('Barchasi o\'qilgan deb belgilandi');
    },
  });

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Bildirishnomalar</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {unreadCount > 0 ? `${unreadCount} ta o'qilmagan` : 'Barchasi o\'qilgan'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={() => markAll.mutate()}
            disabled={markAll.isPending}
            className="flex items-center gap-2 h-9 px-3 rounded-xl border border-border text-sm text-foreground hover:bg-muted disabled:opacity-50 transition-all"
          >
            <CheckCheck className="w-4 h-4" />
            Barchasini o'qilgan deb belgilash
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl w-fit bg-white/[0.04] dark:bg-white/[0.03] border border-white/[0.08]">
        {[
          { label: 'Barchasi', value: false },
          { label: "O'qilmaganlar", value: true },
        ].map(tab => (
          <button
            key={String(tab.value)}
            onClick={() => { setOnlyUnread(tab.value); setPage(1); }}
            className={cn(
              'h-8 px-4 rounded-lg text-sm font-medium transition-all',
              onlyUnread === tab.value
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {tab.label}
            {tab.value && unreadCount > 0 && (
              <span className="ml-1.5 text-xs bg-red-500 text-white rounded-full px-1.5 py-0.5">{unreadCount}</span>
            )}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="glass-card overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-muted-foreground text-sm">Yuklanmoqda...</div>
        ) : notifications.length === 0 ? (
          <div className="p-12 text-center">
            <BellOff className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground text-sm">
              {onlyUnread ? "O'qilmagan bildirishnoma yo'q" : 'Bildirishnoma yo\'q'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.07] dark:divide-white/[0.05]">
            {notifications.map((n: any) => {
              const meta = TYPE_META[n.type] ?? TYPE_META.SYSTEM;
              const Icon = meta.icon;
              return (
                <div
                  key={n.id}
                  className={cn(
                    'flex items-start gap-4 px-5 py-4 transition-colors',
                    !n.isRead ? 'bg-primary/[0.06] hover:bg-primary/[0.1]' : 'hover:bg-white/[0.04]',
                  )}
                >
                  <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5', meta.bg)}>
                    <Icon className={cn('w-4 h-4', meta.color)} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className={cn('text-sm leading-snug', !n.isRead ? 'font-semibold text-foreground' : 'font-medium text-foreground')}>
                        {n.title}
                      </p>
                      <span className="text-xs text-muted-foreground shrink-0">{timeAgo(n.createdAt)}</span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-0.5 leading-snug">{n.body}</p>
                  </div>
                  {!n.isRead && (
                    <button
                      onClick={() => markRead.mutate(n.id)}
                      disabled={markRead.isPending}
                      title="O'qilgan deb belgilash"
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 disabled:opacity-50 transition-all shrink-0 mt-0.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {meta.totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-3.5 border-t border-white/[0.07] dark:border-white/[0.05]">
            <span className="text-sm text-muted-foreground">
              {meta.total} dan {((page - 1) * 20) + 1}–{Math.min(page * 20, meta.total)}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="h-8 px-3 rounded-lg text-sm border border-border hover:bg-muted disabled:opacity-40 transition-all"
              >
                Oldingi
              </button>
              <span className="text-sm text-muted-foreground">{page}/{meta.totalPages}</span>
              <button
                onClick={() => setPage(p => Math.min(meta.totalPages, p + 1))}
                disabled={page === meta.totalPages}
                className="h-8 px-3 rounded-lg text-sm border border-border hover:bg-muted disabled:opacity-40 transition-all"
              >
                Keyingi
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
