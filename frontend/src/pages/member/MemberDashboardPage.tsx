import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Award, Calendar, Dumbbell, PauseCircle, QrCode, Sparkles } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { apiFetch, ApiClientError } from '@/api/client';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { formatDate, formatIdr } from '@/lib/utils';
import type { ApiEnvelope, ClassSchedule, MemberDashboard, MembershipPlan } from '@/types/api';

export function MemberDashboardPage() {
  const qc = useQueryClient();
  const [freezeDays, setFreezeDays] = useState('7');
  const [freezeReason, setFreezeReason] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const { data: dashRes } = useQuery({
    queryKey: ['member-dashboard'],
    queryFn: () => apiFetch<ApiEnvelope<MemberDashboard>>('/api/member/dashboard'),
  });

  const { data: classesRes } = useQuery({
    queryKey: ['member-classes'],
    queryFn: () => apiFetch<ApiEnvelope<ClassSchedule[]>>('/api/member/classes'),
  });

  const { data: plansRes } = useQuery({
    queryKey: ['public-plans'],
    queryFn: () => apiFetch<ApiEnvelope<MembershipPlan[]>>('/api/plans', {}, false),
  });

  const bookMutation = useMutation({
    mutationFn: (scheduleId: string) =>
      apiFetch(`/api/member/classes/${scheduleId}/book`, {
        method: 'POST',
        body: JSON.stringify({ join_waitlist: true }),
      }),
    onSuccess: () => {
      setFeedback('Booking kelas berhasil diproses.');
      qc.invalidateQueries({ queryKey: ['member-classes'] });
    },
    onError: (err) => {
      setFeedback(err instanceof ApiClientError ? err.message : 'Gagal booking kelas');
    },
  });

  const freezeMutation = useMutation({
    mutationFn: () =>
      apiFetch<ApiEnvelope<{ total_amount_idr: number; payment_url: string }>>(
        '/api/member/subscription/freeze',
        {
          method: 'POST',
          body: JSON.stringify({
            duration_days: Number(freezeDays),
            reason: freezeReason || undefined,
          }),
        },
      ),
    onSuccess: (res) => {
      setFeedback(
        `Pengajuan freeze dibuat. Biaya: ${formatIdr(res.data.total_amount_idr)}.`,
      );
      qc.invalidateQueries({ queryKey: ['member-dashboard'] });
    },
    onError: (err) => {
      setFeedback(err instanceof ApiClientError ? err.message : 'Gagal mengajukan freeze');
    },
  });

  const subscribeMutation = useMutation({
    mutationFn: (planId: string) =>
      apiFetch<ApiEnvelope<{ total_amount_idr: number; payment_url: string }>>(
        '/api/member/subscribe',
        {
          method: 'POST',
          body: JSON.stringify({ plan_id: planId }),
        },
      ),
    onSuccess: (res) => {
      setFeedback(`Checkout dibuat: ${formatIdr(res.data.total_amount_idr)}`);
    },
    onError: (err) => {
      setFeedback(err instanceof ApiClientError ? err.message : 'Gagal membuat checkout');
    },
  });

  const dash = dashRes?.data;
  const sub = dash?.active_subscription;
  const classes = classesRes?.data ?? [];
  const plans = plansRes?.data ?? [];

  return (
    <DashboardLayout
      title="Member Portal"
      navItems={[
        { label: 'Dashboard & QR', to: '/member', icon: <QrCode className="h-4 w-4" /> },
      ]}
    >
      {feedback && (
        <div className="rounded-2xl border border-primary-500/30 bg-primary-500/10 px-4 py-3 text-sm text-primary-200">
          {feedback}
        </div>
      )}

      {/* Summary & QR */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="flex flex-col items-center justify-center text-center">
          <p className="text-xs font-semibold tracking-widest text-muted uppercase">
            QR Check-in Pribadi
          </p>
          {sub ? (
            <>
              <div className="mt-4 rounded-2xl bg-white p-4">
                <QRCodeSVG value={sub.qr_token} size={156} />
              </div>
              <Badge tone={sub.status === 'active' ? 'success' : 'warning'} className="mt-4">
                {sub.status.toUpperCase()}
              </Badge>
              <p className="mt-2 text-xs text-muted">
                {sub.plan_name} • Berlaku s/d {formatDate(sub.end_date)}
              </p>
            </>
          ) : (
            <p className="mt-4 text-sm text-muted">Belum memiliki membership aktif.</p>
          )}
        </Card>

        <Card className="lg:col-span-2 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-line bg-panel p-4">
            <Dumbbell className="h-5 w-5 text-primary-500" />
            <p className="mt-3 text-xs text-muted">Sisa Hari Aktif</p>
            <p className="font-condensed text-4xl font-black">{dash?.remaining_days ?? 0}</p>
          </div>
          <div className="rounded-2xl border border-line bg-panel p-4">
            <Sparkles className="h-5 w-5 text-accent-400" />
            <p className="mt-3 text-xs text-muted">Sisa Sesi PT</p>
            <p className="font-condensed text-4xl font-black">
              {dash?.pt_remaining_sessions ?? 0}
            </p>
          </div>
          <div className="rounded-2xl border border-line bg-panel p-4">
            <Award className="h-5 w-5 text-primary-500" />
            <p className="mt-3 text-xs text-muted">Loyalty Points</p>
            <p className="font-condensed text-4xl font-black">{dash?.loyalty_points ?? 0}</p>
          </div>

          {/* Freeze Form */}
          <div className="sm:col-span-3 rounded-2xl border border-line bg-panel/70 p-4">
            <div className="flex items-center gap-2">
              <PauseCircle className="h-4 w-4 text-amber-300" />
              <p className="text-sm font-semibold">Ajukan Freeze Membership (Berbayar)</p>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <Input
                type="number"
                min={1}
                placeholder="Durasi (hari)"
                value={freezeDays}
                onChange={(e) => setFreezeDays(e.target.value)}
              />
              <Input
                placeholder="Alasan (opsional)"
                value={freezeReason}
                onChange={(e) => setFreezeReason(e.target.value)}
              />
              <Button
                variant="outline"
                onClick={() => freezeMutation.mutate()}
                disabled={!sub || sub.status !== 'active' || freezeMutation.isPending}
              >
                Ajukan Freeze
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* Upcoming Classes */}
      <Card>
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary-500" />
          <h2 className="font-condensed text-2xl font-bold uppercase">Jadwal Kelas Mendatang</h2>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {classes.length === 0 ? (
            <p className="text-sm text-muted">Belum ada jadwal kelas mendatang.</p>
          ) : (
            classes.map((cls) => (
              <div
                key={cls.id}
                className="flex items-center justify-between rounded-2xl border border-line bg-panel p-4"
              >
                <div>
                  <p className="font-semibold">{cls.title}</p>
                  <p className="text-xs text-muted">
                    {cls.instructor_name} • {formatDate(cls.start_time)} • Kuota{' '}
                    {cls.booked_count}/{cls.max_capacity}
                  </p>
                </div>
                <Button size="sm" onClick={() => bookMutation.mutate(cls.id)}>
                  {cls.booked_count >= cls.max_capacity ? 'Waitlist' : 'Booking'}
                </Button>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* Buy Plan */}
      {plans.length > 0 && (
        <Card>
          <h2 className="font-condensed text-2xl font-bold uppercase">Beli / Perpanjang Paket</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {plans.map((p) => (
              <div key={p.id} className="rounded-2xl border border-line bg-panel p-4">
                <p className="font-semibold">{p.name}</p>
                <p className="mt-1 font-condensed text-2xl font-black text-primary-500">
                  {formatIdr(p.price_idr)}
                </p>
                <p className="text-xs text-muted">{p.duration_days} hari</p>
                <Button
                  size="sm"
                  className="mt-4 w-full"
                  onClick={() => subscribeMutation.mutate(p.id)}
                >
                  Beli Online
                </Button>
              </div>
            ))}
          </div>
        </Card>
      )}
    </DashboardLayout>
  );
}
