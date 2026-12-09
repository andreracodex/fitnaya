import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Building2, FileText, Layers, Newspaper, Package, Pencil, Plus, Sparkles } from 'lucide-react';
import { apiFetch } from '@/api/client';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import {
  FeaturesCmsEditor,
  FooterCmsEditor,
  LandingSectionsCmsEditor,
  NewsCmsEditor,
  PackagesCmsEditor,
} from '@/components/superadmin/CmsEditors';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { cn, formatIdr } from '@/lib/utils';
import type { ApiEnvelope, HeroSlide, LandingHeroConfig, SaasPlan } from '@/types/api';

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

const DEFAULT_FLAGS = [
  { key: 'multi_branch', label: 'Multi-Branch' },
  { key: 'pt_module', label: 'Modul Personal Trainer' },
  { key: 'turnstile_gate', label: 'Turnstile Gate' },
  { key: 'custom_domain', label: 'Custom Domain & White-Label' },
  { key: 'csv_import', label: 'CSV Import Member' },
] as const;

type SuperAdminTab = 'overview' | 'home' | 'packages' | 'features' | 'news' | 'footer';

export function SuperAdminPortalPage() {
  const qc = useQueryClient();
  const [activeTab, setActiveTab] = useState<SuperAdminTab>('overview');

  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [showPlanForm, setShowPlanForm] = useState(false);
  const [planName, setPlanName] = useState('');
  const [priceIdr, setPriceIdr] = useState('499000');
  const [maxBranches, setMaxBranches] = useState('1');
  const [maxMembers, setMaxMembers] = useState('300');
  const [isActive, setIsActive] = useState(true);
  const [flags, setFlags] = useState<Record<string, boolean>>({
    multi_branch: false,
    pt_module: false,
    turnstile_gate: false,
    custom_domain: false,
    csv_import: false,
  });

  const [heroForm, setHeroForm] = useState<LandingHeroConfig>({
    line1_before: 'Sculpt',
    line1_accent: 'Your',
    line1_after: 'Body,',
    line2_before: 'Elevate',
    line2_accent: 'Your',
    line2_after: 'Spirit',
    image_url: null,
    social_count: '12k+',
    social_label: 'Happy Spirits',
    cta_label: "Let's Start >>>",
    cta_to: '/register',
    slides: [
      { hours: '1.5', kcal: '550', poses: '20', sets: '5' },
      { hours: '2.0', kcal: '720', poses: '24', sets: '6' },
      { hours: '1.0', kcal: '410', poses: '16', sets: '4' },
    ],
  });
  const [heroSavedMsg, setHeroSavedMsg] = useState<string | null>(null);

  const { data: heroRes } = useQuery({
    queryKey: ['public-hero'],
    queryFn: () => apiFetch<ApiEnvelope<LandingHeroConfig>>('/api/public/hero', {}, false),
  });

  useEffect(() => {
    if (heroRes?.data) {
      setHeroForm(heroRes.data);
    }
  }, [heroRes]);

  const { data: reportRes } = useQuery({
    queryKey: ['sa-report'],
    queryFn: () => apiFetch<ApiEnvelope<PlatformReport>>('/api/superadmin/reports/platform'),
  });

  const { data: tenantsRes } = useQuery({
    queryKey: ['sa-tenants'],
    queryFn: () => apiFetch<ApiEnvelope<TenantItem[]>>('/api/superadmin/tenants'),
  });

  const { data: saasPlansRes } = useQuery({
    queryKey: ['sa-saas-plans'],
    queryFn: () => apiFetch<ApiEnvelope<SaasPlan[]>>('/api/superadmin/saas-plans'),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      apiFetch(`/api/superadmin/tenants/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['sa-tenants'] }),
  });

  const savePlanMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        name: planName.trim(),
        price_idr: Number(priceIdr) || 0,
        max_branches: Number(maxBranches) || 1,
        max_members: maxMembers.trim() === '' ? null : Number(maxMembers),
        feature_flags: flags,
        is_active: isActive,
      };
      if (editingPlanId) {
        return apiFetch<ApiEnvelope<SaasPlan>>(`/api/superadmin/saas-plans/${editingPlanId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      }
      return apiFetch<ApiEnvelope<SaasPlan>>('/api/superadmin/saas-plans', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['sa-saas-plans'] });
      qc.invalidateQueries({ queryKey: ['public-saas-plans'] });
      setShowPlanForm(false);
      setEditingPlanId(null);
    },
  });

  const saveHeroMutation = useMutation({
    mutationFn: (payload: LandingHeroConfig) =>
      apiFetch<ApiEnvelope<LandingHeroConfig>>('/api/superadmin/hero', {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['public-hero'] });
      setHeroSavedMsg('Hero beranda berhasil diperbarui!');
      setTimeout(() => setHeroSavedMsg(null), 3500);
    },
  });

  const updateSlide = (idx: number, field: keyof HeroSlide, val: string) => {
    setHeroForm((prev) => ({
      ...prev,
      slides: prev.slides.map((s, i) => (i === idx ? { ...s, [field]: val } : s)),
    }));
  };

  const openCreatePlan = () => {
    setEditingPlanId(null);
    setPlanName('');
    setPriceIdr('499000');
    setMaxBranches('1');
    setMaxMembers('300');
    setIsActive(true);
    setFlags({
      multi_branch: false,
      pt_module: false,
      turnstile_gate: false,
      custom_domain: false,
      csv_import: false,
    });
    setShowPlanForm(true);
  };

  const openEditPlan = (plan: SaasPlan) => {
    setEditingPlanId(plan.id);
    setPlanName(plan.name);
    setPriceIdr(String(plan.price_idr));
    setMaxBranches(String(plan.max_branches));
    setMaxMembers(plan.max_members === null ? '' : String(plan.max_members));
    setIsActive(plan.is_active);
    setFlags({
      multi_branch: Boolean(plan.feature_flags?.multi_branch),
      pt_module: Boolean(plan.feature_flags?.pt_module),
      turnstile_gate: Boolean(plan.feature_flags?.turnstile_gate),
      custom_domain: Boolean(plan.feature_flags?.custom_domain),
      csv_import: Boolean(plan.feature_flags?.csv_import),
    });
    setShowPlanForm(true);
  };

  const report = reportRes?.data;
  const tenants = tenantsRes?.data ?? [];
  const saasPlans = saasPlansRes?.data ?? [];

  return (
    <DashboardLayout
      title="Platform SuperAdmin"
      navItems={[
        { label: 'Tenants & MRR', to: '/superadmin', icon: <Building2 className="h-4 w-4" /> },
        { label: 'Paket SaaS', to: '/superadmin#saas-plans', icon: <Layers className="h-4 w-4" /> },
        { label: 'Hero Beranda', to: '/superadmin#hero-editor', icon: <Sparkles className="h-4 w-4" /> },
      ]}
    >
      {/* TAB NAVIGATION */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-line bg-panel p-2">
        {(
          [
            { id: 'overview', label: 'Tenants & Paket SaaS', icon: Building2 },
            { id: 'home', label: 'CMS Beranda (/)', icon: Sparkles },
            { id: 'packages', label: 'CMS Paket (/paket)', icon: Package },
            { id: 'features', label: 'CMS Fitur (/fitur)', icon: Layers },
            { id: 'news', label: 'CMS News (/news)', icon: Newspaper },
            { id: 'footer', label: 'CMS Footer', icon: FileText },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all',
                activeTab === tab.id
                  ? 'bg-primary-500 text-black'
                  : 'text-muted hover:bg-white/5 hover:text-white',
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'overview' && (
        <>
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

      {/* KELOLA PAKET SAAS */}
      <div id="saas-plans">
        <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-condensed text-2xl font-bold uppercase">Kelola Paket SaaS</h2>
            <p className="text-xs text-muted">
              Perubahan paket di sini otomatis tampil di halaman publik{' '}
              <span className="text-primary-500">/paket</span>.
            </p>
          </div>
          <Button size="sm" onClick={openCreatePlan}>
            <Plus className="mr-1.5 h-4 w-4" />
            Tambah Paket SaaS
          </Button>
        </div>

        {showPlanForm && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              savePlanMutation.mutate();
            }}
            className="space-y-4 rounded-2xl border border-primary-500/30 bg-panel p-5"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">
                {editingPlanId ? 'Edit Paket SaaS' : 'Buat Paket SaaS Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setShowPlanForm(false)}
                className="text-xs text-muted hover:text-white"
              >
                Tutup
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <label className="space-y-1 text-xs">
                <span className="text-muted">Nama Paket</span>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  value={planName}
                  onChange={(e) => setPlanName(e.target.value)}
                  placeholder="Contoh: Pro"
                  className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm text-white outline-none focus:border-primary-500"
                />
              </label>

              <label className="space-y-1 text-xs">
                <span className="text-muted">Harga Bulanan (IDR)</span>
                <input
                  type="number"
                  required
                  min={0}
                  value={priceIdr}
                  onChange={(e) => setPriceIdr(e.target.value)}
                  className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm text-white outline-none focus:border-primary-500"
                />
              </label>

              <label className="space-y-1 text-xs">
                <span className="text-muted">Maks. Cabang (999 = Unlimited)</span>
                <input
                  type="number"
                  required
                  min={1}
                  value={maxBranches}
                  onChange={(e) => setMaxBranches(e.target.value)}
                  className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm text-white outline-none focus:border-primary-500"
                />
              </label>

              <label className="space-y-1 text-xs">
                <span className="text-muted">Maks. Member (Kosong = Unlimited)</span>
                <input
                  type="number"
                  min={1}
                  value={maxMembers}
                  onChange={(e) => setMaxMembers(e.target.value)}
                  placeholder="Unlimited"
                  className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm text-white outline-none focus:border-primary-500"
                />
              </label>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              {DEFAULT_FLAGS.map((f) => (
                <label
                  key={f.key}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-bg px-3 py-2 text-xs"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(flags[f.key])}
                    onChange={(e) =>
                      setFlags((prev) => ({ ...prev, [f.key]: e.target.checked }))
                    }
                    className="accent-primary-500"
                  />
                  <span>{f.label}</span>
                </label>
              ))}

              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-bg px-3 py-2 text-xs">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="accent-primary-500"
                />
                <span>Paket Aktif (Tampil Publik)</span>
              </label>
            </div>

            <div className="flex items-center gap-3">
              <Button type="submit" size="sm" disabled={savePlanMutation.isPending}>
                {savePlanMutation.isPending ? 'Menyimpan...' : 'Simpan Paket'}
              </Button>
              {savePlanMutation.isError && (
                <p className="text-xs text-red-400">Gagal menyimpan paket. Periksa input Anda.</p>
              )}
            </div>
          </form>
        )}

        <div className="space-y-2.5">
          {saasPlans.map((plan) => (
            <div
              key={plan.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-panel p-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold">{plan.name}</p>
                  <Badge tone={plan.is_active ? 'success' : 'warning'}>
                    {plan.is_active ? 'Aktif' : 'Nonaktif'}
                  </Badge>
                </div>
                <p className="mt-0.5 text-xs text-muted">
                  {formatIdr(plan.price_idr)} / bulan • Maks.{' '}
                  {plan.max_branches >= 999 ? 'Unlimited' : plan.max_branches} cabang •{' '}
                  {plan.max_members === null ? 'Unlimited member' : `Maks. ${plan.max_members} member`}
                </p>
              </div>
              <Button size="sm" variant="outline" onClick={() => openEditPlan(plan)}>
                <Pencil className="mr-1.5 h-3.5 w-3.5" />
                Edit
              </Button>
            </div>
          ))}
        </div>
      </Card>
      </div>
        </>
      )}

      {/* EDIT HERO BERANDA */}
      {activeTab === 'home' && (
        <>
          <div id="hero-editor">
        <Card className="space-y-4">
          <div>
            <h2 className="font-condensed text-2xl font-bold uppercase">Edit Hero Beranda</h2>
            <p className="text-xs text-muted">
              Atur headline, statistik kartu melayang, tombol CTA, dan gambar atlet di halaman utama.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveHeroMutation.mutate(heroForm);
            }}
            className="space-y-4"
          >
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="space-y-1 text-xs">
                <span className="text-muted">Baris 1 (Awal)</span>
                <input
                  type="text"
                  value={heroForm.line1_before}
                  onChange={(e) => setHeroForm({ ...heroForm, line1_before: e.target.value })}
                  className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm text-white outline-none focus:border-primary-500"
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="text-muted">Baris 1 (Aksen Olive)</span>
                <input
                  type="text"
                  value={heroForm.line1_accent}
                  onChange={(e) => setHeroForm({ ...heroForm, line1_accent: e.target.value })}
                  className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm text-white outline-none focus:border-primary-500"
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="text-muted">Baris 1 (Akhir)</span>
                <input
                  type="text"
                  value={heroForm.line1_after}
                  onChange={(e) => setHeroForm({ ...heroForm, line1_after: e.target.value })}
                  className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm text-white outline-none focus:border-primary-500"
                />
              </label>

              <label className="space-y-1 text-xs">
                <span className="text-muted">Baris 2 (Awal)</span>
                <input
                  type="text"
                  value={heroForm.line2_before}
                  onChange={(e) => setHeroForm({ ...heroForm, line2_before: e.target.value })}
                  className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm text-white outline-none focus:border-primary-500"
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="text-muted">Baris 2 (Aksen Olive)</span>
                <input
                  type="text"
                  value={heroForm.line2_accent}
                  onChange={(e) => setHeroForm({ ...heroForm, line2_accent: e.target.value })}
                  className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm text-white outline-none focus:border-primary-500"
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="text-muted">Baris 2 (Akhir)</span>
                <input
                  type="text"
                  value={heroForm.line2_after}
                  onChange={(e) => setHeroForm({ ...heroForm, line2_after: e.target.value })}
                  className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm text-white outline-none focus:border-primary-500"
                />
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <label className="space-y-1 text-xs">
                <span className="text-muted">Social Count</span>
                <input
                  type="text"
                  value={heroForm.social_count}
                  onChange={(e) => setHeroForm({ ...heroForm, social_count: e.target.value })}
                  className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm text-white outline-none focus:border-primary-500"
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="text-muted">Social Label</span>
                <input
                  type="text"
                  value={heroForm.social_label}
                  onChange={(e) => setHeroForm({ ...heroForm, social_label: e.target.value })}
                  className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm text-white outline-none focus:border-primary-500"
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="text-muted">Teks Tombol CTA</span>
                <input
                  type="text"
                  value={heroForm.cta_label}
                  onChange={(e) => setHeroForm({ ...heroForm, cta_label: e.target.value })}
                  className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm text-white outline-none focus:border-primary-500"
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="text-muted">Link Tombol CTA</span>
                <input
                  type="text"
                  value={heroForm.cta_to}
                  onChange={(e) => setHeroForm({ ...heroForm, cta_to: e.target.value })}
                  className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm text-white outline-none focus:border-primary-500"
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="text-muted">URL Gambar Hero (Opsional)</span>
                <input
                  type="text"
                  value={heroForm.image_url ?? ''}
                  onChange={(e) =>
                    setHeroForm({
                      ...heroForm,
                      image_url: e.target.value.trim() ? e.target.value : null,
                    })
                  }
                  placeholder="Kosong = gambar default"
                  className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm text-white outline-none focus:border-primary-500"
                />
              </label>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-muted">Statistik Slide Hero (PREV / NEXT)</p>
              <div className="grid gap-3 md:grid-cols-3">
                {heroForm.slides.map((slide, idx) => (
                  <div key={idx} className="grid grid-cols-2 gap-2 rounded-2xl border border-line bg-panel p-3">
                    <label className="space-y-0.5 text-[11px]">
                      <span className="text-muted">Hours</span>
                      <input
                        type="text"
                        value={slide.hours}
                        onChange={(e) => updateSlide(idx, 'hours', e.target.value)}
                        className="w-full rounded-lg border border-line bg-bg px-2 py-1 text-xs text-white"
                      />
                    </label>
                    <label className="space-y-0.5 text-[11px]">
                      <span className="text-muted">Kcal</span>
                      <input
                        type="text"
                        value={slide.kcal}
                        onChange={(e) => updateSlide(idx, 'kcal', e.target.value)}
                        className="w-full rounded-lg border border-line bg-bg px-2 py-1 text-xs text-white"
                      />
                    </label>
                    <label className="space-y-0.5 text-[11px]">
                      <span className="text-muted">Poses</span>
                      <input
                        type="text"
                        value={slide.poses}
                        onChange={(e) => updateSlide(idx, 'poses', e.target.value)}
                        className="w-full rounded-lg border border-line bg-bg px-2 py-1 text-xs text-white"
                      />
                    </label>
                    <label className="space-y-0.5 text-[11px]">
                      <span className="text-muted">Sets</span>
                      <input
                        type="text"
                        value={slide.sets}
                        onChange={(e) => updateSlide(idx, 'sets', e.target.value)}
                        className="w-full rounded-lg border border-line bg-bg px-2 py-1 text-xs text-white"
                      />
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" size="sm" disabled={saveHeroMutation.isPending}>
                {saveHeroMutation.isPending ? 'Menyimpan...' : 'Simpan Hero Beranda'}
              </Button>
              {heroSavedMsg && <span className="text-xs text-primary-500">{heroSavedMsg}</span>}
              {saveHeroMutation.isError && (
                <span className="text-xs text-red-400">Gagal menyimpan perubahan hero.</span>
              )}
            </div>
          </form>
        </Card>
      </div>
          <LandingSectionsCmsEditor />
        </>
      )}

      {activeTab === 'packages' && <PackagesCmsEditor />}
      {activeTab === 'features' && <FeaturesCmsEditor />}
      {activeTab === 'news' && <NewsCmsEditor />}
      {activeTab === 'footer' && <FooterCmsEditor />}

      {activeTab === 'overview' && (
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
      )}
    </DashboardLayout>
  );
}
