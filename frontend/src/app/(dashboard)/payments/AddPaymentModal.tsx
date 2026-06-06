'use client';

import { useState, useEffect, useRef } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { X, Search, CreditCard, Banknote } from 'lucide-react';
import { toast } from 'sonner';
import { paymentsApi, studentsApi } from '@/lib/api/index';
import { formatCurrency } from '@/lib/utils';
import { cn } from '@/lib/utils';

const MONTHS = [
  'Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun',
  'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr',
];

interface Props {
  onClose: () => void;
  defaultStudentId?: string;
}

export default function AddPaymentModal({ onClose, defaultStudentId }: Props) {
  const qc = useQueryClient();
  const now = new Date();

  const [studentSearch, setStudentSearch] = useState('');
  const [showStudentList, setShowStudentList] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [form, setForm] = useState({
    groupId: '',
    amount: '',
    method: 'CASH',
    month: now.getMonth() + 1,
    year: now.getFullYear(),
    notes: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { data: studentsData } = useQuery({
    queryKey: ['students', { search: studentSearch, limit: 20 }],
    queryFn: () => studentsApi.getAll({ search: studentSearch, limit: 20 }) as any,
    enabled: studentSearch.length >= 1 || !defaultStudentId,
  });

  const { data: defaultStudentData } = useQuery({
    queryKey: ['students', defaultStudentId],
    queryFn: () => studentsApi.getOne(defaultStudentId!) as any,
    enabled: !!defaultStudentId,
  });

  useEffect(() => {
    if (defaultStudentData) {
      const s = (defaultStudentData as any)?.data ?? defaultStudentData;
      setSelectedStudent(s);
      setStudentSearch(`${s.firstName} ${s.lastName}`);
    }
  }, [defaultStudentData]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowStudentList(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const students: any[] = (studentsData as any)?.data ?? [];
  const groups: any[] = selectedStudent?.groupStudents?.map((gs: any) => gs.group) ?? [];

  const mutation = useMutation({
    mutationFn: (data: any) => paymentsApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['payments'] });
      qc.invalidateQueries({ queryKey: ['students', selectedStudent?.id] });
      toast.success("To'lov muvaffaqiyatli qabul qilindi");
      onClose();
    },
    onError: (err: any) => {
      const msg = err?.message ?? err?.response?.data?.message;
      toast.error(Array.isArray(msg) ? msg.join(', ') : msg || 'Xatolik yuz berdi');
    },
  });

  const set = (field: string, value: any) => {
    setForm(f => ({ ...f, [field]: value }));
    setErrors(e => ({ ...e, [field]: '' }));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!selectedStudent) e.student = "O'quvchi tanlang";
    if (!form.groupId) e.groupId = 'Guruh tanlang';
    if (!form.amount || isNaN(Number(form.amount)) || Number(form.amount) <= 0)
      e.amount = "To'lov summasi kiritish shart";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    mutation.mutate({
      studentId: selectedStudent.id,
      groupId: form.groupId,
      amount: Number(form.amount),
      method: form.method,
      month: form.month,
      year: form.year,
      notes: form.notes || undefined,
    });
  };

  const selectStudent = (s: any) => {
    setSelectedStudent(s);
    setStudentSearch(`${s.firstName} ${s.lastName}`);
    setShowStudentList(false);
    setForm(f => ({ ...f, groupId: '' }));
    setErrors(e => ({ ...e, student: '' }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md glass-card shadow-xl flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.07] dark:border-white/[0.05] shrink-0">
          <h2 className="text-base font-semibold text-foreground">To'lov qabul qilish</h2>
          <button type="button" onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-all">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form id="add-payment-form" onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
          {/* Student search */}
          {!defaultStudentId && (
            <div ref={dropdownRef} className="relative">
              <label className="block text-sm font-medium text-foreground mb-1.5">
                O'quvchi <span className="text-destructive">*</span>
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  value={studentSearch}
                  onChange={e => {
                    setStudentSearch(e.target.value);
                    setShowStudentList(true);
                    if (!e.target.value) { setSelectedStudent(null); }
                  }}
                  onFocus={() => setShowStudentList(true)}
                  placeholder="Ism yoki telefon bo'yicha qidiring..."
                  className={cn(
                    'w-full h-10 pl-9 pr-3 rounded-xl border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all',
                    errors.student ? 'border-destructive' : 'border-input',
                  )}
                />
              </div>
              {errors.student && <p className="text-xs text-destructive mt-1">{errors.student}</p>}
              {showStudentList && students.length > 0 && (
                <div className="absolute top-full mt-1 left-0 right-0 z-20 bg-card border border-border rounded-xl shadow-lg max-h-48 overflow-y-auto">
                  {students.map((s: any) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => selectStudent(s)}
                      className="w-full text-left px-3 py-2.5 hover:bg-muted transition-colors flex items-center gap-2"
                    >
                      <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center text-primary text-xs font-bold shrink-0">
                        {s.firstName?.[0]}{s.lastName?.[0]}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{s.firstName} {s.lastName}</p>
                        <p className="text-xs text-muted-foreground">{s.phone}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Group */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Guruh <span className="text-destructive">*</span>
            </label>
            <select
              value={form.groupId}
              onChange={e => set('groupId', e.target.value)}
              disabled={!selectedStudent}
              className={cn(
                'w-full h-10 px-3 rounded-xl border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all disabled:opacity-50',
                errors.groupId ? 'border-destructive' : 'border-input',
              )}
            >
              <option value="">Guruh tanlang</option>
              {groups.map((g: any) => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
            </select>
            {errors.groupId && <p className="text-xs text-destructive mt-1">{errors.groupId}</p>}
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Summa (so'm) <span className="text-destructive">*</span>
            </label>
            <input
              type="number"
              min={0}
              value={form.amount}
              onChange={e => set('amount', e.target.value)}
              placeholder="500000"
              className={cn(
                'w-full h-10 px-3 rounded-xl border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all',
                errors.amount ? 'border-destructive' : 'border-input',
              )}
            />
            {errors.amount && <p className="text-xs text-destructive mt-1">{errors.amount}</p>}
            {form.amount && !isNaN(Number(form.amount)) && Number(form.amount) > 0 && (
              <p className="text-xs text-muted-foreground mt-1">{formatCurrency(Number(form.amount))}</p>
            )}
          </div>

          {/* Month & Year */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Oy</label>
              <select
                value={form.month}
                onChange={e => set('month', Number(e.target.value))}
                className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
              >
                {MONTHS.map((name, i) => (
                  <option key={i + 1} value={i + 1}>{name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Yil</label>
              <select
                value={form.year}
                onChange={e => set('year', Number(e.target.value))}
                className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
              >
                {[now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1].map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Method */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">To'lov usuli</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { value: 'CASH', label: 'Naqd', icon: Banknote },
                { value: 'CLICK', label: 'Click / Payme', icon: CreditCard },
              ].map(m => (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => set('method', m.value)}
                  className={cn(
                    'flex items-center gap-2 h-10 px-3 rounded-xl border text-sm font-medium transition-all',
                    form.method === m.value
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-input text-foreground hover:bg-muted',
                  )}
                >
                  <m.icon className="w-4 h-4" />
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Izoh</label>
            <textarea
              value={form.notes}
              onChange={e => set('notes', e.target.value)}
              rows={2}
              placeholder="Qo'shimcha ma'lumot..."
              className="w-full px-3 py-2 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all resize-none"
            />
          </div>

        </form>

        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-white/[0.07] dark:border-white/[0.05] shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-4 rounded-xl border border-border text-sm font-medium text-foreground hover:bg-muted transition-all"
          >
            Bekor qilish
          </button>
          <button
            type="submit"
            form="add-payment-form"
            disabled={mutation.isPending}
            className="h-10 px-5 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-60 disabled:cursor-not-allowed transition-all"
          >
            {mutation.isPending ? 'Saqlanmoqda...' : 'Qabul qilish'}
          </button>
        </div>
      </div>
    </div>
  );
}
