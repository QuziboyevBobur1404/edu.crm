'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Save } from 'lucide-react';
import { toast } from 'sonner';
import { examsApi, groupsApi } from '@/lib/api/index';

export default function NewExamPage() {
  const router = useRouter();
  const qc = useQueryClient();

  const [form, setForm] = useState({
    title: '',
    groupId: '',
    maxScore: '100',
    date: '',
    startTime: '',
    endTime: '',
    description: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { data: groupsData } = useQuery({
    queryKey: ['groups', { limit: 100 }],
    queryFn: () => groupsApi.getAll({ limit: 100 }) as any,
  });
  const groups: any[] = (groupsData as any)?.data ?? [];

  const mutation = useMutation({
    mutationFn: (data: any) => examsApi.create(data),
    onSuccess: (res: any) => {
      qc.invalidateQueries({ queryKey: ['exams'] });
      toast.success('Imtihon muvaffaqiyatli yaratildi');
      const id = res?.id ?? res?.data?.id;
      router.push(id ? `/exams/${id}` : '/exams');
    },
    onError: (err: any) => {
      const msg = err?.message ?? err?.response?.data?.message;
      toast.error(Array.isArray(msg) ? msg.join(', ') : msg || 'Xatolik yuz berdi');
    },
  });

  const set = (field: string, value: string) => {
    setForm(f => ({ ...f, [field]: value }));
    setErrors(e => ({ ...e, [field]: '' }));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = 'Sarlavha kiritish shart';
    if (!form.groupId) e.groupId = 'Guruh tanlang';
    if (!form.maxScore || Number(form.maxScore) < 1) e.maxScore = "Maksimal ball kiritish shart (min 1)";
    if (!form.date) e.date = 'Sana kiritish shart';
    if (form.startTime && form.endTime && form.startTime >= form.endTime)
      e.endTime = "Tugash vaqti boshlanishdan keyin bo'lishi kerak";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    mutation.mutate({
      title: form.title.trim(),
      groupId: form.groupId,
      maxScore: Number(form.maxScore),
      date: form.date,
      startTime: form.startTime || undefined,
      endTime: form.endTime || undefined,
      description: form.description.trim() || undefined,
    });
  };

  const inp = (err?: string) =>
    `w-full h-10 px-3 rounded-xl border ${err ? 'border-destructive' : 'border-input'} bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all`;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.back()}
          className="w-9 h-9 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Yangi imtihon</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Imtihon ma'lumotlarini to'ldiring</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="glass-card p-6 space-y-5">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">
            Sarlavha <span className="text-destructive">*</span>
          </label>
          <input
            value={form.title}
            onChange={e => set('title', e.target.value)}
            placeholder="Oylik test #1"
            className={inp(errors.title)}
          />
          {errors.title && <p className="text-xs text-destructive mt-1">{errors.title}</p>}
        </div>

        {/* Group */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">
            Guruh <span className="text-destructive">*</span>
          </label>
          <select
            value={form.groupId}
            onChange={e => set('groupId', e.target.value)}
            className={inp(errors.groupId)}
          >
            <option value="">Guruh tanlang</option>
            {groups.map((g: any) => (
              <option key={g.id} value={g.id}>{g.name}</option>
            ))}
          </select>
          {errors.groupId && <p className="text-xs text-destructive mt-1">{errors.groupId}</p>}
        </div>

        {/* Max score & Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Maksimal ball <span className="text-destructive">*</span>
            </label>
            <input
              type="number"
              min={1}
              value={form.maxScore}
              onChange={e => set('maxScore', e.target.value)}
              placeholder="100"
              className={inp(errors.maxScore)}
            />
            {errors.maxScore && <p className="text-xs text-destructive mt-1">{errors.maxScore}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Sana <span className="text-destructive">*</span>
            </label>
            <input
              type="date"
              value={form.date}
              onChange={e => set('date', e.target.value)}
              className={inp(errors.date)}
            />
            {errors.date && <p className="text-xs text-destructive mt-1">{errors.date}</p>}
          </div>
        </div>

        {/* Start & End time */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Boshlanish vaqti</label>
            <input
              type="time"
              value={form.startTime}
              onChange={e => set('startTime', e.target.value)}
              className={inp()}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Tugash vaqti</label>
            <input
              type="time"
              value={form.endTime}
              onChange={e => set('endTime', e.target.value)}
              className={inp(errors.endTime)}
            />
            {errors.endTime && <p className="text-xs text-destructive mt-1">{errors.endTime}</p>}
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Izoh</label>
          <textarea
            value={form.description}
            onChange={e => set('description', e.target.value)}
            rows={3}
            placeholder="Imtihon haqida qo'shimcha ma'lumot..."
            className="w-full px-3 py-2.5 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all resize-none"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => router.back()}
            className="h-10 px-4 rounded-xl border border-border text-sm font-medium text-foreground hover:bg-muted transition-all"
          >
            Bekor qilish
          </button>
          <button
            type="submit"
            disabled={mutation.isPending}
            className="flex items-center gap-2 h-10 px-5 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-60 disabled:cursor-not-allowed transition-all"
          >
            <Save className="w-4 h-4" />
            {mutation.isPending ? 'Yaratilmoqda...' : 'Yaratish'}
          </button>
        </div>
      </form>
    </div>
  );
}
