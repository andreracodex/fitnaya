import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Building2,
  CalendarClock,
  Check,
  ChevronDown,
  Crown,
  Dumbbell,
  QrCode,
  Snowflake,
  Sparkles,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiFetch } from '@/api/client';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/Button';
import { cn, formatIdr } from '@/lib/utils';
import type { ApiEnvelope, MembershipPlan } from '@/types/api';

const FALLBACK_PLANS: MembershipPlan[] = [
  {
    id: 'starter-monthly',
    name: 'Starter Monthly',
    description: 'Cocok untuk kamu yang baru mulai membangun rutinitas latihan di 1 cabang pilihan.',
    duration_days: 30,
    price_idr: 349000,
    max_members: 1,
    freeze_fee_idr: 50000,
    max_freeze_days: 7,
    is_all_branch: false,
  },
  {
    id: 'pro-quarterly',
    name: 'Pro All-Access',
    description: 'Paket terpopuler dengan akses penuh ke seluruh cabang, kelas grup, dan kuota freeze lebih panjang.',
    duration_days: 90,
    price_idr: 899000,
    max_members: 1,
    freeze_fee_idr: 35000,
    max_freeze_days: 14,
    is_all_branch: true,
  },
  {
    id: 'elite-annual',
    name: 'Elite Annual',
    description: 'Komitmen 1 tahun penuh dengan harga per bulan paling hemat, prioritas booking, dan akses semua cabang.',
    duration_days: 365,
    price_idr: 2999000,
    max_members: 1,
    freeze_fee_idr: 0,
    max_freeze_days: 30,
    is_all_branch: true,
  },
  {
    id: 'duo-partner',
    name: 'Duo Partner',
    description: 'Latihan bareng pasangan atau teman lebih hemat untuk 2 orang dalam satu paket aktif.',
    duration_days: 30,
    price_idr: 599000,
    max_members: 2,
    freeze_fee_idr: 50000,
    max_freeze_days: 10,
    is_all_branch: true,
  },
];

const FAQS = [
  {
    q: 'Bagaimana cara mengaktifkan membership setelah memilih paket?',
    a: 'Klik tombol Pilih Paket untuk mendaftar atau masuk ke akun member. Setelah pembayaran melalui QRIS, Virtual Account, atau e-wallet terkonfirmasi, QR Code akses gate langsung aktif otomatis.',
  },
  {
    q: 'Apa itu fitur Freeze Membership dan bagaimana biayanya?',
    a: 'Fitur Freeze memungkinkan kamu menjeda masa aktif keanggotaan saat sedang cuti, dinas luar kota, atau pemulihan. Biaya freeze dan batas hari maksimal mengikuti ketentuan masing-masing paket.',
  },
  {
    q: 'Apakah paket All-Branch bisa digunakan di semua lokasi gym?',
    a: 'Ya. Paket dengan label Semua Cabang mengizinkan kamu melakukan QR/RFID check-in serta booking kelas di seluruh jaringan cabang yang terhubung.',
  },
  {
    q: 'Apakah saya bisa upgrade paket di tengah masa aktif?',
    a: 'Bisa. Kamu dapat menghubungi staf resepsionis atau langsung melakukan perpanjangan/upgrade dari Portal Member sebelum masa aktif berakhir.',
  },
];

type DurationFilter = 'all' | 'monthly' | 'quarterly' | 'yearly';

function formatDurationLabel(days: number): string {
  if (days >= 360) return `${Math.round(days / 365)} Tahun (${days} Hari)`;
  if (days >= 28 && days % 30 === 0) {
    const months = days / 30;
    return months === 1 ? '1 Bulan (30 Hari)' : `${months} Bulan (${days} Hari)`;
  }
  return `${days} Hari`;
}

export function PackagesPage() {
  const [filter, setFilter] = useState<DurationFilter>('all');
  const [onlyAllBranch, setOnlyAllBranch] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const { data, isLoading } = useQuery({
    queryKey: ['public-plans'],
    queryFn: () => apiFetch<ApiEnvelope<MembershipPlan[]>>('/api/plans', {}, false),
    retry: false,
  });

  const rawPlans = data?.data && data.data.length > 0 ? data.data : FALLBACK_PLANS;
  const isUsingFallback = !data?.data || data.data.length === 0;

  const filteredPlans = useMemo(() => {
    return rawPlans.filter((plan) => {
      if (onlyAllBranch && !plan.is_all_branch) return false;
      if (filter === 'monthly') return plan.duration_days <= 35;
      if (filter === 'quarterly') return plan.duration_days > 35 && plan.duration_days < 300;
      if (filter === 'yearly') return plan.duration_days >= 300;
      return true;
    });
  }, [rawPlans, filter, onlyAllBranch]);

  const featuredId = useMemo(() => {
    const allBranchMid = rawPlans.find((p) => p.is_all_branch && p.duration_days >= 60 && p.duration_days < 300);
    if (allBranchMid) return allBranchMid.id;
    return rawPlans[1]?.id ?? rawPlans[0]?.id ?? '';
  }, [rawPlans]);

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

        <div className="relative z-10 mx-auto max-w-4xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#bffe00]/30 bg-[#bffe00]/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[#bffe00]">
            <Sparkles className="h-3.5 w-3.5" />
            Membership &amp; Paket Harga
          </span>
          <h1 className="mt-6 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Investasi Terbaik untuk{' '}
            <span className="text-[#bffe00]">Performa &amp; Tubuhmu</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-neutral-400 sm:text-base">
            Pilih paket keanggotaan yang sesuai dengan target latihanmu. Harga transparan tanpa
            biaya tersembunyi, lengkap dengan akses QR gate, booking kelas, dan opsi freeze
            fleksibel.
          </p>

          {/* Filter Bar */}
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <div className="inline-flex flex-wrap items-center justify-center gap-1 rounded-full border border-white/10 bg-[#111216] p-1">
              {(
                [
                  { id: 'all', label: 'Semua Paket' },
                  { id: 'monthly', label: 'Bulanan' },
                  { id: 'quarterly', label: '3–6 Bulan' },
                  { id: 'yearly', label: 'Tahunan' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={cn(
                    'rounded-full px-4 py-1.5 text-xs font-semibold transition-all sm:text-sm',
                    filter === tab.id
                      ? 'bg-[#bffe00] text-[#070709] shadow-sm'
                      : 'text-neutral-400 hover:text-white',
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setOnlyAllBranch((v) => !v)}
              className={cn(
                'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all sm:text-sm',
                onlyAllBranch
                  ? 'border-[#bffe00]/60 bg-[#bffe00]/15 text-[#bffe00]'
                  : 'border-white/10 bg-[#111216] text-neutral-300 hover:border-white/25',
              )}
            >
              <Building2 className="h-4 w-4" />
              Semua Cabang Saja
            </button>
          </div>
        </div>
      </section>

      {/* PRICING GRID */}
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
        ) : filteredPlans.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-[#111216] p-12 text-center">
            <Dumbbell className="mx-auto h-10 w-10 text-neutral-500" />
            <h3 className="mt-4 text-lg font-bold text-white">Tidak ada paket pada filter ini</h3>
            <p className="mt-2 text-sm text-neutral-400">
              Coba ubah filter durasi atau matikan filter Semua Cabang untuk melihat paket lainnya.
            </p>
            <button
              type="button"
              onClick={() => {
                setFilter('all');
                setOnlyAllBranch(false);
              }}
              className="mt-6 rounded-full bg-[#bffe00] px-6 py-2.5 text-sm font-bold text-[#070709] transition hover:brightness-110"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredPlans.map((plan) => {
              const isFeatured = plan.id === featuredId;
              const monthlyApprox = Math.round((plan.price_idr / Math.max(plan.duration_days, 1)) * 30);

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
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="font-display text-2xl font-bold text-white">{plan.name}</h2>
                        <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-neutral-400">
                          <CalendarClock className="h-3.5 w-3.5 text-[#bffe00]" />
                          {formatDurationLabel(plan.duration_days)}
                        </p>
                      </div>
                      {plan.is_all_branch && (
                        <span className="shrink-0 rounded-full border border-[#bffe00]/30 bg-[#bffe00]/10 px-2.5 py-1 text-[11px] font-semibold text-[#bffe00]">
                          All-Branch
                        </span>
                      )}
                    </div>

                    {/* Price */}
                    <div className="mt-6 border-b border-white/10 pb-6">
                      <div className="flex items-baseline gap-2">
                        <span className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                          {formatIdr(plan.price_idr)}
                        </span>
                      </div>
                      {plan.duration_days > 35 && (
                        <p className="mt-1.5 text-xs text-neutral-400">
                          Setara <span className="font-semibold text-[#bffe00]">{formatIdr(monthlyApprox)}</span> / bulan
                        </p>
                      )}
                      {plan.description && (
                        <p className="mt-3 text-sm leading-relaxed text-neutral-400">
                          {plan.description}
                        </p>
                      )}
                    </div>

                    {/* Features list */}
                    <ul className="mt-6 space-y-3 text-sm text-neutral-200">
                      <li className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#bffe00]" />
                        <span>
                          {plan.is_all_branch
                            ? 'Akses ke seluruh cabang & studio partner'
                            : 'Akses penuh di cabang utama terdaftar'}
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#bffe00]" />
                        <span>
                          {plan.max_members > 1
                            ? `Berlaku untuk hingga ${plan.max_members} member`
                            : 'Keanggotaan personal (1 member)'}
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#bffe00]" />
                        <span>QR Code &amp; RFID check-in tanpa antre</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#bffe00]" />
                        <span>Booking kelas reguler &amp; waitlist otomatis</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <Snowflake className="mt-0.5 h-4 w-4 shrink-0 text-[#bffe00]" />
                        <span>
                          {plan.max_freeze_days > 0
                            ? `Freeze hingga ${plan.max_freeze_days} hari (${
                                plan.freeze_fee_idr === 0
                                  ? 'Gratis'
                                  : `biaya ${formatIdr(plan.freeze_fee_idr)}`
                              })`
                            : 'Tidak termasuk kuota freeze membership'}
                        </span>
                      </li>
                    </ul>
                  </div>

                  {/* CTA */}
                  <div className="mt-8">
                    <Button
                      to={`/register?plan=${encodeURIComponent(plan.id)}`}
                      variant={isFeatured ? 'primary' : 'outline'}
                      className={cn(
                        'w-full justify-center rounded-xl py-3 text-sm font-bold',
                        isFeatured
                          ? 'bg-[#bffe00] text-[#070709] hover:bg-[#d2ff4d]'
                          : 'border-white/15 text-white hover:border-[#bffe00] hover:text-[#bffe00]',
                      )}
                    >
                      Pilih Paket Ini
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {isUsingFallback && !isLoading && (
          <p className="mt-6 text-center text-xs text-neutral-500">
            Menampilkan katalog paket default. Harga dan ketersediaan paket dapat disesuaikan
            langsung oleh pengelola gym melalui Portal Owner.
          </p>
        )}
      </section>

      {/* INCLUDED IN EVERY PLAN */}
      <section className="border-y border-white/5 bg-[#0b0c0e] px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1260px]">
          <div className="text-center">
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              Sudah Termasuk di Semua Paket
            </h2>
            <p className="mt-2 text-sm text-neutral-400">
              Setiap member mendapatkan pengalaman latihan modern berbasis digital.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: QrCode,
                title: 'Akses QR & RFID Cepat',
                desc: 'Tap atau scan langsung di gate masuk tanpa kartu fisik yang mudah hilang.',
              },
              {
                icon: CalendarClock,
                title: 'Booking Kelas Real-Time',
                desc: 'Amankan slot kelas favoritmu dan dapatkan notifikasi jika kursi waitlist tersedia.',
              },
              {
                icon: Snowflake,
                title: 'Kontrol Freeze Mandiri',
                desc: 'Ajukan jeda keanggotaan kapan saja langsung dari dashboard member.',
              },
              {
                icon: Users,
                title: 'Progress & PT Tracking',
                desc: 'Pantau catatan sesi Personal Trainer, komposisi tubuh, dan riwayat latihan.',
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
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Pertanyaan Seputar Paket
          </h2>
          <p className="mt-2 text-sm text-neutral-400">
            Informasi cepat mengenai aktivasi, freeze, dan penggunaan fasilitas.
          </p>
        </div>

        <div className="mt-8 space-y-3">
          {FAQS.map((item, idx) => {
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

        <div className="mt-10 rounded-2xl border border-[#bffe00]/25 bg-[#12160c] p-6 text-center sm:flex sm:items-center sm:justify-between sm:text-left">
          <div>
            <h3 className="text-base font-bold text-white">Masih bingung memilih paket?</h3>
            <p className="mt-1 text-xs text-neutral-400 sm:text-sm">
              Daftar akun gratis terlebih dahulu atau konsultasi langsung dengan tim gym kami.
            </p>
          </div>
          <Link
            to="/register"
            className="mt-4 inline-flex shrink-0 items-center justify-center rounded-full bg-[#bffe00] px-6 py-2.5 text-xs font-bold text-[#070709] transition hover:brightness-110 sm:mt-0 sm:text-sm"
          >
            Daftar Sekarang
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
