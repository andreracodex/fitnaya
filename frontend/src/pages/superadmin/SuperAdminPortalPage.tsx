import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Building2 } from 'lucide-react';
import { apiFetch } from '@/api/client';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { formatIdr } from '@/lib/utils';
import type { ApiEnvelope } from '@/types/api';

interface TenantItem {
  id: string;
  slug: string;
  gym_name: string;
  custom_domain: string | null;
  status: string;
}

interface PlatformReport {
  total_tenants: number;
  active_tenants: number;
  total_members: number;
  estimated_mrr_idr: number;
}

export function SuperAdminPortalPage() {
  const qc = useQueryClient();

  const { data: reportRes } = useQuery({
    queryKey: ['sa-report'],
    queryFn: () => apiFetch<ApiEnvelope<PlatformReport>>('/api/superadmin/reports/platform'),
  });

  const { data: tenantsRes } = useQuery({
    queryKey: ['sa-tenants'],
    queryFn: () => apiFetch<ApiEnvelope<TenantItem[]>>('/api/superadmin/tenants'),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      apiFetch(`/api/superadmin/tenants/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['sa-tenants'] }),
  });

  const report = reportRes?.data;
  const tenants = tenantsRes?.data ?? [];

  return (
    <DashboardLayout
      title="Platform SuperAdmin"
      navItems={[
        { label: 'Tenants & MRR', to: '/superadmin', icon: <Building2 className="h-4 w-4" /> },
      ]}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-xs text-muted">Tenant Aktif / Total</p>
          <p className="mt-2 font-condensed text-3xl font-black">
            {report?.active_tenants ?? 0} / {report?.total_tenants ?? 0}
          </p>
        </Card>
        <Card>
          <p className="text-xs text-muted">Total Member Platform</p>
          <p className="mt-2 font-condensed text-3xl font-black">{report?.total_members ?? 0}</p>
        </Card>
        <Card>
          <p className="text-xs text-muted">Estimasi MRR</p>
          <p className="mt-2 font-condensed text-3xl font-black text-primary-500">
            {formatIdr(report?.estimated_mrr_idr ?? 0)}
          </p>
        </Card>
      </div>

      <Card className="space-y-4">
        <h2 className="font-condensed text-2xl font-bold uppercase">Daftar Tenant Gym</h2>
        <div className="space-y-2.5">
          {tenants.map((t) => (
            <div
              key={t.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-panel p-4"
            >
              <div>
                <p className="font-semibold">{t.gym_name}</p>
                <p className="text-xs text-muted">
                  Slug: {t.slug} {t.custom_domain ? `• Domain: ${t.custom_domain}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge tone={t.status === 'active' ? 'success' : 'warning'}>{t.status}</Badge>
                <Button
                  size="sm"
                  variant={t.status === 'active' ? 'danger' : 'outline'}
                  onClick={() =>
                    statusMutation.mutate({
                      id: t.id,
                      status: t.status === 'active' ? 'suspended' : 'active',
                    })
                  }
                >
                  {t.status === 'active' ? 'Suspend' : 'Aktifkan'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </DashboardLayout>
  );
}
