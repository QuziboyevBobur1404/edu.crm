'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CalendarDays, Users, CheckCircle, XCircle, Clock, AlertCircle, Save, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { attendanceApi, groupsApi } from '@/lib/api/index';
import { useAuthStore } from '@/store/auth.store';
import { cn } from '@/lib/utils';

const STATUS_CONFIG: Record<string, { label: string; color: string; active: string; icon: any }> = {
  PRESENT: { label: 'Keldi',      color: 'text-emerald-600 dark:text-emerald-400', active: 'bg-emerald-500 text-white',      icon: CheckCircle },
  ABSENT:  { label: 'Kelmadi',    color: 'text-red-600 dark:text-red-400',         active: 'bg-red-500 text-white',          icon: XCircle },
  LATE:    { label: 'Kech keldi', color: 'text-yellow-600 dark:text-yellow-400',   active: 'bg-yellow-500 text-white',       icon: Clock },
  EXCUSED: { label: 'Sababli',    color: 'text-blue-600 dark:text-blue-400',       active: 'bg-blue-500 text-white',         icon: AlertCircle },
};

function todayStr() {
  return new Date().toISOString().split('T')[0];
}

export default function AttendancePage() {
  const { can } = useAuthStore();
  const qc = useQueryClient();

  const [selectedGroup, setSelectedGroup] = useState('');
  const [date, setDate] = useState(todayStr());
  const [markingMode, setMarkingMode] = useState(false);
  const [marks, setMarks] = useState<Record<string, string>>({});

  // All active groups
  const { data: groupsData } = useQuery({
    queryKey: ['groups', 'active'],
    queryFn: () => groupsApi.getAll({ isActive: true, limit: 100 }) as any,
  });

  // Group attendance for selected group + date
  const { data: attendanceData, isLoading: attendanceLoading } = useQuery({
    queryKey: ['attendance', 'group', selectedGroup, date],
    queryFn: () => attendanceApi.getGroupAttendance(selectedGroup, date) as any,
    enabled: !!selectedGroup && !!date,
  });

  // Analytics
  const { data: analyticsData } = useQuery({
    queryKey: ['attendance', 'analytics'],
    queryFn: () => attendanceApi.getAnalytics() as any,
    staleTime: 1000 * 60 * 5,
  });

  const bulkMutation = useMutation({
    mutationFn: (data: any) => attendanceApi.bulkCreate(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['attendance'] });
      toast.success('Davomat muvaffaqiyatli saqlandi');
      setMarkingMode(false);
    },
    onError: (err: any) => {
      toast.error(err?.message || 'Xatolik yuz berdi');
    },
  });

  const groups = (groupsData as any)?.data || [];
  // getGroupAttendance returns [{ student, attendance }, ...]
  const groupRows: { student: any; attendance: any }[] = Array.isArray(attendanceData)
    ? attendanceData
    : (attendanceData as any)?.data || [];

  const analytics = (analyticsData as any) || {};
  const selectedGroupName = groups.find((g: any) => g.id === selectedGroup)?.name || '';

  // When entering marking mode, pre-fill from existing attendance
  const startMarking = () => {
    const initial: Record<string, string> = {};
    groupRows.forEach(({ student, attendance }) => {
      initial[student.id] = attendance?.status || 'PRESENT';
    });
    setMarks(initial);
    setMarkingMode(true);
  };

  const cancelMarking = () => {
    setMarkingMode(false);
    setMarks({});
  };

  // Reset marking mode when group/date changes
  useEffect(() => {
    setMarkingMode(false);
    setMarks({});
  }, [selectedGroup, date]);

  const saveMarks = () => {
    if (!selectedGroup) return;
    const records = Object.entries(marks).map(([studentId, status]) => ({
      studentId,
      status,
    }));
    bulkMutation.mutate({
      groupId: selectedGroup,
      date,
      lessonNum: 1,
      records,
    });
  };

  const setAllStatus = (status: string) => {
    const updated: Record<string, string> = {};
    groupRows.forEach(({ student }) => { updated[student.id] = status; });
    setMarks(updated);
  };

  const markedCount = Object.values(marks).filter(s => s === 'PRESENT').length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Davomat</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Guruh davomatini belgilash va kuzatish</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Bugungi yozuvlar', value: analytics.todayCount ?? 0,   icon: CalendarDays, bg: 'bg-sky-500/10 text-sky-500' },
          { label: 'Keldi (bugun)',     value: analytics.presentToday ?? 0, icon: CheckCircle,  bg: 'bg-emerald-500/10 text-emerald-500' },
          { label: 'Kelmadi (bugun)',   value: analytics.absentToday ?? 0,  icon: XCircle,      bg: 'bg-red-500/10 text-red-500' },
          { label: "O'rtacha davomat",  value: `${analytics.averageRate ?? 0}%`, icon: Users,   bg: 'bg-violet-500/10 text-violet-500' },
        ].map((card) => (
          <div key={card.label} className="glass-card p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-muted-foreground">{card.label}</p>
                <p className="text-xl font-bold text-foreground mt-1">{card.value}</p>
              </div>
              <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center', card.bg)}>
                <card.icon className="w-4 h-4" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="glass-card p-4">
        <div className="flex items-center gap-3 flex-wrap">
          <select
            value={selectedGroup}
            onChange={(e) => setSelectedGroup(e.target.value)}
            className="h-10 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all min-w-52"
          >
            <option value="">— Guruh tanlang —</option>
            {groups.map((g: any) => (
              <option key={g.id} value={g.id}>{g.name}</option>
            ))}
          </select>

          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="h-10 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
          />

          {selectedGroup && can('attendance.create') && !markingMode && (
            <button
              onClick={startMarking}
              disabled={attendanceLoading || groupRows.length === 0}
              className="flex items-center gap-2 px-4 h-10 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors"
            >
              <CalendarDays className="w-4 h-4" />
              Davomat belgilash
            </button>
          )}

          {markingMode && (
            <div className="flex items-center gap-2">
              <button
                onClick={saveMarks}
                disabled={bulkMutation.isPending}
                className="flex items-center gap-2 px-4 h-10 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 disabled:opacity-50 transition-colors"
              >
                <Save className="w-4 h-4" />
                {bulkMutation.isPending ? 'Saqlanmoqda...' : 'Saqlash'}
              </button>
              <button
                onClick={cancelMarking}
                className="flex items-center gap-2 h-10 px-3 rounded-xl border border-border text-sm text-foreground hover:bg-muted transition-colors"
              >
                <RotateCcw className="w-4 h-4" /> Bekor
              </button>
            </div>
          )}
        </div>

        {/* Quick mark all buttons */}
        {markingMode && (
          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-white/[0.07] dark:border-white/[0.05] flex-wrap">
            <span className="text-xs text-muted-foreground mr-1">Barchasi:</span>
            {Object.entries(STATUS_CONFIG).map(([status, cfg]) => (
              <button key={status} type="button"
                onClick={() => setAllStatus(status)}
                className={cn('px-3 py-1 rounded-lg text-xs font-medium border border-border hover:bg-muted transition-all', cfg.color)}>
                {cfg.label}
              </button>
            ))}
            <span className="ml-auto text-xs text-muted-foreground">
              {markedCount} / {groupRows.length} keldi
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      {!selectedGroup ? (
        <div className="glass-card p-12 text-center">
          <CalendarDays className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">Davomatni ko'rish uchun guruh tanlang</p>
        </div>
      ) : attendanceLoading ? (
        <div className="glass-card p-8 text-center text-muted-foreground text-sm">
          Yuklanmoqda...
        </div>
      ) : groupRows.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <Users className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">Bu guruhda o'quvchi yo'q</p>
        </div>
      ) : (
        <div className="glass-card overflow-hidden">
          {/* Table header */}
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/[0.07] dark:border-white/[0.05] bg-white/[0.03] dark:bg-white/[0.03]">
            <p className="text-sm font-semibold text-foreground">
              {selectedGroupName} · {date}
            </p>
            <span className="text-xs text-muted-foreground">{groupRows.length} ta o'quvchi</span>
          </div>

          <div className="divide-y divide-white/[0.07] dark:divide-white/[0.05]">
            {groupRows.map(({ student, attendance }) => {
              const currentStatus = markingMode ? marks[student.id] : attendance?.status;
              const cfg = currentStatus ? STATUS_CONFIG[currentStatus] : null;

              return (
                <div key={student.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-white/[0.04] transition-colors">
                  {/* Avatar */}
                  <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-medium shrink-0">
                    {student.avatar
                      ? <img src={student.avatar} className="w-9 h-9 rounded-full object-cover" alt="" />
                      : `${student.firstName?.[0]}${student.lastName?.[0]}`}
                  </div>

                  {/* Name */}
                  <p className="flex-1 text-sm font-medium text-foreground min-w-0">
                    {student.firstName} {student.lastName}
                  </p>

                  {/* Status */}
                  {markingMode ? (
                    /* Marking buttons */
                    <div className="flex items-center gap-1 flex-wrap justify-end">
                      {Object.entries(STATUS_CONFIG).map(([status, scfg]) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => setMarks(prev => ({ ...prev, [student.id]: status }))}
                          className={cn(
                            'px-2.5 py-1 rounded-lg text-xs font-medium transition-all',
                            marks[student.id] === status
                              ? scfg.active
                              : 'bg-muted/60 text-muted-foreground hover:bg-muted',
                          )}
                        >
                          {scfg.label}
                        </button>
                      ))}
                    </div>
                  ) : (
                    /* View mode badge */
                    cfg ? (
                      <div className="flex items-center gap-1.5">
                        <cfg.icon className={cn('w-4 h-4', cfg.color)} />
                        <span className={cn('text-sm font-medium', cfg.color)}>{cfg.label}</span>
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground italic">Belgilanmagan</span>
                    )
                  )}
                </div>
              );
            })}
          </div>

          {/* Summary footer (view mode only) */}
          {!markingMode && groupRows.some(r => r.attendance) && (
            <div className="px-5 py-3 border-t border-white/[0.07] dark:border-white/[0.05] bg-white/[0.03] flex items-center gap-4 flex-wrap">
              {Object.entries(STATUS_CONFIG).map(([status, cfg]) => {
                const count = groupRows.filter(r => r.attendance?.status === status).length;
                if (count === 0) return null;
                return (
                  <div key={status} className="flex items-center gap-1.5">
                    <cfg.icon className={cn('w-3.5 h-3.5', cfg.color)} />
                    <span className={cn('text-xs font-medium', cfg.color)}>{cfg.label}: {count}</span>
                  </div>
                );
              })}
              <span className="text-xs text-muted-foreground ml-auto">
                Belgilanmagan: {groupRows.filter(r => !r.attendance).length} ta
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
