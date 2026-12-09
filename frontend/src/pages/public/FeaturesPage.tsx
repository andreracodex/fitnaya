import { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Building2,
  CalendarCheck2,
  CreditCard,
  Dumbbell,
  Layers,
  Palette,
  QrCode,
  ShieldCheck,
  ShoppingBag,
  Snowflake,
  TrendingUp,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { cn } from '@/lib/utils';

type FeatureCategory = 'all' | 'member' | 'trainer' | 'staff' | 'owner';

interface FeatureItem {
  id: string;
  category: Exclude<FeatureCategory, 'all'>;
  categoryLabel: string;
  icon: LucideIcon;
  title: string;
  desc: string;
  highlights: string[];
}

const FEATURES: FeatureItem[] = [
  {
    id: 'qr-rfid',
    category: 'member',
    categoryLabel: 'Member',
    icon: QrCode,
    title: 'QR & RFID Turnstile Check-In',
    desc: 'Akses masuk gym instan menggunakan QR Code dinamis di dashboard member atau kartu RFID fisik.',
    highlights: [
      'Validasi status paket aktif real-time',
      'Mendukung akses lintas cabang (All-Branch)',
      'Riwayat kunjungan tercatat otomatis',
    ],
  },
  {
    id: 'class-waitlist',
    category: 'member',
    categoryLabel: 'Member',
    icon: CalendarCheck2,
    title: 'Booking Kelas & Auto-Waitlist',
    desc: 'Pesan slot kelas grup dengan penguncian kuota real-time dan promosi otomatis jika ada peserta yang batal.',
    highlights: [
      'Jadwal kelas interaktif per cabang & instruktur',
      'Antrean waitlist otomatis saat kelas penuh',
      'Pengingat jadwal sebelum kelas dimulai',
    ],
  },
  {
    id: 'freeze-membership',
    category: 'member',
    categoryLabel: 'Member',
    icon: Snowflake,
    title: 'Freeze Membership Fleksibel',
    desc: 'Jeda masa aktif keanggotaan saat sedang berhalangan, cuti, atau pemulihan tanpa kehilangan sisa hari.',
    highlights: [
      'Batas hari freeze & biaya sesuai ketentuan paket',
      'Pengajuan langsung dari Portal Member',
      'Tanggal berakhir paket otomatis menyesuaikan',
    ],
  },
  {
    id: 'loyalty-metrics',
    category: 'member',
    categoryLabel: 'Member',
    icon: Activity,
    title: 'Body Metrics & Poin Loyalitas',
    desc: 'Pantau perkembangan kebugaran sekaligus kumpulkan poin dari aktivitas latihan dan program referral.',
    highlights: [
      'Catatan berat badan, komposisi tubuh & progres',
      'Kode referral unik untuk mengajak teman',
      'Tukar poin loyalitas untuk benefit tambahan',
    ],
  },
  {
    id: 'pt-scheduling',
    category: 'trainer',
    categoryLabel: 'Personal Trainer',
    icon: Dumbbell,
    title: 'Manajemen Sesi PT 1-on-1',
    desc: 'Atur jadwal ketersediaan Personal Trainer, terima booking klien, dan kelola kuota sesi dengan rapi.',
    highlights: [
      'Kalender ketersediaan trainer real-time',
      'Tracking sisa kuota sesi PT per member',
      'Check-in & verifikasi penyelesaian sesi',
    ],
  },
  {
    id: 'trainer-commission',
    category: 'trainer',
    categoryLabel: 'Personal Trainer',
    icon: TrendingUp,
    title: 'Progres Klien & Komisi Trainer',
    desc: 'Dokumentasikan pencapaian latihan setiap klien sekaligus pantau rekap komisi dari sesi yang selesai.',
    highlights: [
      'Log evaluasi latihan per pertemuan',
      'Perhitungan komisi otomatis & transparan',
      'Riwayat performa trainer per periode',
    ],
  },
  {
    id: 'pos-shift',
    category: 'staff',
    categoryLabel: 'Staff & Kasir',
    icon: ShoppingBag,
    title: 'Kasir POS & Manajemen Shift',
    desc: 'Proses penjualan suplemen, minuman, merchandise, dan walk-in pass lengkap dengan tutup buku shift kasir.',
    highlights: [
      'Pencatatan transaksi tunai & non-tunai',
      'Rekap kas buka/tutup shift harian',
      'Terintegrasi dengan stok & laporan pendapatan',
    ],
  },
  {
    id: 'gate-desk',
    category: 'staff',
    categoryLabel: 'Staff & Kasir',
    icon: Users,
    title: 'Validasi Gate & Meja Resepsionis',
    desc: 'Bantu staf operasional memantau arus keluar-masuk member, verifikasi manual, dan penanganan kendala.',
    highlights: [
      'Pencarian cepat profil & status member',
      'Log check-in harian secara langsung',
      'Dukungan aktivasi & perpanjangan di tempat',
    ],
  },
  {
    id: 'multi-branch',
    category: 'owner',
    categoryLabel: 'Owner & SaaS',
    icon: Building2,
    title: 'Multi-Cabang Terpusat',
    desc: 'Pantau seluruh lokasi gym dari satu panel kendali tanpa perlu berpindah akun atau sistem terpisah.',
    highlights: [
      'Paket khusus cabang maupun All-Branch',
      'Perbandingan performa & okupansi antar cabang',
      'Pengaturan jadwal & staf per lokasi',
    ],
  },
  {
    id: 'whitelabel',
    category: 'owner',
    categoryLabel: 'Owner & SaaS',
    icon: Palette,
    title: 'White-Label & Custom Domain',
    desc: 'Tampilkan identitas brand gym kamu sendiri dengan logo, warna tema, dan domain khusus tanpa jejak vendor.',
    highlights: [
      'Kustomisasi nama gym, logo, favicon & palet warna',
      'Isolasi data tenant yang aman (SaaS Multi-Tenant)',
      'Siap dipakai untuk satu gym maupun jaringan franchise',
    ],
  },
  {
    id: 'payment-notif',
    category: 'owner',
    categoryLabel: 'Owner & SaaS',
    icon: CreditCard,
    title: 'Payment Gateway, Notifikasi & Pajak',
    desc: 'Otomatisasi penagihan membership dengan pembayaran digital, pengingat otomatis, dan kalkulasi PPN.',
    highlights: [
      'Integrasi Midtrans / Xendit (QRIS, VA, e-Wallet)',
      'Notifikasi WhatsApp & email SMTP otomatis',
      'Konfigurasi tarif PPN & service fee per tenant',
    ],
  },
  {
    id: 'rbac-security',
    category: 'owner',
    categoryLabel: 'Owner & SaaS',
    icon: ShieldCheck,
    title: 'Role-Based Access & Audit Log',
    desc: 'Jaga keamanan operasional dengan pemisahan hak akses ketat untuk Member, Trainer, Staff, Owner, dan SuperAdmin.',
    highlights: [
      'Autentikasi JWT & refresh token aman',
      'Kontrol feature flags per tenant',
      'Jejak aktivitas sistem untuk keperluan audit',
    ],
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Pilih Paket & Daftar',
    desc: 'Calon member memilih paket durasi & akses cabang lalu mendaftar dalam hitungan menit.',
  },
  {
    step: '02',
    title: 'Pembayaran Otomatis',
    desc: 'Tagihan diproses melalui payment gateway dan status keanggotaan langsung aktif saat lunas.',
  },
  {
    step: '03',
    title: 'Check-In QR & Booking',
    desc: 'Member scan QR di turnstile, memesan kelas, atau menjadwalkan sesi bersama Personal Trainer.',
  },
  {
    step: '04',
    title: 'Laporan & Kontrol Penuh',
    desc: 'Owner memantau okupansi, penjualan POS, pajak, dan pertumbuhan cabang secara real-time.',
  },
];

export function FeaturesPage() {
  const [category, setCategory] = useState<FeatureCategory>('all');

  const visibleFeatures = useMemo(() => {
    if (category === 'all') return FEATURES;
    return FEATURES.filter((f) => f.category === category);
  }, [category]);

  return (
    <div className="min-h-screen bg-[#070709] text-white">
      <Navbar />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden px-4 pb-12 pt-32 sm:px-6 lg:px-8 lg:pb-16 lg:pt-36">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              'radial-gradient(circle at 50% 18%, rgba(191,254,0,0.14), rgba(191,254,0,0.03) 38%, transparent 68%)',
          }}
        />

        <div className="relative z-10 mx-auto max-w-4xl text-center">
          <h1 className="font-fitnaya text-4xl font-extrabold leading-[1.02] tracking-tight text-[#eef6d2] sm:text-5xl lg:text-6xl">
            Satu <span className="text-[#78844c]">Ekosistem</span> Lengkap untuk
            <br />
            Operasional <span className="text-[#78844c]">Gym Modern</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-neutral-400 sm:text-base">
            Dirancang untuk menghubungkan member, personal trainer, staf resepsionis, hingga
            pemilik gym multi-cabang dalam satu platform SaaS &amp; white-label yang cepat dan
            terstruktur.
          </p>

          {/* Category Filter Tabs */}
          <div className="mt-10 inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-white/10 bg-[#111216] p-1.5">
            {(
              [
                { id: 'all', label: 'Semua Fitur' },
                { id: 'member', label: 'Member' },
                { id: 'trainer', label: 'Personal Trainer' },
                { id: 'staff', label: 'Staff & Kasir' },
                { id: 'owner', label: 'Owner & SaaS' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={cn(
                  'rounded-full px-4 py-1.5 text-xs font-semibold transition-all sm:text-sm',
                  category === tab.id
                    ? 'bg-[#bffe00] text-[#070709] shadow-sm'
                    : 'text-neutral-400 hover:text-white',
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES GRID */}
      <section className="mx-auto max-w-[1260px] px-4 pb-20 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleFeatures.map((feature) => {
            const Icon = feature.icon;
            return (
              <article
                key={feature.id}
                className="group flex flex-col justify-between rounded-3xl border border-white/10 bg-[#111216] p-7 transition-all duration-300 hover:border-[#bffe00]/45 hover:bg-[#141710]"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#bffe00]/25 bg-[#bffe00]/10 text-[#bffe00] transition-transform duration-300 group-hover:scale-105">
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-semibold text-neutral-300">
                      {feature.categoryLabel}
                    </span>
                  </div>

                  <h2 className="mt-5 font-display text-xl font-bold text-white">
                    {feature.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-400">{feature.desc}</p>
                </div>

                <ul className="mt-6 space-y-2 border-t border-white/10 pt-5 text-xs text-neutral-300">
                  {feature.highlights.map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#bffe00]" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </section>

      {/* WORKFLOW STRIP */}
      <section className="border-y border-white/5 bg-[#0b0c0e] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-[1260px]">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#bffe00]">
                <Layers className="h-3.5 w-3.5" />
                Alur Terintegrasi
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
                Bagaimana Semua Modul Bekerja Bersama
              </h2>
            </div>
            <Link
              to="/paket"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#bffe00] transition hover:underline"
            >
              Lihat Daftar Paket Harga
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="relative rounded-2xl border border-white/10 bg-[#111216] p-6"
              >
                <span className="font-display text-3xl font-extrabold text-[#bffe00]/30">
                  {item.step}
                </span>
                <h3 className="mt-3 text-base font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-neutral-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BOTTOM CTA BANNER */}
      <section className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="rounded-[28px] bg-[#b4ef00] px-6 py-12 text-center text-[#070709] sm:px-12 sm:py-14">
          <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-4xl">
            Siap Merasakan Pengalaman Gym Tanpa Ribet?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-xs font-medium text-[#070709]/80 sm:text-sm">
            Pilih paket membership yang sesuai atau daftar akun sekarang untuk mengakses seluruh
            fitur digital kami.
          </p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/paket"
              className="inline-flex h-11 w-full items-center justify-center rounded-full bg-[#070709] px-7 text-sm font-bold text-white transition hover:bg-[#191b16] sm:w-auto"
            >
              Lihat Paket Harga
            </Link>
            <Link
              to="/register"
              className="inline-flex h-11 w-full items-center justify-center rounded-full border border-[#070709]/30 bg-white/40 px-7 text-sm font-bold text-[#070709] transition hover:bg-white/70 sm:w-auto"
            >
              Daftar Member
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
