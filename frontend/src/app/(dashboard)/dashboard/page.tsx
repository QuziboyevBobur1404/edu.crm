'use client';

import { useQuery } from '@tanstack/react-query';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Users, GraduationCap, BookOpen, TrendingUp,
  AlertTriangle, CalendarDays, Clock,
} from 'lucide-react';
import { analyticsApi, groupsApi } from '@/lib/api/index';
import { formatCurrency } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuthStore } from '@/store/auth.store';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, BarChart, Bar,
} from 'recharts';

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 22, scale: 0.97 },
  show: {
    opacity: 1, y: 0, scale: 1,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
};

const glass =
  'relative overflow-hidden rounded-2xl border border-white/10 dark:border-white/[0.08] ' +
  'bg-white/60 dark:bg-white/[0.04] backdrop-blur-xl ' +
  'transition-all duration-300 ' +
  'hover:border-white/25 dark:hover:border-white/[0.15] ' +
  'hover:bg-white/75 dark:hover:bg-white/[0.07]';

function Glow({ color }: { color: string }) {
  return (
    <div
      className={`absolute -top-8 -right-8 w-32 h-32 rounded-full blur-2xl opacity-20 dark:opacity-25 pointer-events-none ${color}`}
    />
  );
}

export default function DashboardPage() {
  const noMotion = useReducedMotion();
  const { can } = useAuthStore();

  const { data: stats, isLoading } = useQuery({
    queryKey: ['analytics', 'dashboard'],
    queryFn: () => analyticsApi.getDashboard() as any,
    staleTime: 1000 * 60 * 5,
    refetchInterval: 1000 * 60 * 5,
  });

  const { data: todayGroups } = useQuery({
    queryKey: ['groups', 'today'],
    queryFn: () => groupsApi.getAll({ isActive: true, limit: 50 }) as any,
    staleTime: 1000 * 60 * 10,
  });

  const { data: growthData } = useQuery({
    queryKey: ['analytics', 'growth', new Date().getFullYear()],
    queryFn: () => analyticsApi.getGrowth(new Date().getFullYear()) as any,
    staleTime: 1000 * 60 * 60,
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-56" />
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-12 gap-3">
          <Skeleton className="h-36 col-span-2 lg:col-span-4" />
          <Skeleton className="h-36 col-span-1 lg:col-span-2" />
          <Skeleton className="h-36 col-span-1 lg:col-span-2" />
          <Skeleton className="h-36 col-span-2 lg:col-span-4" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  const s = stats as any;

  const chartData = (growthData as any[])?.map((d: any) => ({
    month: ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyn', 'Iyl', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'][d.month - 1],
    daromad: d.revenue,
    oqvchilar: d.newStudents,
    davomat: d.attendanceRate,
  })) || [];

  const tooltipStyle = {
    backgroundColor: 'hsl(222,47%,9%)',
    backdropFilter: 'blur(12px)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '12px',
    fontSize: '12px',
    color: '#fff',
  };

  const secondaryCards = [
    {
      label: 'Bugungi davomat',
      value: s?.attendance?.today ?? 0,
      icon: CalendarDays,
      iconBg: 'bg-sky-500/15 dark:bg-sky-500/20 border border-sky-500/20',
      iconColor: 'text-sky-500 dark:text-sky-400',
      glow: 'bg-sky-500',
      show: true,
    },
    {
      label: "Muddati o'tgan to'lovlar",
      value: s?.payments?.overdue ?? 0,
      icon: AlertTriangle,
      iconBg: 'bg-red-500/15 dark:bg-red-500/20 border border-red-500/20',
      iconColor: 'text-red-500 dark:text-red-400',
      glow: 'bg-red-500',
      show: can('payment.read'),
    },
    {
      label: "Nofaol o'quvchilar",
      value: s?.students?.inactive ?? 0,
      icon: Users,
      iconBg: 'bg-orange-500/15 dark:bg-orange-500/20 border border-orange-500/20',
      iconColor: 'text-orange-500 dark:text-orange-400',
      glow: 'bg-orange-500',
      show: true,
    },
    {
      label: 'Bugungi darslar',
      value: (todayGroups as any[])?.length ?? 0,
      icon: Clock,
      iconBg: 'bg-indigo-500/15 dark:bg-indigo-500/20 border border-indigo-500/20',
      iconColor: 'text-indigo-500 dark:text-indigo-400',
      glow: 'bg-indigo-500',
      show: true,
    },
  ].filter(c => c.show);

  return (
    <div className="space-y-4">
      {/* Ambient background orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-16 left-1/3 w-[480px] h-[480px] bg-blue-600/[0.06] dark:bg-blue-600/[0.1] rounded-full blur-3xl" />
        <div className="absolute bottom-16 right-1/4 w-[380px] h-[380px] bg-violet-600/[0.05] dark:bg-violet-600/[0.09] rounded-full blur-3xl" />
        <div className="absolute top-1/2 right-1/3 w-[300px] h-[300px] bg-emerald-600/[0.04] dark:bg-emerald-600/[0.07] rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <motion.div
        initial={noMotion ? false : { opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-2xl font-bold text-foreground">Bosh sahifa</h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          {new Date().toLocaleDateString('uz-UZ', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
          })}
        </p>
      </motion.div>

      {/* Bento row 1 — primary stats */}
      <motion.div
        variants={noMotion ? {} : stagger}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-12 gap-3"
      >
        {/* Students — large hero card */}
        <motion.div
          variants={noMotion ? {} : fadeUp}
          whileHover={noMotion ? {} : { scale: 1.02 }}
          className={`${glass} p-6 col-span-2 sm:col-span-2 lg:col-span-4 cursor-default`}
        >
          <Glow color="bg-blue-500" />
          <div className="relative z-10">
            <div className="w-11 h-11 rounded-xl bg-blue-500/15 dark:bg-blue-500/20 border border-blue-500/20 flex items-center justify-center mb-5">
              <Users className="w-5 h-5 text-blue-500 dark:text-blue-400" />
            </div>
            <p className="text-4xl font-bold text-foreground">{s?.students?.total ?? 0}</p>
            <p className="text-sm text-muted-foreground mt-1">Jami o'quvchilar</p>
            <div className="mt-3">
              <span className="text-xs px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 font-medium">
                {s?.students?.active ?? 0} faol
              </span>
            </div>
          </div>
        </motion.div>

        {/* Teachers */}
        <motion.div
          variants={noMotion ? {} : fadeUp}
          whileHover={noMotion ? {} : { scale: 1.02 }}
          className={`${glass} p-5 col-span-1 lg:col-span-2 cursor-default flex flex-col justify-between min-h-[120px]`}
        >
          <Glow color="bg-violet-500" />
          <div className="w-9 h-9 rounded-xl bg-violet-500/15 dark:bg-violet-500/20 border border-violet-500/20 flex items-center justify-center">
            <GraduationCap className="w-4 h-4 text-violet-500 dark:text-violet-400" />
          </div>
          <div>
            <p className="text-2xl font-bold text-foreground">{s?.teachers?.total ?? 0}</p>
            <p className="text-xs text-muted-foreground mt-0.5">O'qituvchilar</p>
          </div>
        </motion.div>

        {/* Groups */}
        <motion.div
          variants={noMotion ? {} : fadeUp}
          whileHover={noMotion ? {} : { scale: 1.02 }}
          className={`${glass} p-5 col-span-1 lg:col-span-2 cursor-default flex flex-col justify-between min-h-[120px]`}
        >
          <Glow color="bg-emerald-500" />
          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 dark:bg-emerald-500/20 border border-emerald-500/20 flex items-center justify-center">
            <BookOpen className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
          </div>
          <div>
            <p className="text-2xl font-bold text-foreground">{s?.groups?.total ?? 0}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Faol guruhlar</p>
          </div>
        </motion.div>

        {/* Revenue — admin only, large card */}
        {can('payment.read') && (
          <motion.div
            variants={noMotion ? {} : fadeUp}
            whileHover={noMotion ? {} : { scale: 1.02 }}
            className={`${glass} p-6 col-span-2 sm:col-span-2 lg:col-span-4 cursor-default`}
          >
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-green-500 rounded-full blur-3xl opacity-15 dark:opacity-20 pointer-events-none" />
            <div className="relative z-10">
              <div className="w-11 h-11 rounded-xl bg-green-500/15 dark:bg-green-500/20 border border-green-500/20 flex items-center justify-center mb-5">
                <TrendingUp className="w-5 h-5 text-green-500 dark:text-green-400" />
              </div>
              <p className="text-3xl font-bold text-foreground leading-tight">
                {formatCurrency(s?.revenue?.thisMonth ?? 0)}
              </p>
              <p className="text-sm text-muted-foreground mt-1">Bu oylik daromad</p>
              <div className="mt-3">
                <span className="text-xs px-2.5 py-1 rounded-full bg-green-500/10 text-green-600 dark:text-green-400 border border-green-500/20 font-medium">
                  {s?.revenue?.thisMonthCount ?? 0} ta to'lov
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Bento row 2 — secondary stats */}
      <motion.div
        variants={noMotion ? {} : stagger}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 sm:grid-cols-4 gap-3"
      >
        {secondaryCards.map((card) => (
          <motion.div
            key={card.label}
            variants={noMotion ? {} : fadeUp}
            whileHover={noMotion ? {} : { scale: 1.02 }}
            className={`${glass} p-5 cursor-default`}
          >
            <Glow color={card.glow} />
            <div className="relative z-10 flex flex-col gap-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${card.iconBg}`}>
                <card.icon className={`w-4 h-4 ${card.iconColor}`} />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{card.value}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{card.label}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {can('payment.read') && (
          <motion.div
            initial={noMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.4 }}
            className={`${glass} p-5`}
          >
            <p className="text-sm font-semibold text-foreground mb-4">Oylik daromad (UZS)</p>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22C55E" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: any) => [formatCurrency(v), 'Daromad']} />
                <Area type="monotone" dataKey="daromad" stroke="#22C55E" strokeWidth={2.5} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        <motion.div
          initial={noMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.42, duration: 0.4 }}
          className={`${glass} p-5`}
        >
          <p className="text-sm font-semibold text-foreground mb-4">Yangi o'quvchilar (oylik)</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="oqvchilar" fill="#6366F1" radius={[6, 6, 0, 0]} name="Yangi o'quvchilar" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {(todayGroups as any[])?.length > 0 && (
          <motion.div
            initial={noMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.4 }}
            className={`${glass} p-5 lg:col-span-2`}
          >
            <p className="text-sm font-semibold text-foreground mb-4">Bugungi darslar</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(todayGroups as any[]).map((group: any) => (
                <div
                  key={group.id}
                  className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.04] border border-white/[0.07] hover:bg-white/[0.08] transition-colors"
                >
                  <div className="w-9 h-9 rounded-lg bg-indigo-500/15 dark:bg-indigo-500/20 border border-indigo-500/20 flex items-center justify-center shrink-0">
                    <BookOpen className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{group.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {group.teacher?.user?.firstName} {group.teacher?.user?.lastName}
                      {' · '}{group._count?.students ?? 0} o'quvchi
                    </p>
                    {group.schedules?.[0] && (
                      <p className="text-xs text-indigo-500 dark:text-indigo-400 font-medium">
                        {group.schedules[0].startTime} – {group.schedules[0].endTime}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {s?.recentStudents?.length > 0 && (
          <motion.div
            initial={noMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55, duration: 0.4 }}
            className={`${glass} p-5`}
          >
            <p className="text-sm font-semibold text-foreground mb-4">So'nggi o'quvchilar</p>
            <div className="space-y-3">
              {s.recentStudents.map((student: any) => (
                <div key={student.id} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-blue-500/15 dark:bg-blue-500/20 border border-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400 text-sm font-semibold shrink-0">
                    {student.firstName[0]}{student.lastName[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">
                      {student.firstName} {student.lastName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(student.createdAt).toLocaleDateString('uz-UZ')}
                    </p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium border ${
                    student.status === 'ACTIVE'
                      ? 'bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20'
                      : student.status === 'FROZEN'
                      ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20'
                      : 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20'
                  }`}>
                    {student.status === 'ACTIVE' ? 'Faol' : student.status === 'FROZEN' ? 'Muzlatilgan' : 'Nofaol'}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
