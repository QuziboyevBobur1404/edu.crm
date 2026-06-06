'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Save } from 'lucide-react';
import { toast } from 'sonner';
import { teachersApi } from '@/lib/api/index';

export default function EditTeacherPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['teachers', id],
    queryFn: () => teachersApi.getOne(id) as any,
  });

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    speciality: '',
    bio: '',
    salary: '',
    isActive: true,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const t = (data as any)?.data ?? data;
    if (!t) return;
    setForm({
      firstName: t.user?.firstName || '',
      lastName: t.user?.lastName || '',
      phone: t.user?.phone || '',
      speciality: t.speciality || '',
      bio: t.bio || '',
      salary: t.salary != null ? String(t.salary) : '',
      isActive: t.user?.isActive ?? true,
    });
  }, [data]);

  const mutation = useMutation({
    mutationFn: (d: any) => teachersApi.update(id, d),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['teachers'] });
      toast.success("O'qituvchi ma'lumotlari yangilandi");
      router.push(`/teachers/${id}`);
    },
    onError: (err: any) => {
      const msg = err?.message || err?.response?.data?.message;
      if (Array.isArray(msg)) {
        const errs: Record<string, string> = {};
        msg.forEach((m: string) => {
          if (m.includes('phone') || m.includes('telefon')) errs.phone = m;
        });
        setErrors(errs);
      } else {
        toast.error(typeof msg === 'string' ? msg : 'Xatolik yuz berdi');
      }
    },
  });

  const set = (field: string, value: any) => {
    setForm(f => ({ ...f, [field]: value }));
    setErrors(e => ({ ...e, [field]: '' }));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.firstName.trim()) e.firstName = 'Ism kiritish shart';
    if (!form.lastName.trim()) e.lastName = 'Familiya kiritish shart';
    if (form.phone && !/^\+998[0-9]{9}$/.test(form.phone)) {
      e.phone = "+998XXXXXXXXX formatida bo'lishi kerak";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const d: any = {
      firstName: form.firstName,
      lastName: form.lastName,
      isActive: form.isActive,
    };
    if (form.phone) d.phone = form.phone;
    if (form.speciality) d.speciality = form.speciality;
    if (form.bio) d.bio = form.bio;
    if (form.salary) d.salary = Number(form.salary);
    mutation.mutate(d);
  };

  if (isLoading) {
    return <div className="p-8 text-center text-muted-foreground text-sm">Yuklanmoqda...</div>;
  }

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
          <h1 className="text-2xl font-bold text-foreground">O'qituvchini tahrirlash</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{form.firstName} {form.lastName}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="glass-card p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Ism <span className="text-destructive">*</span></label>
            <input
              value={form.firstName}
              onChange={e => set('firstName', e.target.value)}
              className={`w-full h-10 px-3 rounded-xl border ${errors.firstName ? 'border-destructive' : 'border-input'} bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all`}
            />
            {errors.firstName && <p className="text-xs text-destructive mt-1">{errors.firstName}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Familiya <span className="text-destructive">*</span></label>
            <input
              value={form.lastName}
              onChange={e => set('lastName', e.target.value)}
              className={`w-full h-10 px-3 rounded-xl border ${errors.lastName ? 'border-destructive' : 'border-input'} bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all`}
            />
            {errors.lastName && <p className="text-xs text-destructive mt-1">{errors.lastName}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Telefon</label>
            <input
              value={form.phone}
              onChange={e => set('phone', e.target.value)}
              placeholder="+998901234567"
              className={`w-full h-10 px-3 rounded-xl border ${errors.phone ? 'border-destructive' : 'border-input'} bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all`}
            />
            {errors.phone && <p className="text-xs text-destructive mt-1">{errors.phone}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Mutaxassislik</label>
            <input
              value={form.speciality}
              onChange={e => set('speciality', e.target.value)}
              placeholder="IELTS, Speaking"
              className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Maosh (so'm)</label>
            <input
              type="number"
              value={form.salary}
              onChange={e => set('salary', e.target.value)}
              placeholder="3000000"
              min="0"
              className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Holat</label>
            <select
              value={form.isActive ? 'true' : 'false'}
              onChange={e => set('isActive', e.target.value === 'true')}
              className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
            >
              <option value="true">Faol</option>
              <option value="false">Bloklangan</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Bio</label>
          <textarea
            value={form.bio}
            onChange={e => set('bio', e.target.value)}
            rows={3}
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
            {mutation.isPending ? 'Saqlanmoqda...' : 'Saqlash'}
          </button>
        </div>
      </form>
    </div>
  );
}
