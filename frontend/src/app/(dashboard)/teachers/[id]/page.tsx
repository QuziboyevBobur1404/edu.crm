'use client';

import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Pencil, Phone, Mail, BookOpen, Users, DollarSign } from 'lucide-react';
import { teachersApi } from '@/lib/api/index';
import { useAuthStore } from '@/store/auth.store';

function formatSalary(amount: number) {
  return new Intl.NumberFormat('uz-UZ').format(amount) + " so'm";
}

export default function TeacherDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { can } = useAuthStore();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['teachers', id],
    queryFn: () => teachersApi.getOne(id) as any,
  });

  if (isLoading) {
    return <div className="p-8 text-center text-muted-foreground text-sm">Yuklanmoqda...</div>;
  }

  if (isError || !data) {
    return (
      <div className="p-8 text-center">
        <p className="text-muted-foreground text-sm">O'qituvchi topilmadi</p>
        <button onClick={() => router.push('/teachers')} className="mt-3 text-sm text-primary hover:underline">
          Orqaga qaytish
        </button>
      </div>
    );
  }

  const t = (data as any)?.data ?? data;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="w-9 h-9 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              {t.user?.firstName} {t.user?.lastName}
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">O'qituvchi profili</p>
          </div>
        </div>
        {can('teacher.update') && (
          <button
            onClick={() => router.push(`/teachers/${id}/edit`)}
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
            {t.user?.avatar
              ? <img src={t.user.avatar} className="w-16 h-16 rounded-2xl object-cover" alt="" />
              : `${t.user?.firstName?.[0]}${t.user?.lastName?.[0]}`}
          </div>
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              {t.user?.firstName} {t.user?.lastName}
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5">{t.speciality || 'Mutaxassislik kiritilmagan'}</p>
            <span className={`inline-block mt-1.5 text-xs px-2 py-0.5 rounded-full font-medium ${t.user?.isActive ? 'bg-green-500/10 text-green-600 dark:text-green-400' : 'bg-red-500/10 text-red-600 dark:text-red-400'}`}>
              {t.user?.isActive ? 'Faol' : 'Bloklangan'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {t.user?.email && (
            <div className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.04] dark:bg-white/[0.04] border border-white/[0.07]">
              <Mail className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Email</p>
                <p className="text-sm font-medium text-foreground">{t.user.email}</p>
              </div>
            </div>
          )}
          {t.user?.phone && (
            <div className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.04] dark:bg-white/[0.04] border border-white/[0.07]">
              <Phone className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Telefon</p>
                <p className="text-sm font-medium text-foreground">{t.user.phone}</p>
              </div>
            </div>
          )}
          {t.speciality && (
            <div className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.04] dark:bg-white/[0.04] border border-white/[0.07]">
              <BookOpen className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Mutaxassislik</p>
                <p className="text-sm font-medium text-foreground">{t.speciality}</p>
              </div>
            </div>
          )}
          {t.salary != null && can('teacher.update') && (
            <div className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.04] dark:bg-white/[0.04] border border-white/[0.07]">
              <DollarSign className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Maosh</p>
                <p className="text-sm font-medium text-foreground">{formatSalary(t.salary)}</p>
              </div>
            </div>
          )}
        </div>

        {t.bio && (
          <div className="p-3 rounded-xl bg-white/[0.04] dark:bg-white/[0.04] border border-white/[0.07]">
            <p className="text-xs text-muted-foreground mb-1">Bio</p>
            <p className="text-sm text-foreground">{t.bio}</p>
          </div>
        )}
      </div>

      {t.groups?.length > 0 && (
        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-4 h-4 text-muted-foreground" />
            <h3 className="text-sm font-semibold text-foreground">Guruhlar ({t.groups.length})</h3>
          </div>
          <div className="space-y-2">
            {t.groups.map((g: any) => (
              <div key={g.id} className="flex items-center justify-between p-3 rounded-xl border border-border hover:bg-white/[0.04] transition-colors">
                <div>
                  <p className="text-sm font-medium text-foreground">{g.name}</p>
                  {g.course && <p className="text-xs text-muted-foreground">{g.course.name}</p>}
                </div>
                <span className="text-xs text-muted-foreground">{g._count?.groupStudents ?? 0} ta o'quvchi</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
