'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Save } from 'lucide-react';
import { toast } from 'sonner';
import { teachersApi } from '@/lib/api/index';

export default function NewTeacherPage() {
  const router = useRouter();
  const qc = useQueryClient();

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    phone: '',
    speciality: '',
    bio: '',
    salary: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const mutation = useMutation({
    mutationFn: (data: any) => teachersApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['teachers'] });
      toast.success("O'qituvchi muvaffaqiyatli qo'shildi");
      router.push('/teachers');
    },
    onError: (err: any) => {
      const msg = err?.message || err?.response?.data?.message;
      if (Array.isArray(msg)) {
        const errs: Record<string, string> = {};
        msg.forEach((m: string) => {
          if (m.includes('email')) errs.email = m;
          else if (m.includes('phone') || m.includes('telefon')) errs.phone = m;
          else if (m.includes('password')) errs.password = m;
          else if (m.includes('firstName')) errs.firstName = m;
          else if (m.includes('lastName')) errs.lastName = m;
        });
        setErrors(errs);
      } else {
        toast.error(typeof msg === 'string' ? msg : 'Xatolik yuz berdi');
      }
    },
  });

  const set = (field: string, value: string) => {
    setForm(f => ({ ...f, [field]: value }));
    setErrors(e => ({ ...e, [field]: '' }));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.firstName.trim()) e.firstName = 'Ism kiritish shart';
    if (!form.lastName.trim()) e.lastName = 'Familiya kiritish shart';
    if (!form.email.trim()) e.email = 'Email kiritish shart';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "To'g'ri email kiriting";
    if (!form.password.trim()) e.password = 'Parol kiritish shart';
    else if (form.password.length < 6) e.password = "Parol kamida 6 ta belgi bo'lishi kerak";
    if (form.phone && !/^\+998[0-9]{9}$/.test(form.phone)) {
      e.phone = "+998XXXXXXXXX formatida bo'lishi kerak";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const data: any = {
      firstName: form.firstName,
      lastName: form.lastName,
      email: form.email,
      password: form.password,
    };
    if (form.phone) data.phone = form.phone;
    if (form.speciality) data.speciality = form.speciality;
    if (form.bio) data.bio = form.bio;
    if (form.salary) data.salary = Number(form.salary);
    mutation.mutate(data);
  };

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
          <h1 className="text-2xl font-bold text-foreground">Yangi o'qituvchi</h1>
          <p className="text-sm text-muted-foreground mt-0.5">O'qituvchi ma'lumotlarini to'ldiring</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="glass-card p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Ism <span className="text-destructive">*</span></label>
            <input
              value={form.firstName}
              onChange={e => set('firstName', e.target.value)}
              placeholder="Akbar"
              className={`w-full h-10 px-3 rounded-xl border ${errors.firstName ? 'border-destructive' : 'border-input'} bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all`}
            />
            {errors.firstName && <p className="text-xs text-destructive mt-1">{errors.firstName}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Familiya <span className="text-destructive">*</span></label>
            <input
              value={form.lastName}
              onChange={e => set('lastName', e.target.value)}
              placeholder="Rahimov"
              className={`w-full h-10 px-3 rounded-xl border ${errors.lastName ? 'border-destructive' : 'border-input'} bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all`}
            />
            {errors.lastName && <p className="text-xs text-destructive mt-1">{errors.lastName}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Email <span className="text-destructive">*</span></label>
            <input
              type="email"
              value={form.email}
              onChange={e => set('email', e.target.value)}
              placeholder="akbar@educrm.uz"
              className={`w-full h-10 px-3 rounded-xl border ${errors.email ? 'border-destructive' : 'border-input'} bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all`}
            />
            {errors.email && <p className="text-xs text-destructive mt-1">{errors.email}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Parol <span className="text-destructive">*</span></label>
            <input
              type="password"
              value={form.password}
              onChange={e => set('password', e.target.value)}
              placeholder="Kamida 6 belgi"
              className={`w-full h-10 px-3 rounded-xl border ${errors.password ? 'border-destructive' : 'border-input'} bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all`}
            />
            {errors.password && <p className="text-xs text-destructive mt-1">{errors.password}</p>}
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
          <label className="block text-sm font-medium text-foreground mb-1.5">Bio</label>
          <textarea
            value={form.bio}
            onChange={e => set('bio', e.target.value)}
            rows={3}
            placeholder="O'qituvchi haqida qisqacha..."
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
