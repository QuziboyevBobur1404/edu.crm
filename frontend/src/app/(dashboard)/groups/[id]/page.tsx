'use client';

import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft, Pencil, Users, BookOpen, Clock,
  User, MapPin, Calendar, Trash2, UserPlus, BarChart2,
} from 'lucide-react';
import { toast } from 'sonner';
import { groupsApi } from '@/lib/api/index';
import { useAuthStore } from '@/store/auth.store';
import { formatDate } from '@/lib/utils';

const DAYS = ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Juma', 'Shan'];

export default function GroupDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { can } = useAuthStore();
  const qc = useQueryClient();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['groups', id],
    queryFn: () => groupsApi.getOne(id) as any,
  });

  const { data: statsData } = useQuery({
    queryKey: ['groups', id, 'stats'],
    queryFn: () => groupsApi.getStats(id) as any,
    enabled: !!id,
  });

  const removeStudentMutation = useMutation({
    mutationFn: (studentId: string) => groupsApi.removeStudent(id, studentId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['groups', id] });
      toast.success("O'quvchi guruhdan chiqarildi");
    },
    onError: (err: any) => toast.error(err?.message || 'Xatolik yuz berdi'),
  });

  if (isLoading) return <div className="p-8 text-center text-muted-foreground text-sm">Yuklanmoqda...</div>;

  if (isError || !data) {
    return (
      <div className="p-8 text-center">
        <p className="text-muted-foreground text-sm">Guruh topilmadi</p>
        <button onClick={() => router.push('/groups')} className="mt-3 text-sm text-primary hover:underline">Orqaga</button>
      </div>
    );
  }

  const g = (data as any)?.data ?? data;
  const stats = (statsData as any)?.data ?? statsData;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="w-9 h-9 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-all">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-foreground">{g.name}</h1>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${g.isActive ? 'bg-green-500/10 text-green-600 dark:text-green-400' : 'bg-red-500/10 text-red-600 dark:text-red-400'}`}>
                {g.isActive ? 'Faol' : 'Nofaol'}
              </span>
            </div>
            <p className="text-sm text-muted-foreground mt-0.5">{g.course?.name}</p>
          </div>
        </div>
        {can('group.update') && (
          <button onClick={() => router.push(`/groups/${id}/edit`)}
            className="flex items-center gap-2 h-10 px-4 rounded-xl border border-border text-sm font-medium text-foreground hover:bg-muted transition-all">
            <Pencil className="w-4 h-4" /> Tahrirlash
          </button>
        )}
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "O'quvchilar", value: stats.totalStudents, icon: Users, color: 'text-blue-500' },
            { label: 'Davomat', value: `${stats.attendanceRate}%`, icon: BarChart2, color: 'text-green-500' },
            ...(can('payment.read') ? [
              { label: 'Oylik tushum', value: `${Number(stats.monthlyRevenue).toLocaleString()} so'm`, icon: BookOpen, color: 'text-purple-500' },
              { label: "To'lanmagan", value: stats.pendingPayments, icon: Calendar, color: 'text-orange-500' },
            ] : []),
          ].map((s) => (
            <div key={s.label} className="glass-card p-4">
              <s.icon className={`w-4 h-4 ${s.color} mb-2`} />
              <p className="text-lg font-bold text-foreground">{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Group info */}
        <div className="glass-card p-5 space-y-4">
          <h2 className="text-sm font-semibold text-foreground">Guruh ma'lumotlari</h2>
          <div className="space-y-3">
            {[
              { icon: User, label: "O'qituvchi", value: `${g.teacher?.user?.firstName || ''} ${g.teacher?.user?.lastName || ''}`.trim() || '—' },
              { icon: BookOpen, label: 'Kurs', value: g.course?.name || '—' },
              { icon: Users, label: "Sig'im", value: `${g._count?.students ?? 0} / ${g.capacity}` },
              { icon: MapPin, label: 'Xona', value: g.roomNumber || '—' },
              { icon: Calendar, label: 'Boshlangan', value: g.startDate ? formatDate(g.startDate) : '—' },
              { icon: Calendar, label: 'Tugaydi', value: g.endDate ? formatDate(g.endDate) : '—' },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-start gap-2.5">
                <Icon className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">{label}</p>
                  <p className="text-sm font-medium text-foreground">{value}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Schedules */}
          {g.schedules?.length > 0 && (
            <div>
              <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1"><Clock className="w-3.5 h-3.5" />Dars jadvali</p>
              <div className="space-y-1.5">
                {g.schedules.map((s: any) => (
                  <div key={s.id} className="flex items-center justify-between text-sm">
                    <span className="font-medium text-foreground">{DAYS[s.dayOfWeek]}</span>
                    <span className="text-muted-foreground">{s.startTime} – {s.endTime}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Students */}
        <div className="lg:col-span-2 glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-foreground">
              O'quvchilar ({g.students?.length ?? 0})
            </h2>
            {can('group.update') && (
              <button onClick={() => router.push(`/groups/${id}/edit`)}
                className="flex items-center gap-1.5 text-xs text-primary hover:text-primary/80 font-medium transition-colors">
                <UserPlus className="w-3.5 h-3.5" /> O'quvchi qo'shish
              </button>
            )}
          </div>

          {!g.students || g.students.length === 0 ? (
            <div className="py-8 text-center">
              <Users className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">Guruhda o'quvchi yo'q</p>
            </div>
          ) : (
            <div className="space-y-2">
              {g.students.map((gs: any) => {
                const s = gs.student;
                if (!s) return null;
                return (
                  <div key={s.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-white/[0.04] dark:bg-white/[0.04] border border-white/[0.07] transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-medium shrink-0">
                        {s.avatar
                          ? <img src={s.avatar} className="w-8 h-8 rounded-full object-cover" alt="" />
                          : `${s.firstName?.[0]}${s.lastName?.[0]}`}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{s.firstName} {s.lastName}</p>
                        <p className="text-xs text-muted-foreground">{s.phone}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${s.status === 'ACTIVE' ? 'bg-green-500/10 text-green-600 dark:text-green-400' : 'bg-red-500/10 text-red-600 dark:text-red-400'}`}>
                        {s.status === 'ACTIVE' ? 'Faol' : s.status === 'FROZEN' ? 'Muzlatilgan' : 'Nofaol'}
                      </span>
                      {can('group.update') && (
                        <button
                          onClick={() => { if (confirm(`${s.firstName} ${s.lastName}ni guruhdan chiqarishni tasdiqlaysizmi?`)) removeStudentMutation.mutate(s.id); }}
                          className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
