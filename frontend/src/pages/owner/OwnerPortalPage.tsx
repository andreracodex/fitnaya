import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { BarChart3, Download, Palette } from 'lucide-react';
import { apiFetch, tokenStorage } from '@/api/client';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useTenant } from '@/components/providers/ThemeProvider';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { formatIdr } from '@/lib/utils';
import type { ApiEnvelope } from '@/types/api';

interface RevenueReport {
  total_revenue_idr: number;
  total_tax_idr: number;
  transaction_count: number;
}

interface AnalyticsReport {
  active_members: number;
  frozen_members: number;
  expiring_in_7_days: number;
  checkins_last_30_days: number;
}

export function OwnerPortalPage() {
  const tenant = useTenant();
  const [gymName, setGymName] = useState(tenant.gym_name);
  const [primaryColor, setPrimaryColor] = useState(tenant.primary_color);
  const [msg, setMsg] = useState<string | null>(null);

  const { data: revRes } = useQuery({
    queryKey: ['owner-revenue'],
    queryFn: () => apiFetch<ApiEnvelope<RevenueReport>>('/api/owner/reports/revenue'),
  });

  const { data: anaRes } = useQuery({
    queryKey: ['owner-analytics'],
    queryFn: () => apiFetch<ApiEnvelope<AnalyticsReport>>('/api/owner/reports/analytics'),
  });

  const brandingMutation = useMutation({
    mutationFn: () =>
      apiFetch('/api/owner/settings/branding', {
        method: 'PUT',
        body: JSON.stringify({ gym_name: gymName, primary_color: primaryColor }),
      }),
    onSuccess: () => {
      document.documentElement.style.setProperty('--color-primary', primaryColor);
      setMsg('Pengaturan White-Label berhasil disimpan.');
    },
  });

  const handleExportCsv = async () => {
    const res = await fetch('/api/owner/reports/export', {
      headers: { Authorization: `Bearer ${tokenStorage.getAccess()}` },
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fitnaya-revenue.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const rev = revRes?.data;
  const ana = anaRes?.data;

  return (
    <DashboardLayout
      title="Owner Executive"
      navItems={[
        { label: 'Laporan & White-Label', to: '/owner', icon: <BarChart3 className="h-4 w-4" /> },
      ]}
    >
      {msg && (
        <div className="rounded-2xl border border-primary-500/30 bg-primary-500/10 px-4 py-3 text-sm text-primary-200">
          {msg}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <p className="text-xs text-muted">Total Omzet</p>
          <p className="mt-2 font-condensed text-3xl font-black text-primary-500">
            {formatIdr(rev?.total_revenue_idr ?? 0)}
          </p>
        </Card>
        <Card>
          <p className="text-xs text-muted">Member Aktif</p>
          <p className="mt-2 font-condensed text-3xl font-black">{ana?.active_members ?? 0}</p>
        </Card>
        <Card>
          <p className="text-xs text-muted">Sedang Freeze</p>
          <p className="mt-2 font-condensed text-3xl font-black">{ana?.frozen_members ?? 0}</p>
        </Card>
        <Card>
          <p className="text-xs text-muted">Check-in 30 Hari</p>
          <p className="mt-2 font-condensed text-3xl font-black">
            {ana?.checkins_last_30_days ?? 0}
          </p>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-4">
          <div className="flex items-center gap-2">
            <Palette className="h-5 w-5 text-primary-500" />
            <h2 className="font-condensed text-2xl font-bold uppercase">
              Pengaturan White-Label
            </h2>
          </div>
          <Input label="Nama Gym" value={gymName} onChange={(e) => setGymName(e.target.value)} />
          <Input
            label="Warna Utama (Hex)"
            value={primaryColor}
            onChange={(e) => setPrimaryColor(e.target.value)}
          />
          <Button onClick={() => brandingMutation.mutate()}>Simpan Branding</Button>
        </Card>

        <Card className="flex flex-col justify-between space-y-4">
          <div>
            <h2 className="font-condensed text-2xl font-bold uppercase">Export Pembukuan</h2>
            <p className="mt-1 text-sm text-muted">
              Unduh seluruh transaksi berstatus paid (termasuk rincian diskon & PPN) ke format CSV.
            </p>
          </div>
          <Button variant="outline" onClick={handleExportCsv}>
            <Download className="h-4 w-4" />
            Export Revenue CSV
          </Button>
        </Card>
      </div>
    </DashboardLayout>
  );
}
