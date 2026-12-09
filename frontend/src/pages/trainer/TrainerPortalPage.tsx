import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarCheck, Coins } from 'lucide-react';
import { apiFetch } from '@/api/client';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { formatDate, formatIdr } from '@/lib/utils';
import type { ApiEnvelope } from '@/types/api';

interface PtBooking {
  id: string;
  member_id: string;
  scheduled_at: string;
  duration_minutes: number;
  status: string;
}

interface Commission {
  id: string;
  source_type: string;
  amount_idr: number;
  period_month: string;
  is_paid: boolean;
}

export function TrainerPortalPage() {
  const qc = useQueryClient();

  const { data: bookingsRes } = useQuery({
    queryKey: ['trainer-pt-bookings'],
    queryFn: () => apiFetch<ApiEnvelope<PtBooking[]>>('/api/trainer/pt/bookings'),
  });

  const { data: commissionsRes } = useQuery({
    queryKey: ['trainer-commissions'],
    queryFn: () => apiFetch<ApiEnvelope<Commission[]>>('/api/trainer/commissions'),
  });

  const completeMutation = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/api/trainer/pt/bookings/${id}/complete`, { method: 'PATCH' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['trainer-pt-bookings'] });
      qc.invalidateQueries({ queryKey: ['trainer-commissions'] });
    },
  });

  const bookings = bookingsRes?.data ?? [];
  const commissions = commissionsRes?.data ?? [];
  const totalCommission = commissions.reduce((acc, c) => acc + c.amount_idr, 0);

  return (
    <DashboardLayout
      title="Trainer Portal"
      navItems={[
        { label: 'Sesi PT & Komisi', to: '/trainer', icon: <CalendarCheck className="h-4 w-4" /> },
      ]}
    >
      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <Coins className="h-5 w-5 text-primary-500" />
          <p className="mt-3 text-xs text-muted">Total Komisi Tercatat</p>
          <p className="font-condensed text-4xl font-black text-primary-500">
            {formatIdr(totalCommission)}
          </p>
        </Card>

        <Card className="lg:col-span-2 space-y-4">
          <h2 className="font-condensed text-2xl font-bold uppercase">Jadwal Sesi PT</h2>
          {bookings.length === 0 ? (
            <p className="text-sm text-muted">Belum ada jadwal sesi PT.</p>
          ) : (
            <div className="space-y-2.5">
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-panel p-4"
                >
                  <div>
                    <p className="text-sm font-semibold">
                      {formatDate(b.scheduled_at)} ({b.duration_minutes} menit)
                    </p>
                    <p className="text-xs text-muted">Member: {b.member_id}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={b.status === 'completed' ? 'success' : 'default'}>{b.status}</Badge>
                    {b.status === 'scheduled' && (
                      <Button size="sm" onClick={() => completeMutation.mutate(b.id)}>
                        Selesaikan Sesi
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
}
