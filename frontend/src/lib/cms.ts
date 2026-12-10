import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/api/client';
import type { ApiEnvelope } from '@/types/api';

export type CmsSectionKey =
  | 'landing_sections'
  | 'packages_page'
  | 'features_page'
  | 'news_page'
  | 'footer';

export type LandingSectionId =
  | 'inspired'
  | 'discover'
  | 'train'
  | 'experience'
  | 'trainers'
  | 'stories'
  | 'cta';

export const DEFAULT_LANDING_SECTION_ORDER: LandingSectionId[] = [
  'inspired',
  'discover',
  'train',
  'experience',
  'trainers',
  'stories',
  'cta',
];

export interface LandingSectionsCms {
  section_order?: LandingSectionId[];
  hidden_sections?: LandingSectionId[];
  inspired_line1: string;
  inspired_line2: string;
  inspired_subtitle: string;
  discover_line1: string;
  discover_line2: string;
  discover_subtitle: string;
  train_line1: string;
  train_line2: string;
  train_subtitle: string;
  experience_line1: string;
  experience_line2: string;
  experience_subtitle: string;
  trainers_line1: string;
  trainers_line2: string;
  trainers_subtitle: string;
  stories_line1: string;
  stories_line2_prefix: string;
  stories_line2_accent: string;
  stories_subtitle: string;
  stories: {
    name: string;
    location: string;
    quote: string;
  }[];
  cta_title: string;
  cta_subtitle: string;
  cta_button: string;
}

export interface PackagesPageCms {
  hero_line1_before: string;
  hero_line1_accent: string;
  hero_line1_after: string;
  hero_line2_before: string;
  hero_line2_accent: string;
  hero_line2_after: string;
  hero_subtitle: string;
  foundations_line1: string;
  foundations_line2: string;
  foundations_subtitle: string;
  faq_line1: string;
  faq_line2: string;
  faq_subtitle: string;
  faqs: { q: string; a: string }[];
  cta_title: string;
  cta_subtitle: string;
}

export interface FeaturesPageCms {
  hero_line1_before: string;
  hero_line1_accent: string;
  hero_line1_after: string;
  hero_line2_before: string;
  hero_line2_accent: string;
  hero_line2_after: string;
  hero_subtitle: string;
  workflow_line1: string;
  workflow_line2: string;
  workflow_subtitle: string;
  workflow_steps: { step: string; title: string; desc: string }[];
  cta_title: string;
  cta_subtitle: string;
}

export interface NewsArticleCms {
  id: string;
  category: 'product' | 'business' | 'training' | 'community';
  categoryLabel: string;
  title: string;
  excerpt: string;
  content: string[];
  author: string;
  publishedAt: string;
  readTime: string;
  imageUrl?: string;
  featured?: boolean;
}

export interface NewsPageCms {
  hero_line1_before: string;
  hero_line1_accent: string;
  hero_line2_before: string;
  hero_line2_accent: string;
  hero_subtitle: string;
  articles: NewsArticleCms[];
  cta_title: string;
  cta_subtitle: string;
}

export interface FooterCms {
  tagline: string;
  description: string;
  email: string;
  phone: string;
  address: string;
  app_title: string;
  app_subtitle: string;
}

export const DEFAULT_LANDING_SECTIONS_CMS: LandingSectionsCms = {
  section_order: DEFAULT_LANDING_SECTION_ORDER,
  hidden_sections: [],
  inspired_line1: 'Inspired to',
  inspired_line2: 'Inspire Your Best Self',
  inspired_subtitle: "We're Your Partner In Achieving A Healthier, Stronger, And More Confident You.",
  discover_line1: 'Discover',
  discover_line2: 'What Sets Us Apart',
  discover_subtitle:
    "We Deliver A Fitness Experience That's Truly One-Of-A-Kind. Explore How We Help You Achieve Your Goals Faster And Smarter.",
  train_line1: 'Train Smarter',
  train_line2: 'Unleash Your Potential',
  train_subtitle:
    'Unlock Your Full Potential With Our Expertly Designed Courses, Tailored To Help You Maximize Results In Less Time.',
  experience_line1: 'Experience',
  experience_line2: 'Fitness Like Never Before',
  experience_subtitle:
    'Transform The Way You Train With Innovative Workouts, Expert Guidance, And State-Of-The-Art Facilities.',
  trainers_line1: 'Your Fitness',
  trainers_line2: 'Goals, Their Expertise',
  trainers_subtitle:
    'Our Team Of Certified Trainers Brings Unparalleled Expertise To Help You Achieve Your Fitness Goals.',
  stories_line1: 'Your Success',
  stories_line2_prefix: 'Stories,',
  stories_line2_accent: 'Our Inspiration',
  stories_subtitle:
    'See How Our Customers Have Achieved Their Goals And Let Their Journeys Inspire Yours!',
  stories: [
    {
      name: 'James T.',
      location: 'Jakarta, ID',
      quote:
        '"I love the variety of workouts and classes. Whether it\'s HIIT, Yoga, or Strength Training, there\'s always something new to try. The progress tracking keeps me motivated!"',
    },
    {
      name: 'Ryan Blaze',
      location: 'Surabaya, ID',
      quote:
        '"Booking kelas dan freeze membership saat dinas luar kota sangat praktis. QR check-in bikin masuk gym cuma butuh 1 detik!"',
    },
    {
      name: 'Ethan Maxx',
      location: 'Bandung, ID',
      quote:
        '"Sesi Personal Trainer dan pencatatan body metrics benar-benar membantu saya menurunkan lemak tubuh dan menaikkan massa otot dalam 3 bulan."',
    },
  ],
  cta_title: 'Connect Engage Transform',
  cta_subtitle:
    'Join A Vibrant Community For Fuel Motivation, Engagement Drives Progress, And Transformation',
  cta_button: 'Join Now',
};

export const DEFAULT_PACKAGES_PAGE_CMS: PackagesPageCms = {
  hero_line1_before: 'Paket',
  hero_line1_accent: 'SaaS',
  hero_line1_after: 'Fleksibel untuk',
  hero_line2_before: 'Skala',
  hero_line2_accent: 'Bisnis Gym',
  hero_line2_after: 'Anda',
  hero_subtitle:
    'Pilih paket berlangganan platform manajemen gym & white-label yang sesuai dengan jumlah cabang dan kebutuhan operasional tim Anda.',
  foundations_line1: 'Fondasi SaaS Siap Pakai',
  foundations_line2: 'di Semua Paket',
  foundations_subtitle:
    'Infrastruktur multi-tenant yang aman dan cepat untuk mengelola operasional gym Anda.',
  faq_line1: 'Pertanyaan',
  faq_line2: 'Seputar Paket SaaS',
  faq_subtitle: 'Detail mengenai white-label, custom domain, migrasi data, dan upgrade paket.',
  faqs: [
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
  ],
  cta_title: 'Butuh Demo Khusus atau Paket Custom?',
  cta_subtitle:
    'Jelajahi seluruh modul platform atau masuk ke portal untuk mencoba langsung bersama tim Anda.',
};

export const DEFAULT_FEATURES_PAGE_CMS: FeaturesPageCms = {
  hero_line1_before: 'Satu',
  hero_line1_accent: 'Ekosistem',
  hero_line1_after: 'Lengkap untuk',
  hero_line2_before: 'Operasional',
  hero_line2_accent: 'Gym Modern',
  hero_line2_after: '',
  hero_subtitle:
    'Dirancang untuk menghubungkan member, personal trainer, staf resepsionis, hingga pemilik gym multi-cabang dalam satu platform SaaS & white-label yang cepat dan terstruktur.',
  workflow_line1: 'Bagaimana Semua Modul',
  workflow_line2: 'Bekerja Bersama',
  workflow_subtitle:
    'Alur kerja terintegrasi dari pendaftaran member hingga laporan operasional cabang.',
  workflow_steps: [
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
  ],
  cta_title: 'Siap Merasakan Pengalaman Gym Tanpa Ribet?',
  cta_subtitle:
    'Pilih paket membership yang sesuai atau daftar akun sekarang untuk mengakses seluruh fitur digital kami.',
};

export const DEFAULT_NEWS_PAGE_CMS: NewsPageCms = {
  hero_line1_before: 'Berita &',
  hero_line1_accent: 'Wawasan',
  hero_line2_before: 'Industri',
  hero_line2_accent: 'Kebugaran',
  hero_subtitle:
    'Pembaruan produk Fitnaya, strategi mengelola bisnis gym modern, serta panduan latihan dan komunitas untuk meningkatkan retensi member.',
  articles: [
    {
      id: 'fitnaya-whitelabel-saas-launch',
      category: 'product',
      categoryLabel: 'Update Produk',
      title: 'Rilis Fitnaya SaaS & White-Label: Kelola Multi-Cabang dengan Brand Sendiri',
      excerpt:
        'Pemilik gym kini dapat mengustomisasi logo, warna tema, custom domain, serta memantau seluruh cabang dalam satu platform terintegrasi.',
      content: [
        'Transformasi digital di industri kebugaran menuntut sistem yang tidak hanya mencatat kehadiran, tetapi juga memperkuat identitas brand gym Anda di mata member.',
        'Melalui pembaruan terbaru Fitnaya SaaS & White-Label, setiap tenant mendapatkan isolasi data terpisah lengkap dengan pengaturan logo, favicon, palet warna primer/sekunder, serta dukungan custom domain.',
        'Ditambah integrasi payment gateway Midtrans/Xendit dan notifikasi otomatis WhatsApp serta SMTP, operasional harian mulai dari pendaftaran member hingga tutup shift kasir POS berjalan jauh lebih efisien.',
      ],
      author: 'Tim Produk Fitnaya',
      publishedAt: '8 Des 2026',
      readTime: '4 menit baca',
      featured: true,
    },
    {
      id: 'qr-rfid-turnstile-speed',
      category: 'business',
      categoryLabel: 'Tips Bisnis Gym',
      title: 'Mengurangi Antrean Resepsionis hingga 80% dengan QR & RFID Turnstile Gate',
      excerpt:
        'Bagaimana otomasi check-in di jam sibuk meningkatkan kepuasan member sekaligus menekan beban kerja staf front-desk.',
      content: [
        'Jam sibuk sore hari (17.00–20.00) sering menjadi titik kemacetan di meja resepsionis ketika staf harus memverifikasi status membership secara manual.',
        'Dengan QR Code dinamis di Portal Member maupun kartu RFID yang terhubung ke API gate check-in, validasi status paket aktif dan akses cabang (All-Branch) berlangsung dalam hitungan milidetik.',
        'Staf front-desk pun bisa lebih fokus melayani calon member baru, konsultasi paket, dan penjualan produk di kasir POS.',
      ],
      author: 'Nadia Pratama',
      publishedAt: '5 Des 2026',
      readTime: '3 menit baca',
    },
    {
      id: 'freeze-membership-retention',
      category: 'business',
      categoryLabel: 'Tips Bisnis Gym',
      title: 'Strategi Retensi Member: Mengapa Fitur Freeze Berbayar Lebih Menguntungkan',
      excerpt:
        'Alih-alih membiarkan member berhenti berlangganan saat dinas atau mudik, fitur freeze menjaga keterikatan dan pemasukan tetap stabil.',
      content: [
        'Salah satu alasan utama member membatalkan keanggotaan adalah karena merasa rugi ketika tidak bisa datang ke gym selama 1–2 minggu.',
        'Dengan menyediakan opsi Freeze Membership berbiaya ringan langsung dari dashboard member, gym tetap memperoleh recurring revenue sekaligus memberi fleksibilitas nyata bagi member.',
      ],
      author: 'Raka Wijaya',
      publishedAt: '2 Des 2026',
      readTime: '3 menit baca',
    },
    {
      id: 'strength-conditioning-periodization',
      category: 'training',
      categoryLabel: 'Training & Nutrisi',
      title: 'Panduan Periodisasi Latihan Beban 12 Minggu untuk Member Pemula & Menengah',
      excerpt:
        'Struktur progresif dari adaptasi anatomi hingga fase hipertrofi agar hasil latihan terukur dan minim risiko cedera.',
      content: [
        'Banyak member baru kehilangan motivasi di bulan kedua karena tidak memiliki struktur latihan yang jelas dan terukur.',
        'Membagi program ke dalam 3 fase—adaptasi teknik (minggu 1–4), peningkatan volume hipertrofi (minggu 5–8), dan puncak kekuatan (minggu 9–12)—membantu Personal Trainer memantau body metrics klien secara objektif.',
      ],
      author: 'Coach Dimas',
      publishedAt: '28 Nov 2026',
      readTime: '5 menit baca',
    },
    {
      id: 'kettlebell-metabolic-conditioning',
      category: 'training',
      categoryLabel: 'Training & Nutrisi',
      title: 'Kettlebell Conditioning: Kelas Grup Durasi 45 Menit yang Paling Diminati',
      excerpt:
        'Mengombinasikan latihan kekuatan fungsional dan kardio intensitas tinggi untuk kelas grup dengan tingkat okupansi tinggi.',
      content: [
        'Kelas berdurasi 45 menit dengan format sirkuit kettlebell terbukti memiliki tingkat repeat booking tertinggi di studio urban.',
        'Dengan fitur Class Booking & Auto-Waitlist, slot kelas yang penuh tetap terisi maksimal apabila ada peserta yang membatalkan jadwal.',
      ],
      author: 'Coach Clara',
      publishedAt: '24 Nov 2026',
      readTime: '4 menit baca',
    },
    {
      id: 'year-end-fitness-challenge',
      category: 'community',
      categoryLabel: 'Event & Komunitas',
      title: 'Cara Membuat Tantangan Komunitas Akhir Tahun untuk Meningkatkan Referral',
      excerpt:
        'Gamifikasi poin loyalitas dan challenge 30 hari terbukti mendorong member mengajak rekan berlatih bersama.',
      content: [
        'Kompetisi sehat seperti 30-Day Consistency Challenge membangun atmosfer positif di dalam gym.',
        'Integrasi poin loyalitas dan kode referral memudahkan pemilik gym memberi reward otomatis kepada member yang paling aktif maupun yang berhasil mengajak teman bergabung.',
      ],
      author: 'Komunitas Fitnaya',
      publishedAt: '19 Nov 2026',
      readTime: '3 menit baca',
    },
  ],
  cta_title: 'Siap Membawa Bisnis Gym Anda ke Level Berikutnya?',
  cta_subtitle:
    'Pelajari fitur lengkap atau pilih paket SaaS yang sesuai untuk mulai mengelola gym secara modern.',
};

export const DEFAULT_FOOTER_CMS: FooterCms = {
  tagline: 'SaaS & White-Label Gym Management Platform',
  description:
    'Menghubungkan member, trainer, staf operasional, dan pemilik gym dalam satu ekosistem modern.',
  email: 'hello@fitnaya.com',
  phone: '+62 812-3456-7890',
  address: 'Jakarta, Indonesia',
  app_title: 'App',
  app_subtitle: 'Akses QR check-in & jadwal kelas langsung dari smartphone Anda.',
};

export function useCmsSection<T extends object>(section: CmsSectionKey, fallback: T): T {
  const { data } = useQuery({
    queryKey: ['public-cms', section],
    queryFn: () => apiFetch<ApiEnvelope<Partial<T> | null>>(`/api/public/cms/${section}`, {}, false),
    retry: false,
  });

  return useMemo(() => {
    if (data?.data && typeof data.data === 'object') {
      return { ...fallback, ...data.data };
    }
    return fallback;
  }, [data, fallback]);
}
