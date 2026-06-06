'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Save, Plus, Trash2, UserPlus, X } from 'lucide-react';
import { toast } from 'sonner';
import { groupsApi, teachersApi, studentsApi } from '@/lib/api/index';
import { useAuthStore } from '@/store/auth.store';

const DAYS = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];

export default function EditGroupPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();
  const { can } = useAuthStore();

  const { data: groupData, isLoading } = useQuery({
    queryKey: ['groups', id],
    queryFn: () => groupsApi.getOne(id) as any,
  });
  const { data: teachersData } = useQuery({
    queryKey: ['teachers-list'],
    queryFn: () => teachersApi.getAll({ limit: 100 }) as any,
  });
  const { data: allStudentsData } = useQuery({
    queryKey: ['students-all'],
    queryFn: () => studentsApi.getAll({ limit: 100, status: 'ACTIVE' }) as any,
  });

  const [form, setForm] = useState({ name: '', teacherId: '', capacity: '15', roomNumber: '', isActive: true });
  const [schedules, setSchedules] = useState<{ dayOfWeek: number; startTime: string; endTime: string }[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [addStudentId, setAddStudentId] = useState('');

  useEffect(() => {
    const g = (groupData as any)?.data ?? groupData;
    if (!g) return;
    setForm({
      name: g.name || '',
      teacherId: g.teacherId || '',
      capacity: String(g.capacity || 15),
      roomNumber: g.roomNumber || '',
      isActive: g.isActive ?? true,
    });
    setSchedules((g.schedules || []).map((s: any) => ({
      dayOfWeek: s.dayOfWeek,
      startTime: s.startTime,
      endTime: s.endTime,
    })));
  }, [groupData]);

  const teachers = (teachersData as any)?.data || [];
  const allStudents = (allStudentsData as any)?.data || [];
  const g = (groupData as any)?.data ?? groupData;
  const currentStudentIds = new Set((g?.students || []).map((gs: any) => gs.student?.id).filter(Boolean));
  const availableStudents = allStudents.filter((s: any) => !currentStudentIds.has(s.id));

  const updateMutation = useMutation({
    mutationFn: async (data: any) => {
      await groupsApi.update(id, data);
      await groupsApi.setSchedules(id, schedules);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['groups'] });
      toast.success("Guruh ma'lumotlari yangilandi");
      router.push(`/groups/${id}`);
    },
    onError: (err: any) => toast.error(err?.message || 'Xatolik yuz berdi'),
  });

  const addStudentMutation = useMutation({
    mutationFn: (studentId: string) => groupsApi.addStudents(id, { studentIds: [studentId] }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['groups', id] });
      qc.invalidateQueries({ queryKey: ['students-all'] });
      setAddStudentId('');
      toast.success("O'quvchi guruhga qo'shildi");
    },
    onError: (err: any) => toast.error(err?.message || 'Xatolik yuz berdi'),
  });

  const removeStudentMutation = useMutation({
    mutationFn: (studentId: string) => groupsApi.removeStudent(id, studentId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['groups', id] });
      toast.success("O'quvchi guruhdan chiqarildi");
    },
    onError: (err: any) => toast.error(err?.message || 'Xatolik yuz berdi'),
  });

  const set = (field: string, value: any) => {
    setForm(f => ({ ...f, [field]: value }));
    setErrors(e => ({ ...e, [field]: '' }));
  };

  const addSchedule = () => setSchedules(s => [...s, { dayOfWeek: 1, startTime: '09:00', endTime: '11:00' }]);
  const removeSchedule = (i: number) => setSchedules(s => s.filter((_, idx) => idx !== i));
  const setScheduleField = (i: number, field: string, value: any) =>
    setSchedules(s => s.map((item, idx) => idx === i ? { ...item, [field]: field === 'dayOfWeek' ? Number(value) : value } : item));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Guruh nomi kiritish shart';
    if (!form.teacherId) e.teacherId = "O'qituvchi tanlash shart";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const data: any = { name: form.name, teacherId: form.teacherId, isActive: form.isActive };
    if (form.capacity) data.capacity = Number(form.capacity);
    if (form.roomNumber !== undefined) data.roomNumber = form.roomNumber;
    updateMutation.mutate(data);
  };

  if (isLoading) return <div className="p-8 text-center text-muted-foreground text-sm">Yuklanmoqda...</div>;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => router.back()} className="w-9 h-9 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-all">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Guruhni tahrirlash</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{form.name}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Asosiy */}
        <div className="glass-card p-6 space-y-4">
          <h2 className="text-sm font-semibold text-foreground">Asosiy ma'lumotlar</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Guruh nomi <span className="text-destructive">*</span></label>
              <input value={form.name} onChange={e => set('name', e.target.value)}
                className={`w-full h-10 px-3 rounded-xl border ${errors.name ? 'border-destructive' : 'border-input'} bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all`} />
              {errors.name && <p className="text-xs text-destructive mt-1">{errors.name}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">O'qituvchi <span className="text-destructive">*</span></label>
              <select value={form.teacherId} onChange={e => set('teacherId', e.target.value)}
                className={`w-full h-10 px-3 rounded-xl border ${errors.teacherId ? 'border-destructive' : 'border-input'} bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all`}>
                <option value="">— Tanlang —</option>
                {teachers.map((t: any) => (
                  <option key={t.id} value={t.id}>{t.user?.firstName} {t.user?.lastName}</option>
                ))}
              </select>
              {errors.teacherId && <p className="text-xs text-destructive mt-1">{errors.teacherId}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Sig'im</label>
              <input type="number" min="1" max="50" value={form.capacity} onChange={e => set('capacity', e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Xona</label>
              <input value={form.roomNumber} onChange={e => set('roomNumber', e.target.value)} placeholder="101"
                className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Holat</label>
              <select value={form.isActive ? 'true' : 'false'} onChange={e => set('isActive', e.target.value === 'true')}
                className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all">
                <option value="true">Faol</option>
                <option value="false">Nofaol</option>
              </select>
            </div>
          </div>
        </div>

        {/* Jadval */}
        <div className="glass-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">Dars jadvali</h2>
            <button type="button" onClick={addSchedule}
              className="flex items-center gap-1.5 text-xs text-primary hover:text-primary/80 font-medium transition-colors">
              <Plus className="w-3.5 h-3.5" /> Qo'shish
            </button>
          </div>
          {schedules.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-3">Jadval yo'q</p>
          ) : (
            <div className="space-y-3">
              {schedules.map((s, i) => (
                <div key={i} className="flex items-center gap-3 flex-wrap">
                  <select value={s.dayOfWeek} onChange={e => setScheduleField(i, 'dayOfWeek', e.target.value)}
                    className="h-9 px-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all flex-1 min-w-32">
                    {DAYS.map((d, idx) => <option key={idx} value={idx}>{d}</option>)}
                  </select>
                  <input type="time" value={s.startTime} onChange={e => setScheduleField(i, 'startTime', e.target.value)}
                    className="h-9 px-2 rounded-lg border border-input bg-background text-sm w-28" />
                  <span className="text-muted-foreground">—</span>
                  <input type="time" value={s.endTime} onChange={e => setScheduleField(i, 'endTime', e.target.value)}
                    className="h-9 px-2 rounded-lg border border-input bg-background text-sm w-28" />
                  <button type="button" onClick={() => removeSchedule(i)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* O'quvchilar */}
        {can('group.update') && (
          <div className="glass-card p-6 space-y-4">
            <h2 className="text-sm font-semibold text-foreground">O'quvchilar boshqaruvi</h2>

            {/* O'quvchi qo'shish */}
            <div className="flex gap-2">
              <select value={addStudentId} onChange={e => setAddStudentId(e.target.value)}
                className="flex-1 h-10 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all">
                <option value="">— O'quvchi tanlang —</option>
                {availableStudents.map((s: any) => (
                  <option key={s.id} value={s.id}>{s.firstName} {s.lastName} — {s.phone}</option>
                ))}
              </select>
              <button type="button"
                onClick={() => { if (addStudentId) addStudentMutation.mutate(addStudentId); }}
                disabled={!addStudentId || addStudentMutation.isPending}
                className="flex items-center gap-1.5 h-10 px-4 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-50 transition-all">
                <UserPlus className="w-4 h-4" />
                {addStudentMutation.isPending ? '...' : "Qo'shish"}
              </button>
            </div>

            {/* Joriy o'quvchilar */}
            {g?.students?.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">Guruhda ({g.students.length} ta):</p>
                {g.students.map((gs: any) => {
                  const s = gs.student;
                  if (!s) return null;
                  return (
                    <div key={s.id} className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.04] dark:bg-white/[0.04] border border-white/[0.07]">
                      <span className="text-sm text-foreground">{s.firstName} {s.lastName}</span>
                      <button type="button"
                        onClick={() => { if (confirm('Chiqarishni tasdiqlaysizmi?')) removeStudentMutation.mutate(s.id); }}
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <div className="flex items-center justify-end gap-3">
          <button type="button" onClick={() => router.back()}
            className="h-10 px-4 rounded-xl border border-border text-sm font-medium text-foreground hover:bg-muted transition-all">
            Bekor qilish
          </button>
          <button type="submit" disabled={updateMutation.isPending}
            className="flex items-center gap-2 h-10 px-5 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-60 transition-all">
            <Save className="w-4 h-4" />
            {updateMutation.isPending ? 'Saqlanmoqda...' : 'Saqlash'}
          </button>
        </div>
      </form>
    </div>
  );
}
