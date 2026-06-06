'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { User, Shield, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { usersApi, authApi } from '@/lib/api/index';

const profileSchema = z.object({
  firstName: z.string().min(1, 'Ism kiritilishi shart'),
  lastName:  z.string().min(1, 'Familiya kiritilishi shart'),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(6, 'Joriy parol kamida 6 ta belgi'),
  newPassword:     z.string().min(6, 'Yangi parol kamida 6 ta belgi'),
});

type ProfileForm   = z.infer<typeof profileSchema>;
type PasswordForm  = z.infer<typeof passwordSchema>;

export default function SettingsPage() {
  const { user, updateUser } = useAuthStore();
  const [profileLoading, setProfileLoading]   = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const profileForm = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: { firstName: user?.firstName ?? '', lastName: user?.lastName ?? '' },
  });

  const passwordForm = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: '', newPassword: '' },
  });

  const onSaveProfile = async (data: ProfileForm) => {
    if (!user) return;
    setProfileLoading(true);
    try {
      await usersApi.update(user.id, data);
      updateUser(data);
      toast.success('Profil yangilandi');
    } catch (err: any) {
      toast.error(err?.message || 'Xatolik yuz berdi');
    } finally {
      setProfileLoading(false);
    }
  };

  const onChangePassword = async (data: PasswordForm) => {
    setPasswordLoading(true);
    try {
      await authApi.changePassword({ currentPassword: data.currentPassword, newPassword: data.newPassword });
      toast.success('Parol muvaffaqiyatli o\'zgartirildi');
      passwordForm.reset();
    } catch (err: any) {
      toast.error(err?.message || 'Joriy parol noto\'g\'ri');
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Sozlamalar</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Tizim va profil sozlamalari</p>
      </div>

      {/* Profile */}
      <div className="glass-card p-5">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
            <User className="w-[18px] h-[18px] text-primary" />
          </div>
          <h3 className="font-semibold text-foreground">Profil ma'lumotlari</h3>
        </div>

        <form onSubmit={profileForm.handleSubmit(onSaveProfile)} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="firstName" className="text-xs text-muted-foreground mb-1 block">Ism</label>
              <input
                {...profileForm.register('firstName')}
                id="firstName"
                className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
              />
              {profileForm.formState.errors.firstName && (
                <p className="text-xs text-destructive mt-1" role="alert">
                  {profileForm.formState.errors.firstName.message}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="lastName" className="text-xs text-muted-foreground mb-1 block">Familiya</label>
              <input
                {...profileForm.register('lastName')}
                id="lastName"
                className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
              />
              {profileForm.formState.errors.lastName && (
                <p className="text-xs text-destructive mt-1" role="alert">
                  {profileForm.formState.errors.lastName.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Email</label>
            <input
              value={user?.email ?? ''}
              disabled
              className="w-full h-10 px-3 rounded-xl border border-input bg-muted text-sm text-muted-foreground cursor-not-allowed"
            />
          </div>

          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Rol</label>
            <input
              value={user?.role ?? ''}
              disabled
              className="w-full h-10 px-3 rounded-xl border border-input bg-muted text-sm text-muted-foreground cursor-not-allowed"
            />
          </div>

          <button
            type="submit"
            disabled={profileLoading}
            className="flex items-center gap-2 h-10 px-6 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            {profileLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            Saqlash
          </button>
        </form>
      </div>

      {/* Security */}
      <div className="glass-card p-5">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
            <Shield className="w-[18px] h-[18px] text-primary" />
          </div>
          <h3 className="font-semibold text-foreground">Xavfsizlik</h3>
        </div>

        <form onSubmit={passwordForm.handleSubmit(onChangePassword)} className="space-y-3">
          <div>
            <label htmlFor="currentPassword" className="text-xs text-muted-foreground mb-1 block">Joriy parol</label>
            <input
              {...passwordForm.register('currentPassword')}
              id="currentPassword"
              type="password"
              placeholder="••••••••"
              autoComplete="current-password"
              className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
            />
            {passwordForm.formState.errors.currentPassword && (
              <p className="text-xs text-destructive mt-1" role="alert">
                {passwordForm.formState.errors.currentPassword.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="newPassword" className="text-xs text-muted-foreground mb-1 block">Yangi parol</label>
            <input
              {...passwordForm.register('newPassword')}
              id="newPassword"
              type="password"
              placeholder="••••••••"
              autoComplete="new-password"
              className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
            />
            {passwordForm.formState.errors.newPassword && (
              <p className="text-xs text-destructive mt-1" role="alert">
                {passwordForm.formState.errors.newPassword.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={passwordLoading}
            className="flex items-center gap-2 h-10 px-6 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            {passwordLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            Parolni o'zgartirish
          </button>
        </form>
      </div>
    </div>
  );
}
