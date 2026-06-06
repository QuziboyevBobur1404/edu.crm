'use client';

import { useParams, useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Save, ClipboardList, Users, Trophy, TrendingUp, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useState, useEffect } from 'react';
import { examsApi } from '@/lib/api/index';
import { formatDate } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth.store';

export default function ExamDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();
  const { can } = useAuthStore();

  const { data: examData, isLoading, isError } = useQuery({
    queryKey: ['exams', id],
    queryFn: () => examsApi.getOne(id) as any,
  });

  const exam: any = (examData as any)?.data ?? examData;

  // All group students
  const groupStudents: any[] = exam?.group?.students?.map((gs: any) => gs.student) ?? [];

  // Map existing results by studentId
  const resultMap: Record<string, any> = {};
  (exam?.results ?? []).forEach((r: any) => { resultMap[r.student.id] = r; });

  // Score inputs state
  const [scores, setScores] = useState<Record<string, { score: string; notes: string }>>({});

  useEffect(() => {
    if (!exam) return;
    const initial: Record<string, { score: string; notes: string }> = {};
    groupStudents.forEach((s: any) => {
      const existing = resultMap[s.id];
      initial[s.id] = {
        score: existing ? String(Number(existing.score)) : '',
        notes: existing?.notes ?? '',
      };
    });
    setScores(initial);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exam?.id]);

  const mutation = useMutation({
    mutationFn: (data: any) => examsApi.submitResults(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['exams', id] });
      qc.invalidateQueries({ queryKey: ['exams'] });
      toast.success('Natijalar muvaffaqiyatli saqlandi');
    },
    onError: (err: any) => {
      const msg = err?.message ?? err?.response?.data?.message;
      toast.error(Array.isArray(msg) ? msg.join(', ') : msg || 'Xatolik yuz berdi');
    },
  });

  const handleSave = () => {
    const maxScore = Number(exam?.maxScore ?? 100);
    const results: any[] = [];
    const invalid: string[] = [];

    groupStudents.forEach((s: any) => {
      const entry = scores[s.id];
      if (!entry?.score && entry?.score !== '0') return; // skip empty
      const val = Number(entry.score);
      if (isNaN(val) || val < 0 || val > maxScore) {
        invalid.push(`${s.firstName} ${s.lastName}`);
        return;
      }
      results.push({ studentId: s.id, score: val, notes: entry.notes || undefined });
    });

    if (invalid.length > 0) {
      toast.error(`Noto'g'ri ball: ${invalid.join(', ')} (0–${maxScore} oralig'ida bo'lishi kerak)`);
      return;
    }
    if (results.length === 0) {
      toast.error("Kamida bitta ball kiriting");
      return;
    }
    mutation.mutate({ results });
  };

  if (isLoading) return <div className="p-8 text-center text-muted-foreground text-sm">Yuklanmoqda...</div>;
  if (isError || !exam) return (
    <div className="p-8 text-center">
      <p className="text-muted-foreground text-sm">Imtihon topilmadi</p>
      <button onClick={() => router.push('/exams')} className="mt-3 text-sm text-primary hover:underline">Orqaga</button>
    </div>
  );

  const stats = exam.stats;
  const hasResults = (exam.results ?? []).length > 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="w-9 h-9 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">{exam.title}</h1>
            <p className="text-sm text-muted-foreground mt-0.5">{exam.group?.name}</p>
          </div>
        </div>
        {can('exam.update') && (
          <button
            onClick={handleSave}
            disabled={mutation.isPending}
            className="flex items-center gap-2 h-10 px-4 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-60 transition-all"
          >
            <Save className="w-4 h-4" />
            {mutation.isPending ? 'Saqlanmoqda...' : 'Natijalarni saqlash'}
          </button>
        )}
      </div>

      {/* Exam info */}
      <div className="glass-card p-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <p className="text-xs text-muted-foreground mb-0.5">Sana</p>
            <p className="text-sm font-medium text-foreground">{formatDate(exam.date)}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-0.5">Vaqt</p>
            <p className="text-sm font-medium text-foreground">
              {exam.startTime && exam.endTime
                ? `${exam.startTime} – ${exam.endTime}`
                : exam.startTime ?? '—'}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-0.5">Maksimal ball</p>
            <p className="text-sm font-medium text-foreground">{Number(exam.maxScore)}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-0.5">Ishtirokchilar</p>
            <p className="text-sm font-medium text-foreground">{groupStudents.length} ta o'quvchi</p>
          </div>
        </div>
        {exam.description && (
          <p className="mt-3 text-sm text-muted-foreground border-t border-white/[0.07] dark:border-white/[0.05] pt-3">{exam.description}</p>
        )}
      </div>

      {/* Stats */}
      {hasResults && stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "O'rtacha ball", value: stats.avg, icon: TrendingUp, color: 'text-blue-500 bg-blue-500/10' },
            { label: 'Eng yuqori', value: stats.max, icon: Trophy, color: 'text-yellow-500 bg-yellow-500/10' },
            { label: "Qatnashuvchilar", value: `${stats.count} ta`, icon: Users, color: 'text-primary bg-primary/10' },
            { label: "O'tish foizi", value: `${stats.passRate}%`, icon: CheckCircle, color: 'text-green-500 bg-green-500/10' },
          ].map(card => (
            <div key={card.label} className="glass-card p-4 flex items-center gap-3">
              <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center shrink-0', card.color)}>
                <card.icon className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{card.label}</p>
                <p className="text-base font-bold text-foreground">{card.value}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Results input table */}
      <div className="glass-card overflow-hidden">
        <div className="px-5 py-3.5 border-b border-white/[0.07] dark:border-white/[0.05] flex items-center gap-2">
          <ClipboardList className="w-4 h-4 text-muted-foreground" />
          <h3 className="text-sm font-semibold text-foreground">Natijalar</h3>
          <span className="text-xs text-muted-foreground ml-auto">Maks: {Number(exam.maxScore)} ball</span>
        </div>

        {groupStudents.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground text-sm">Guruhda o'quvchi yo'q</div>
        ) : (
          <div className="divide-y divide-white/[0.07] dark:divide-white/[0.05]">
            {/* Header */}
            <div className="grid grid-cols-12 px-5 py-2 bg-white/[0.03] dark:bg-white/[0.03]">
              <div className="col-span-1 text-xs font-medium text-muted-foreground">#</div>
              <div className="col-span-4 text-xs font-medium text-muted-foreground">O'quvchi</div>
              <div className="col-span-3 text-xs font-medium text-muted-foreground">Ball</div>
              <div className="col-span-3 text-xs font-medium text-muted-foreground hidden sm:block">Foiz</div>
              <div className="col-span-1 text-xs font-medium text-muted-foreground hidden md:block">O'rin</div>
            </div>

            {groupStudents.map((student: any, idx: number) => {
              const existing = resultMap[student.id];
              const scoreVal = scores[student.id]?.score ?? '';
              const numScore = parseFloat(scoreVal);
              const maxScore = Number(exam.maxScore);
              const pct = !isNaN(numScore) && numScore >= 0
                ? ((numScore / maxScore) * 100).toFixed(1)
                : null;
              const passed = pct !== null && parseFloat(pct) >= 60;

              return (
                <div key={student.id} className="grid grid-cols-12 items-center px-5 py-3 hover:bg-white/[0.04] transition-colors">
                  <div className="col-span-1 text-sm text-muted-foreground">{idx + 1}</div>
                  <div className="col-span-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center text-primary text-xs font-bold shrink-0">
                        {student.firstName?.[0]}{student.lastName?.[0]}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground leading-tight">{student.firstName} {student.lastName}</p>
                        {existing && (
                          <p className="text-xs text-muted-foreground">Kiritilgan</p>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="col-span-3">
                    {can('exam.update') ? (
                      <input
                        type="number"
                        min={0}
                        max={Number(exam.maxScore)}
                        value={scoreVal}
                        onChange={e => setScores(s => ({
                          ...s,
                          [student.id]: { ...s[student.id], score: e.target.value },
                        }))}
                        placeholder="—"
                        className={cn(
                          'w-20 h-8 px-2 rounded-lg border text-sm text-center focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all',
                          pct !== null
                            ? passed
                              ? 'border-green-300 bg-green-500/5'
                              : 'border-red-300 bg-red-500/5'
                            : 'border-input bg-background',
                        )}
                      />
                    ) : (
                      <span className="text-sm font-semibold text-foreground">
                        {existing ? Number(existing.score) : '—'}
                      </span>
                    )}
                  </div>
                  <div className="col-span-3 hidden sm:block">
                    {pct !== null ? (
                      <span className={cn(
                        'text-xs px-2 py-0.5 rounded-full font-medium',
                        passed
                          ? 'bg-green-500/10 text-green-600 dark:text-green-400'
                          : 'bg-red-500/10 text-red-600 dark:text-red-400',
                      )}>
                        {pct}%
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </div>
                  <div className="col-span-1 hidden md:block">
                    {existing?.rank ? (
                      <span className={cn(
                        'text-xs font-bold',
                        existing.rank === 1 ? 'text-yellow-500' :
                        existing.rank === 2 ? 'text-slate-400' :
                        existing.rank === 3 ? 'text-amber-600' : 'text-muted-foreground',
                      )}>
                        #{existing.rank}
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {can('exam.update') && groupStudents.length > 0 && (
          <div className="px-5 py-3.5 border-t border-white/[0.07] dark:border-white/[0.05] flex justify-end">
            <button
              onClick={handleSave}
              disabled={mutation.isPending}
              className="flex items-center gap-2 h-9 px-4 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-60 transition-all"
            >
              <Save className="w-4 h-4" />
              {mutation.isPending ? 'Saqlanmoqda...' : 'Saqlash'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
