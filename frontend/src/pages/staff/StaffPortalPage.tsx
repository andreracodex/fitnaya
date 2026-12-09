import { useCallback, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ScanLine, Users } from 'lucide-react';
import { apiFetch, ApiClientError } from '@/api/client';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { QRScanner } from '@/components/shared/QRScanner';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import type { ApiEnvelope } from '@/types/api';

interface OccupancyData {
  active_count: number;
  checkins: { id: string; member_id: string; locker_number: string | null; checked_in_at: string }[];
}

export function StaffPortalPage() {
  const qc = useQueryClient();
  const [qrInput, setQrInput] = useState('');
  const [locker, setLocker] = useState('');
  const [showCamera, setShowCamera] = useState(false);
  const [resultMsg, setResultMsg] = useState<string | null>(null);

  const { data: occRes } = useQuery({
    queryKey: ['ops-occupancy'],
    queryFn: () => apiFetch<ApiEnvelope<OccupancyData>>('/api/ops/occupancy'),
  });

  const checkinMutation = useMutation({
    mutationFn: (qrToken: string) =>
      apiFetch<ApiEnvelope<{ full_name: string }>>('/api/ops/checkin/verify', {
        method: 'POST',
        body: JSON.stringify({
          qr_token: qrToken,
          locker_number: locker || undefined,
        }),
      }),
    onSuccess: (res) => {
      setResultMsg(`Check-in berhasil: ${res.data.full_name}`);
      setQrInput('');
      qc.invalidateQueries({ queryKey: ['ops-occupancy'] });
    },
    onError: (err) => {
      setResultMsg(err instanceof ApiClientError ? err.message : 'Check-in gagal');
    },
  });

  const handleCameraScan = useCallback(
    (decoded: string) => {
      setShowCamera(false);
      checkinMutation.mutate(decoded);
    },
    [checkinMutation],
  );

  return (
    <DashboardLayout
      title="Staff Operations"
      navItems={[
        { label: 'Check-in & Occupancy', to: '/staff', icon: <ScanLine className="h-4 w-4" /> },
      ]}
    >
      {resultMsg && (
        <div className="rounded-2xl border border-primary-500/30 bg-primary-500/10 px-4 py-3 text-sm text-primary-200">
          {resultMsg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-condensed text-2xl font-bold uppercase">Validasi Check-in QR</h2>
            <Button size="sm" variant="outline" onClick={() => setShowCamera((v) => !v)}>
              {showCamera ? 'Tutup Kamera' : 'Buka Kamera QR'}
            </Button>
          </div>

          {showCamera && <QRScanner onScan={handleCameraScan} />}

          <Input
            label="QR Token (UUID)"
            placeholder="Tempel atau scan UUID member"
            value={qrInput}
            onChange={(e) => setQrInput(e.target.value)}
          />
          <Input
            label="Nomor Loker (Opsional)"
            placeholder="Mis. A-12"
            value={locker}
            onChange={(e) => setLocker(e.target.value)}
          />
          <Button
            className="w-full"
            disabled={!qrInput || checkinMutation.isPending}
            onClick={() => checkinMutation.mutate(qrInput)}
          >
            Verifikasi Check-in
          </Button>
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary-500" />
              <h2 className="font-condensed text-2xl font-bold uppercase">Live Gym Occupancy</h2>
            </div>
            <Badge tone="success">{occRes?.data.active_count ?? 0} di dalam gym</Badge>
          </div>

          <div className="space-y-2">
            {(occRes?.data.checkins ?? []).length === 0 ? (
              <p className="text-sm text-muted">Belum ada member yang sedang check-in.</p>
            ) : (
              occRes?.data.checkins.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-xl border border-line bg-panel px-4 py-2.5 text-sm"
                >
                  <span className="truncate font-mono text-xs">{c.member_id}</span>
                  <Badge tone="default">{c.locker_number ?? 'No Locker'}</Badge>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
