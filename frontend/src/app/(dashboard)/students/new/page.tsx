'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Save } from 'lucide-react';
import { toast } from 'sonner';
import { studentsApi } from '@/lib/api/index';

export default function NewStudentPage() {
  const router = useRouter();
  const qc = useQueryClient();

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    parentPhone: '',
    address: '',
    birthDate: '',
    gender: 'MALE',
    notes: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const mutation = useMutation({
    mutationFn: (data: any) => studentsApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['students'] });
      toast.success("O'quvchi muvaffaqiyatli qo'shildi");
      router.push('/students');
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.message;
      if (Array.isArray(msg)) {
        const errs: Record<string, string> = {};
        msg.forEach((m: string) => {
          if (m.includes('phone') || m.includes('telefon')) errs.phone = m;
          else if (m.includes('firstName')) errs.firstName = m;
          else if (m.includes('lastName')) errs.lastName = m;
        });
        setErrors(errs);
      } else {
        toast.error(msg || 'Xatolik yuz berdi');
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
    if (!form.phone.trim()) e.phone = 'Telefon kiritish shart';
    else if (!/^\+998[0-9]{9}$/.test(form.phone)) e.phone = "+998XXXXXXXXX formatida bo'lishi kerak";
    if (form.parentPhone && !/^\+998[0-9]{9}$/.test(form.parentPhone)) {
      e.parentPhone = "+998XXXXXXXXX formatida bo'lishi kerak";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const data: any = { ...form };
    if (!data.parentPhone) delete data.parentPhone;
    if (!data.address) delete data.address;
    if (!data.birthDate) delete data.birthDate;
    if (!data.notes) delete data.notes;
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
          <h1 className="text-2xl font-bold text-foreground">Yangi o'quvchi</h1>
          <p className="text-sm text-muted-foreground mt-0.5">O'quvchi ma'lumotlarini to'ldiring</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="glass-card p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Ism <span className="text-destructive">*</span></label>
            <input
              value={form.firstName}
              onChange={e => set('firstName', e.target.value)}
              placeholder="Jasur"
              className={`w-full h-10 px-3 rounded-xl border ${errors.firstName ? 'border-destructive' : 'border-input'} bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all`}
            />
            {errors.firstName && <p className="text-xs text-destructive mt-1">{errors.firstName}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Familiya <span className="text-destructive">*</span></label>
            <input
              value={form.lastName}
              onChange={e => set('lastName', e.target.value)}
              placeholder="Toshmatov"
              className={`w-full h-10 px-3 rounded-xl border ${errors.lastName ? 'border-destructive' : 'border-input'} bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all`}
            />
            {errors.lastName && <p className="text-xs text-destructive mt-1">{errors.lastName}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Telefon <span className="text-destructive">*</span></label>
            <input
              value={form.phone}
              onChange={e => set('phone', e.target.value)}
              placeholder="+998901234567"
              className={`w-full h-10 px-3 rounded-xl border ${errors.phone ? 'border-destructive' : 'border-input'} bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all`}
            />
            {errors.phone && <p className="text-xs text-destructive mt-1">{errors.phone}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Ota-ona telefoni</label>
            <input
              value={form.parentPhone}
              onChange={e => set('parentPhone', e.target.value)}
              placeholder="+998901234568"
              className={`w-full h-10 px-3 rounded-xl border ${errors.parentPhone ? 'border-destructive' : 'border-input'} bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all`}
            />
            {errors.parentPhone && <p className="text-xs text-destructive mt-1">{errors.parentPhone}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Jinsi <span className="text-destructive">*</span></label>
            <select
              value={form.gender}
              onChange={e => set('gender', e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
            >
              <option value="MALE">Erkak</option>
              <option value="FEMALE">Ayol</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Tug'ilgan sana</label>
            <input
              type="date"
              value={form.birthDate}
              onChange={e => set('birthDate', e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Manzil</label>
          <input
            value={form.address}
            onChange={e => set('address', e.target.value)}
            placeholder="Shahar, tuman, ko'cha..."
            className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Izoh</label>
          <textarea
            value={form.notes}
            onChange={e => set('notes', e.target.value)}
            rows={3}
            placeholder="Qo'shimcha ma'lumotlar..."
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
