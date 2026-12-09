import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Building2,
  Check,
  ChevronDown,
  CreditCard,
  Crown,
  Layers,
  Palette,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiFetch } from '@/api/client';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/Button';
import { DEFAULT_PACKAGES_PAGE_CMS, useCmsSection } from '@/lib/cms';
import { cn, formatIdr } from '@/lib/utils';
import type { ApiEnvelope, SaasPlan } from '@/types/api';

type BillingCycle = 'monthly' | 'yearly';

const FALLBACK_SAAS_PLANS: SaasPlan[] = [
  {
    id: 'starter',
    name: 'Starter',
    price_idr: 499000,
    max_branches: 1,
    max_members: 300,
    feature_flags: {
      multi_branch: false,
      pt_module: false,
      turnstile_gate: false,
      custom_domain: false,
      csv_import: false,
    },
    is_active: true,
    created_at: '',
  },
  {
    id: 'pro',
    name: 'Pro',
    price_idr: 999000,
    max_branches: 10,
    max_members: null,
    feature_flags: {
      multi_branch: true,
      pt_module: true,
      turnstile_gate: true,
      custom_domain: true,
      csv_import: true,
    },
    is_active: true,
    created_at: '',
  },
  {
    id: 'enterprise',
    name: 'Enterprise White-Label',
    price_idr: 2499000,
    max_branches: 999,
    max_members: null,
    feature_flags: {
      multi_branch: true,
      pt_module: true,
      turnstile_gate: true,
      custom_domain: true,
      csv_import: true,
    },
    is_active: true,
    created_at: '',
  },
];

const SAAS_FAQS = [
  {
    q: 'Apakah saya bisa menggunakan domain dan brand gym sendiri (White-Label)?',
    a: 'Ya. Pada paket dengan fitur Custom Domain & White-Label, Anda dapat mengatur nama gym, logo, favicon, palet warna primer/sekunder, serta menghubungkan domain sendiri.',
  },
  {
    q: 'Bagaimana proses onboarding dan migrasi data member lama?',
    a: 'Setelah tenant aktif, pengelola gym dapat langsung mengimpor daftar member yang sudah ada menggunakan fitur CSV Import tanpa harus input satu per satu.',
  },
  {
    q: 'Apakah biaya berlangganan SaaS sudah termasuk integrasi payment gateway?',
    a: 'Platform sudah siap terhubung dengan kredensial Midtrans atau Xendit milik gym Anda sendiri sehingga pembayaran QRIS dan Virtual Account dari member langsung masuk ke rekening bisnis Anda.',
  },
  {
    q: 'Bisakah saya upgrade paket sewaktu-waktu?',
    a: 'Tentu. Saat jumlah cabang atau kebutuhan modul bertambah, paket tenant dapat langsung di-upgrade melalui SuperAdmin tanpa downtime.',
  },
];

function getPlanTagline(plan: SaasPlan): string {
  const lower = plan.name.toLowerCase();
  if (lower.includes('starter')) {
    return 'Ideal untuk studio fitness atau 1 cabang gym yang baru bertumbuh.';
  }
  if (lower.includes('enterprise')) {
    return 'Solusi skala franchise & korporasi dengan kapasitas penuh dan white-label.';
  }
  if (lower.includes('pro')) {
    return 'Paket lengkap untuk gym modern & jaringan multi-cabang dengan branding sendiri.';
  }
  return `Paket SaaS untuk operasional hingga ${plan.max_branches >= 999 ? 'unlimited' : plan.max_branches
    } cabang gym.`;
}

function getPlanFeatures(plan: SaasPlan): { label: string; included: boolean }[] {
  const flags = plan.feature_flags ?? {};
  const branchesText =
    plan.max_branches >= 999
      ? 'Unlimited Cabang & Franchise'
      : plan.max_branches === 1
        ? '1 Lokasi Cabang Gym'
        : `Hingga ${plan.max_branches} Cabang Gym`;
  const membersText =
    plan.max_members === null
      ? 'Unlimited Member Aktif & Staf'
      : `Hingga ${plan.max_members} Member Aktif`;

  return [
    { label: branchesText, included: true },
    { label: membersText, included: true },
    { label: 'QR Code, RFID Check-In & Kasir POS', included: true },
    { label: 'Modul Personal Trainer & Komisi', included: Boolean(flags.pt_module) },
    { label: 'Integrasi Turnstile Gate Otomatis', included: Boolean(flags.turnstile_gate) },
    { label: 'Custom Domain & White-Label Branding', included: Boolean(flags.custom_domain) },
    { label: 'Bulk Import Data Member via CSV', included: Boolean(flags.csv_import) },
  ];
}

export function PackagesPage() {
  const [billing, setBilling] = useState<BillingCycle>('monthly');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const cms = useCmsSection('packages_page', DEFAULT_PACKAGES_PAGE_CMS);

  const { data, isLoading } = useQuery({
    queryKey: ['public-saas-plans'],
    queryFn: () => apiFetch<ApiEnvelope<SaasPlan[]>>('/api/public/saas-plans', {}, false),
    retry: false,
  });

  const plans = data?.data && data.data.length > 0 ? data.data : FALLBACK_SAAS_PLANS;

  const featuredId = useMemo(() => {
    const proPlan = plans.find((p) => p.name.toLowerCase().includes('pro'));
    if (proPlan) return proPlan.id;
    if (plans.length >= 3) return plans[1].id;
    return plans[0]?.id ?? '';
  }, [plans]);

  return (
    <div className="min-h-screen bg-[#070709] text-white">
      <Navbar />

      {/* HERO HEADER */}
      <section className="relative overflow-hidden px-4 pb-12 pt-32 sm:px-6 lg:px-8 lg:pb-16 lg:pt-36">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              'radial-gradient(circle at 50% 15%, rgba(191,254,0,0.14), rgba(191,254,0,0.03) 38%, transparent 68%)',
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1160px] text-center">
          <h1 className="font-fitnaya text-4xl font-extrabold leading-[0.98] tracking-tight text-[#eef6d2] sm:text-6xl lg:text-[5.25rem]">
            {cms.hero_line1_before}{' '}
            <span className="text-[#78844c]">{cms.hero_line1_accent}</span>{' '}
            {cms.hero_line1_after}
            <br />
            {cms.hero_line2_before}{' '}
            <span className="text-[#78844c]">{cms.hero_line2_accent}</span>{' '}
            {cms.hero_line2_after}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-neutral-400 sm:text-base">
            {cms.hero_subtitle}
          </p>

          {/* Billing Cycle Toggle */}
          <div className="mt-10 inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#111216] p-1">
            <button
              type="button"
              onClick={() => setBilling('monthly')}
              className={cn(
                'rounded-full px-5 py-2 text-xs font-semibold transition-all sm:text-sm',
                billing === 'monthly'
                  ? 'bg-[#bffe00] text-[#070709] shadow-sm'
                  : 'text-neutral-400 hover:text-white',
              )}
            >
              Tagihan Bulanan
            </button>
            <button
              type="button"
              onClick={() => setBilling('yearly')}
              className={cn(
                'inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold transition-all sm:text-sm',
                billing === 'yearly'
                  ? 'bg-[#bffe00] text-[#070709] shadow-sm'
                  : 'text-neutral-400 hover:text-white',
              )}
            >
              <span>Tagihan Tahunan</span>
              <span
                className={cn(
                  'rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide',
                  billing === 'yearly'
                    ? 'bg-[#070709] text-[#bffe00]'
                    : 'bg-[#bffe00]/15 text-[#bffe00]',
                )}
              >
                Hemat 20%
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* SAAS PRICING GRID */}
      <section className="mx-auto max-w-[1260px] px-4 pb-20 sm:px-6 lg:px-8">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-[460px] animate-pulse rounded-3xl border border-white/10 bg-[#111216] p-7"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {plans.map((plan) => {
              const isFeatured = plan.id === featuredId;
              const monthlyPrice = plan.price_idr;
              const yearlyMonthlyPrice = Math.round(plan.price_idr * 0.8);
              const activePrice = billing === 'yearly' ? yearlyMonthlyPrice : monthlyPrice;
              const yearlyTotal = yearlyMonthlyPrice * 12;
              const features = getPlanFeatures(plan);

              return (
                <div
                  key={plan.id}
                  className={cn(
                    'relative flex flex-col justify-between rounded-3xl border p-7 transition-all duration-300',
                    isFeatured
                      ? 'border-[#bffe00]/70 bg-gradient-to-b from-[#1a1f10] via-[#11130d] to-[#0c0d0a] shadow-[0_20px_55px_rgba(191,254,0,0.12)]'
                      : 'border-white/10 bg-[#111216] hover:border-white/25',
                  )}
                >
                  {isFeatured && (
                    <div className="absolute -top-3.5 left-7 inline-flex items-center gap-1.5 rounded-full bg-[#bffe00] px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#070709]">
                      <Crown className="h-3.5 w-3.5" />
                      Paling Populer
                    </div>
                  )}

                  <div>
                    {/* Plan header */}
                    <div>
                      <h2 className="font-display text-2xl font-bold text-white">{plan.name}</h2>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-neutral-300">
                          <Building2 className="h-3 w-3 text-[#bffe00]" />
                          {plan.max_branches >= 999
                            ? 'Unlimited Cabang'
                            : `${plan.max_branches} Cabang`}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-neutral-300">
                          <Users className="h-3 w-3 text-[#bffe00]" />
                          {plan.max_members === null
                            ? 'Unlimited Member'
                            : `Maks. ${plan.max_members} Member`}
                        </span>
                      </div>
                    </div>

                    {/* Price */}
                    <div className="mt-6 border-b border-white/10 pb-6">
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                          {formatIdr(activePrice)}
                        </span>
                        <span className="text-xs font-medium text-neutral-400">/ bulan</span>
                      </div>
                      {billing === 'yearly' ? (
                        <p className="mt-1.5 text-xs text-neutral-400">
                          Dibayar tahunan{' '}
                          <span className="font-semibold text-[#bffe00]">
                            {formatIdr(yearlyTotal)}
                          </span>{' '}
                          / tahun
                        </p>
                      ) : (
                        <p className="mt-1.5 text-xs text-neutral-500">
                          Tanpa kontrak jangka panjang • Batalkan kapan saja
                        </p>
                      )}
                      <p className="mt-3 text-sm leading-relaxed text-neutral-400">
                        {getPlanTagline(plan)}
                      </p>
                    </div>

                    {/* Features list */}
                    <ul className="mt-6 space-y-3 text-sm">
                      {features.map((feat) => (
                        <li
                          key={feat.label}
                          className={cn(
                            'flex items-start gap-2.5',
                            feat.included ? 'text-neutral-200' : 'text-neutral-500',
                          )}
                        >
                          {feat.included ? (
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#bffe00]" />
                          ) : (
                            <X className="mt-0.5 h-4 w-4 shrink-0 text-neutral-600" />
                          )}
                          <span>{feat.label}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* CTA */}
                  <div className="mt-8">
                    <Button
                      to={`/register?saas_plan=${encodeURIComponent(plan.id)}&billing=${billing}`}
                      variant={isFeatured ? 'primary' : 'outline'}
                      className={cn(
                        'w-full justify-center rounded-xl py-3 text-sm font-bold',
                        isFeatured
                          ? 'bg-[#bffe00] text-[#070709] hover:bg-[#d2ff4d]'
                          : 'border-white/15 text-white hover:border-[#bffe00] hover:text-[#bffe00]',
                      )}
                    >
                      Pilih Paket {plan.name}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* INCLUDED IN EVERY SAAS PLAN */}
      <section className="border-y border-white/5 bg-[#0b0c0e] px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1260px]">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-fitnaya text-3xl font-extrabold leading-tight tracking-tight text-[#eef6d2] sm:text-5xl">
              {cms.foundations_line1}
              <br />
              <span className="text-[#78844c]">{cms.foundations_line2}</span>
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-neutral-400 sm:text-sm">
              {cms.foundations_subtitle}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Layers,
                title: 'Isolasi Data Multi-Tenant',
                desc: 'Setiap tenant memiliki ruang data terpisah yang aman dengan kontrol feature flags.',
              },
              {
                icon: Palette,
                title: 'Branding Dinamis',
                desc: 'Sesuaikan logo, warna primer/sekunder, dan identitas portal untuk setiap tenant.',
              },
              {
                icon: CreditCard,
                title: 'Siap Payment & Pajak',
                desc: 'Mendukung checkout digital QRIS/VA serta perhitungan tarif PPN dan service fee.',
              },
              {
                icon: ShieldCheck,
                title: '5-Role Access Control',
                desc: 'Hak akses terpisah untuk Member, Trainer, Staff, Owner, dan SuperAdmin.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-white/10 bg-[#111216] p-6"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#bffe00]/15 text-[#bffe00]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-white">{item.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-neutral-400">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="text-center">
          <h2 className="font-fitnaya text-3xl font-extrabold leading-tight tracking-tight text-[#eef6d2] sm:text-5xl">
            {cms.faq_line1}
            <br />
            <span className="text-[#78844c]">{cms.faq_line2}</span>
          </h2>
          <p className="mt-3 text-xs leading-relaxed text-neutral-400 sm:text-sm">
            {cms.faq_subtitle}
          </p>
        </div>

        <div className="mt-8 space-y-3">
          {(cms.faqs?.length ? cms.faqs : SAAS_FAQS).map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-2xl border border-white/10 bg-[#111216]"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-white transition hover:bg-white/[0.02]"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={cn(
                      'h-4 w-4 shrink-0 text-[#bffe00] transition-transform duration-200',
                      isOpen && 'rotate-180',
                    )}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-white/5 px-5 py-4 text-xs leading-relaxed text-neutral-400 sm:text-sm">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* BOTTOM CTA BANNER */}
      <section className="mx-auto max-w-[1200px] px-4 pb-20 pt-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[32px] bg-[#b4ef00] px-6 py-14 text-center text-[#070709] shadow-[0_24px_60px_rgba(180,239,0,0.16)] sm:px-12 sm:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[55%] opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(45deg, rgba(0,0,0,0.22) 25%, transparent 25%), linear-gradient(-45deg, rgba(0,0,0,0.22) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(0,0,0,0.22) 75%), linear-gradient(-45deg, transparent 75%, rgba(0,0,0,0.22) 75%)',
              backgroundSize: '48px 48px',
              backgroundPosition: '0 0, 0 24px, 24px -24px, -24px 0',
              maskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 100%)',
              WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 100%)',
            }}
          />

          <div className="relative z-10 mx-auto max-w-2xl">
            <h2 className="font-fitnaya text-2xl font-extrabold tracking-tight sm:text-4xl">
              {cms.cta_title}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-xs font-medium text-[#070709]/80 sm:text-sm">
              {cms.cta_subtitle}
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                to="/login"
                className="inline-flex h-11 w-full items-center justify-center rounded-full bg-[#070709] px-7 text-sm font-bold text-white transition hover:bg-[#191b16] sm:w-auto"
              >
                Masuk Portal
              </Link>
              <Link
                to="/fitur"
                className="inline-flex h-11 w-full items-center justify-center rounded-full border border-[#070709]/30 bg-white/40 px-7 text-sm font-bold text-[#070709] transition hover:bg-white/70 sm:w-auto"
              >
                Lihat Fitur
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
