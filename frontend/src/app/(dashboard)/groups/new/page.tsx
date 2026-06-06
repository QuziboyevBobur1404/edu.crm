'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Save, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { groupsApi, coursesApi, teachersApi } from '@/lib/api/index';

const DAYS = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];

export default function NewGroupPage() {
  const router = useRouter();
  const qc = useQueryClient();

  const [form, setForm] = useState({
    name: '', courseId: '', teacherId: '',
    capacity: '15', roomNumber: '', startDate: '', endDate: '',
  });
  const [schedules, setSchedules] = useState<{ dayOfWeek: number; startTime: string; endTime: string }[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { data: coursesData } = useQuery({
    queryKey: ['courses-list'],
    queryFn: () => coursesApi.getAll({ limit: 100 }) as any,
  });
  const { data: teachersData } = useQuery({
    queryKey: ['teachers-list'],
    queryFn: () => teachersApi.getAll({ limit: 100 }) as any,
  });

  const courses = (coursesData as any)?.data || (Array.isArray(coursesData) ? coursesData : []);
  const teachers = (teachersData as any)?.data || (Array.isArray(teachersData) ? teachersData : []);

  const mutation = useMutation({
    mutationFn: async (data: any) => {
      const group = await groupsApi.create(data) as any;
      const groupId = group?.id || group?.data?.id;
      if (schedules.length > 0 && groupId) {
        await groupsApi.setSchedules(groupId, schedules);
      }
      return group;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['groups'] });
      toast.success('Guruh muvaffaqiyatli yaratildi');
      router.push('/groups');
    },
    onError: (err: any) => {
      const msg = err?.message;
      toast.error(typeof msg === 'string' ? msg : 'Xatolik yuz berdi');
    },
  });

  const set = (field: string, value: string) => {
    setForm(f => ({ ...f, [field]: value }));
    setErrors(e => ({ ...e, [field]: '' }));
  };

  const addSchedule = () => {
    setSchedules(s => [...s, { dayOfWeek: 1, startTime: '09:00', endTime: '11:00' }]);
  };
  const removeSchedule = (i: number) => setSchedules(s => s.filter((_, idx) => idx !== i));
  const setSchedule = (i: number, field: string, value: any) => {
    setSchedules(s => s.map((item, idx) => idx === i ? { ...item, [field]: field === 'dayOfWeek' ? Number(value) : value } : item));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Guruh nomi kiritish shart';
    if (!form.courseId) e.courseId = 'Kurs tanlash shart';
    if (!form.teacherId) e.teacherId = "O'qituvchi tanlash shart";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const data: any = { name: form.name, courseId: form.courseId, teacherId: form.teacherId };
    if (form.capacity) data.capacity = Number(form.capacity);
    if (form.roomNumber) data.roomNumber = form.roomNumber;
    if (form.startDate) data.startDate = form.startDate;
    if (form.endDate) data.endDate = form.endDate;
    mutation.mutate(data);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => router.back()} className="w-9 h-9 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-all">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Yangi guruh</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Guruh ma'lumotlarini to'ldiring</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Asosiy ma'lumotlar */}
        <div className="glass-card p-6 space-y-4">
          <h2 className="text-sm font-semibold text-foreground">Asosiy ma'lumotlar</h2>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Guruh nomi <span className="text-destructive">*</span></label>
            <input
              value={form.name}
              onChange={e => set('name', e.target.value)}
              placeholder="IELTS Beginner N1"
              className={`w-full h-10 px-3 rounded-xl border ${errors.name ? 'border-destructive' : 'border-input'} bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all`}
            />
            {errors.name && <p className="text-xs text-destructive mt-1">{errors.name}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Kurs <span className="text-destructive">*</span></label>
              <select
                value={form.courseId}
                onChange={e => set('courseId', e.target.value)}
                className={`w-full h-10 px-3 rounded-xl border ${errors.courseId ? 'border-destructive' : 'border-input'} bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all`}
              >
                <option value="">— Kurs tanlang —</option>
                {courses.map((c: any) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              {errors.courseId && <p className="text-xs text-destructive mt-1">{errors.courseId}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">O'qituvchi <span className="text-destructive">*</span></label>
              <select
                value={form.teacherId}
                onChange={e => set('teacherId', e.target.value)}
                className={`w-full h-10 px-3 rounded-xl border ${errors.teacherId ? 'border-destructive' : 'border-input'} bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all`}
              >
                <option value="">— O'qituvchi tanlang —</option>
                {teachers.map((t: any) => (
                  <option key={t.id} value={t.id}>{t.user?.firstName} {t.user?.lastName}</option>
                ))}
              </select>
              {errors.teacherId && <p className="text-xs text-destructive mt-1">{errors.teacherId}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Sig'im (o'quvchilar soni)</label>
              <input
                type="number" min="1" max="50"
                value={form.capacity}
                onChange={e => set('capacity', e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Xona raqami</label>
              <input
                value={form.roomNumber}
                onChange={e => set('roomNumber', e.target.value)}
                placeholder="101"
                className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Boshlanish sanasi</label>
              <input type="date" value={form.startDate} onChange={e => set('startDate', e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Tugash sanasi</label>
              <input type="date" value={form.endDate} onChange={e => set('endDate', e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all" />
            </div>
          </div>
        </div>

        {/* Dars jadvali */}
        <div className="glass-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">Dars jadvali</h2>
            <button type="button" onClick={addSchedule}
              className="flex items-center gap-1.5 text-xs text-primary hover:text-primary/80 font-medium transition-colors">
              <Plus className="w-3.5 h-3.5" /> Qo'shish
            </button>
          </div>

          {schedules.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-3">Jadval qo'shilmagan</p>
          ) : (
            <div className="space-y-3">
              {schedules.map((s, i) => (
                <div key={i} className="flex items-center gap-3 flex-wrap">
                  <select
                    value={s.dayOfWeek}
                    onChange={e => setSchedule(i, 'dayOfWeek', e.target.value)}
                    className="h-9 px-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all flex-1 min-w-32"
                  >
                    {DAYS.map((d, idx) => <option key={idx} value={idx}>{d}</option>)}
                  </select>
                  <input type="time" value={s.startTime} onChange={e => setSchedule(i, 'startTime', e.target.value)}
                    className="h-9 px-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all w-28" />
                  <span className="text-muted-foreground text-sm">—</span>
                  <input type="time" value={s.endTime} onChange={e => setSchedule(i, 'endTime', e.target.value)}
                    className="h-9 px-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all w-28" />
                  <button type="button" onClick={() => removeSchedule(i)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3">
          <button type="button" onClick={() => router.back()}
            className="h-10 px-4 rounded-xl border border-border text-sm font-medium text-foreground hover:bg-muted transition-all">
            Bekor qilish
          </button>
          <button type="submit" disabled={mutation.isPending}
            className="flex items-center gap-2 h-10 px-5 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-60 disabled:cursor-not-allowed transition-all">
            <Save className="w-4 h-4" />
            {mutation.isPending ? 'Yaratilmoqda...' : 'Yaratish'}
          </button>
        </div>
      </form>
    </div>
  );
}
