import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { apiFetch } from '@/api/client';
import type { ApiEnvelope, TenantConfig } from '@/types/api';

const DEFAULT_TENANT: TenantConfig = {
  tenant_id: 'default',
  slug: 'fitnaya-demo',
  gym_name: 'Fitnaya Gym',
  logo_url: null,
  favicon_url: null,
  primary_color: '#bffe00',
  secondary_color: '#5970f6',
  tax_percent: '0',
  service_fee_idr: 0,
  feature_flags: {
    multi_branch: true,
    pt_module: true,
    turnstile_gate: true,
    csv_import: true,
  },
};

const TenantContext = createContext<TenantConfig>(DEFAULT_TENANT);

export function useTenant() {
  return useContext(TenantContext);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [tenant, setTenant] = useState<TenantConfig>(DEFAULT_TENANT);

  useEffect(() => {
    apiFetch<ApiEnvelope<TenantConfig>>('/api/public/tenant-config', {}, false)
      .then((res) => {
        const cfg = res.data;
        const primary =
          !cfg.primary_color || cfg.primary_color.toUpperCase() === '#2563EB'
            ? '#bffe00'
            : cfg.primary_color;
        const secondary =
          !cfg.secondary_color || cfg.secondary_color.toUpperCase() === '#1E293B'
            ? '#191a24'
            : cfg.secondary_color;

        setTenant({ ...cfg, primary_color: primary, secondary_color: secondary });
        document.title = cfg.gym_name;
        document.documentElement.style.setProperty('--color-primary', primary);
        document.documentElement.style.setProperty('--color-secondary', secondary);
      })
      .catch(() => {
        // Fallback silently to Fitnaya athletic dark theme if backend is offline
      });
  }, []);

  return <TenantContext.Provider value={tenant}>{children}</TenantContext.Provider>;
}
