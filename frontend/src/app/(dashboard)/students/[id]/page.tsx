'use client';

import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Pencil, Phone, MapPin, Calendar, Users, CreditCard, Plus } from 'lucide-react';
import { studentsApi } from '@/lib/api/index';
import { formatDate, formatCurrency } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth.store';
import { useState } from 'react';
import AddPaymentModal from '../../payments/AddPaymentModal';

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  ACTIVE:   { label: 'Faol',        color: 'bg-green-500/10 text-green-600 dark:text-green-400' },
  INACTIVE: { label: 'Nofaol',      color: 'bg-red-500/10 text-red-600 dark:text-red-400' },
  FROZEN:   { label: 'Muzlatilgan', color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400' },
};

const GENDER_LABELS: Record<string, string> = { MALE: 'Erkak', FEMALE: 'Ayol' };

const PAYMENT_STATUS: Record<string, { label: string; color: string }> = {
  PAID:    { label: "To'langan",       color: 'bg-green-500/10 text-green-600 dark:text-green-400' },
  PENDING: { label: 'Kutilmoqda',      color: 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400' },
  OVERDUE: { label: "Muddati o'tgan",  color: 'bg-red-500/10 text-red-600 dark:text-red-400' },
};

const MONTHS = ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyn', 'Iyl', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'];

export default function StudentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { can } = useAuthStore();
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const { data: student, isLoading, isError } = useQuery({
    queryKey: ['students', id],
    queryFn: () => studentsApi.getOne(id) as any,
  });

  const { data: paymentsData } = useQuery({
    queryKey: ['students', id, 'payments'],
    queryFn: () => studentsApi.getPayments(id) as any,
    enabled: !!id,
  });

  if (isLoading) {
    return <div className="p-8 text-center text-muted-foreground text-sm">Yuklanmoqda...</div>;
  }

  if (isError || !student) {
    return (
      <div className="p-8 text-center">
        <p className="text-muted-foreground text-sm">O'quvchi topilmadi</p>
        <button onClick={() => router.push('/students')} className="mt-3 text-sm text-primary hover:underline">
          Orqaga qaytish
        </button>
      </div>
    );
  }

  const s = (student as any)?.data ?? student;
  const payments: any[] = Array.isArray(paymentsData) ? paymentsData : ((paymentsData as any)?.data ?? []);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {showPaymentModal && (
        <AddPaymentModal defaultStudentId={id} onClose={() => setShowPaymentModal(false)} />
      )}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="w-9 h-9 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">{s.firstName} {s.lastName}</h1>
            <p className="text-sm text-muted-foreground mt-0.5">O'quvchi profili</p>
          </div>
        </div>
        {can('student.update') && (
          <button
            onClick={() => router.push(`/students/${id}/edit`)}
            className="flex items-center gap-2 h-10 px-4 rounded-xl border border-border text-sm font-medium text-foreground hover:bg-muted transition-all"
          >
            <Pencil className="w-4 h-4" />
            Tahrirlash
          </button>
        )}
      </div>

      <div className="glass-card p-6 space-y-5">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary text-xl font-bold shrink-0">
            {s.avatar ? (
              <img src={s.avatar} className="w-16 h-16 rounded-2xl object-cover" alt="" />
            ) : (
              `${s.firstName?.[0]}${s.lastName?.[0]}`
            )}
          </div>
          <div>
            <h2 className="text-lg font-semibold text-foreground">{s.firstName} {s.lastName}</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_LABELS[s.status]?.color}`}>
                {STATUS_LABELS[s.status]?.label}
              </span>
              <span className="text-xs text-muted-foreground">{GENDER_LABELS[s.gender]}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.04] dark:bg-white/[0.04] border border-white/[0.07]">
            <Phone className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground">Telefon</p>
              <p className="text-sm font-medium text-foreground">{s.phone}</p>
            </div>
          </div>
          {s.parentPhone && (
            <div className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.04] dark:bg-white/[0.04] border border-white/[0.07]">
              <Phone className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Ota-ona telefoni</p>
                <p className="text-sm font-medium text-foreground">{s.parentPhone}</p>
              </div>
            </div>
          )}
          {s.birthDate && (
            <div className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.04] dark:bg-white/[0.04] border border-white/[0.07]">
              <Calendar className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Tug'ilgan sana</p>
                <p className="text-sm font-medium text-foreground">{formatDate(s.birthDate)}</p>
              </div>
            </div>
          )}
          {s.address && (
            <div className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.04] dark:bg-white/[0.04] border border-white/[0.07]">
              <MapPin className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Manzil</p>
                <p className="text-sm font-medium text-foreground">{s.address}</p>
              </div>
            </div>
          )}
          <div className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.04] dark:bg-white/[0.04] border border-white/[0.07]">
            <Calendar className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground">Qo'shilgan sana</p>
              <p className="text-sm font-medium text-foreground">{formatDate(s.joinedDate || s.createdAt)}</p>
            </div>
          </div>
        </div>

        {s.notes && (
          <div className="p-3 rounded-xl bg-white/[0.04] dark:bg-white/[0.04] border border-white/[0.07]">
            <p className="text-xs text-muted-foreground mb-1">Izoh</p>
            <p className="text-sm text-foreground">{s.notes}</p>
          </div>
        )}
      </div>

      {s.groupStudents?.length > 0 && (
        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-4 h-4 text-muted-foreground" />
            <h3 className="text-sm font-semibold text-foreground">Guruhlar</h3>
          </div>
          <div className="space-y-2">
            {s.groupStudents.map((gs: any) => (
              <div key={gs.group?.id} className="flex items-center justify-between p-3 rounded-xl border border-border hover:bg-white/[0.04] transition-colors">
                <div>
                  <p className="text-sm font-medium text-foreground">{gs.group?.name}</p>
                  {gs.group?.course && (
                    <p className="text-xs text-muted-foreground">{gs.group.course.name}</p>
                  )}
                </div>
                {gs.group?.teacher && (
                  <p className="text-xs text-muted-foreground">
                    {gs.group.teacher.user?.firstName} {gs.group.teacher.user?.lastName}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Payment history */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-muted-foreground" />
            <h3 className="text-sm font-semibold text-foreground">To'lov tarixi</h3>
          </div>
          {can('payment.create') && (
            <button
              onClick={() => setShowPaymentModal(true)}
              className="flex items-center gap-1.5 h-8 px-3 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> To'lov qo'shish
            </button>
          )}
        </div>

        {payments.length === 0 ? (
          <div className="py-8 text-center">
            <CreditCard className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">To'lov tarixi mavjud emas</p>
          </div>
        ) : (
          <div className="space-y-2">
            {payments.map((p: any) => (
              <div key={p.id} className="flex items-center justify-between p-3 rounded-xl border border-border hover:bg-white/[0.04] transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground shrink-0">
                    {MONTHS[(p.month ?? 1) - 1]}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{p.group?.name ?? '—'}</p>
                    <p className="text-xs text-muted-foreground">{p.year} yil · {p.method === 'CASH' ? 'Naqd' : 'Click/Payme'}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-foreground">{formatCurrency(p.amount)}</p>
                  <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', PAYMENT_STATUS[p.status]?.color)}>
                    {PAYMENT_STATUS[p.status]?.label}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
