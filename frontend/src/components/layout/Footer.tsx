import { Link } from 'react-router-dom';
import { useTenant } from '@/components/providers/ThemeProvider';

export function Footer() {
  const tenant = useTenant();
  const words = tenant.gym_name.trim().split(' ');
  const firstWord = words[0] ?? 'Fitnaya';
  const restWords = words.slice(1).join(' ');

  const columns = {
    platform: {
      title: 'Platform',
      items: [
        { to: '/member', label: 'Portal Member' },
        { to: '/staff', label: 'Staff & Check-in' },
        { to: '/trainer', label: 'Trainer Portal' },
        { to: '/owner', label: 'Owner Dashboard' },
        { to: '/#paket', label: 'Paket & Harga' },
      ],
    },
    fitur: {
      title: 'Fitur',
      items: [
        { to: '/#solusi', label: 'QR & RFID Gate' },
        { to: '/#solusi', label: 'Booking & Waitlist' },
        { to: '/#solusi', label: 'Freeze Membership' },
        { to: '/#solusi', label: 'Personal Trainer' },
        { to: '/#solusi', label: 'Kasir POS & Shift' },
      ],
    },
    sumberDaya: {
      title: 'Sumber Daya',
      items: [
        { to: '/register', label: 'Daftar Member' },
        { to: '/login', label: 'Login Portal' },
        { to: '/superadmin', label: 'SuperAdmin SaaS' },
      ],
    },
    legal: {
      title: 'Legal',
      items: [
        { to: '/register', label: 'Terms of Service' },
        { to: '/register', label: 'Liability Waiver' },
        { to: '/register', label: 'UU PDP Compliance' },
      ],
    },
  };

  return (
    <footer className="relative overflow-hidden border-t border-white/5 bg-[#070709] pb-8 pt-16 text-white select-none">
      {/* Top Footer Section */}
      <div className="mx-auto w-full max-w-[1343px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-10 xl:flex-row xl:gap-6">
          {/* Brand & Newsletter Block */}
          <div className="flex w-full shrink-0 flex-col gap-6 xl:w-[28%]">
            <div>
              <Link to="/" className="flex items-center gap-2 text-xl font-extrabold italic tracking-tight">
                {tenant.logo_url ? (
                  <img src={tenant.logo_url} alt={tenant.gym_name} className="h-6 w-6 rounded object-cover" />
                ) : (
                  <svg className="h-6 w-6 shrink-0 fill-current text-primary-500" viewBox="0 0 24 24">
                    <path d="M4 19L7 3H20L19 7H10.5L9.5 11H17L16 15H8.5L7.5 19H4Z" />
                  </svg>
                )}
                <span className="tracking-wide text-white">
                  {firstWord}
                  {restWords && <span className="text-primary-500"> {restWords}</span>}
                </span>
              </Link>
              <p className="mt-4 text-sm font-bold tracking-wide text-white">
                SaaS &amp; White-Label Gym Management Platform
              </p>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                Menghubungkan member, trainer, staf operasional, dan pemilik gym dalam satu
                ekosistem modern.
              </p>
            </div>

            {/* Social Media Icons */}
            <div className="flex gap-2">
              {['IG', 'TT', 'IN', 'YT'].map((label) => (
                <a
                  key={label}
                  href="#"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/5 bg-[#111218] text-[10px] font-bold text-muted transition-all hover:border-primary-500/20 hover:text-primary-500"
                >
                  {label}
                </a>
              ))}
            </div>

            {/* Newsletter Input Box */}
            <div className="flex gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-primary-500/30 bg-primary-500/10 text-primary-500">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <div className="flex-1">
                <span className="block text-xs font-bold leading-none tracking-wide text-white">
                  Dapatkan Update Terbaru
                </span>
                <span className="mt-1 block text-[10px] leading-relaxed text-muted">
                  Promo membership, jadwal kelas baru, dan tips latihan terbaru.
                </span>
                <form className="mt-3 flex gap-2" onSubmit={(e) => e.preventDefault()}>
                  <input
                    type="email"
                    placeholder="Masukkan email Anda"
                    className="w-full rounded-lg border border-white/5 bg-[#111218] px-3 py-1.5 text-xs text-white placeholder-muted focus:border-primary-500/30 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-500 text-background transition-colors hover:bg-primary-400"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* Links Columns */}
          <div className="flex w-full flex-wrap justify-between gap-x-4 gap-y-8 xl:w-[48%]">
            {Object.entries(columns).map(([key, col]) => (
              <div key={key} className="w-[45%] min-w-[105px] sm:w-[22%]">
                <h4 className="mb-4 text-xs font-extrabold uppercase leading-none tracking-wider text-primary-500">
                  {col.title}
                </h4>
                <div className="flex flex-col gap-2">
                  {col.items.map((item) => (
                    <Link
                      key={item.label}
                      to={item.to}
                      className="group flex items-center gap-1.5 py-0.5 text-xs text-muted transition-colors hover:text-white"
                    >
                      <svg
                        className="h-2 w-2 shrink-0 text-primary-500 opacity-80 transition-transform group-hover:translate-x-0.5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={3.5}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                      </svg>
                      <span>{item.label}</span>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Contact & App Store Column */}
          <div className="flex w-full shrink-0 flex-col gap-6 xl:w-[20%]">
            <div>
              <h4 className="mb-4 text-xs font-extrabold uppercase leading-none tracking-wider text-primary-500">
                Kontak
              </h4>
              <div className="flex flex-col gap-3 text-xs text-muted">
                <span>hello@fitnaya.com</span>
                <span>+62 812-3456-7890</span>
                <span>Jakarta, Indonesia</span>
              </div>
            </div>

            <div className="flex flex-col gap-3 rounded-xl border border-white/5 bg-[#111218]/90 p-4 shadow-inner">
              <div>
                <span className="block text-xs font-bold leading-none tracking-wide text-white">
                  {tenant.gym_name} App
                </span>
                <span className="mt-1 block text-[10px] leading-relaxed text-muted">
                  Akses QR check-in &amp; jadwal kelas langsung dari HP Anda.
                </span>
              </div>
              <div className="flex flex-col gap-2">
                <a
                  href="#"
                  className="flex items-center gap-2 rounded-md border border-white/10 bg-black px-2.5 py-1.5 text-white transition-all hover:border-primary-500/20"
                >
                  <div className="text-[7px] leading-tight">
                    <span className="block uppercase text-muted">GET IT ON</span>
                    <span className="block text-[9px] font-bold text-white">Google Play</span>
                  </div>
                </a>
                <a
                  href="#"
                  className="flex items-center gap-2 rounded-md border border-white/10 bg-black px-2.5 py-1.5 text-white transition-all hover:border-primary-500/20"
                >
                  <div className="text-[7px] leading-tight">
                    <span className="block text-muted">Download on the</span>
                    <span className="block text-[9px] font-bold text-white">App Store</span>
                  </div>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Footer Value Propositions */}
      <div className="relative mx-auto mt-16 w-full max-w-[1343px] border-t border-primary-500/20 px-4 pt-10 sm:px-6 lg:px-8">
        <div className="pointer-events-none absolute bottom-0 right-0 translate-x-4 translate-y-3 select-none opacity-5">
          <svg className="h-32 w-32 fill-current text-primary-500" viewBox="0 0 24 24">
            <path d="M4 19L7 3H20L19 7H10.5L9.5 11H17L16 15H8.5L7.5 19H4Z" />
          </svg>
        </div>

        <div className="relative z-10 grid grid-cols-1 gap-8 text-left sm:grid-cols-2 xl:grid-cols-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-primary-500/30 bg-primary-500/10 text-primary-500">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <span className="block text-[11px] font-extrabold uppercase leading-snug tracking-wider text-white">
                Built for Fitness.
              </span>
              <span className="block text-[11px] font-extrabold uppercase leading-snug tracking-wider text-primary-500">
                Designed for Growth.
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/5 bg-[#111218] text-primary-500">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                />
              </svg>
            </div>
            <div>
              <span className="block text-xs font-bold tracking-wide text-white">Aman &amp; Terpercaya</span>
              <span className="mt-1 block text-[10px] leading-snug text-muted">
                Data dilindungi enkripsi &amp; standar UU PDP.
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/5 bg-[#111218] text-primary-500">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            </div>
            <div>
              <span className="block text-xs font-bold tracking-wide text-white">Komunitas Berkualitas</span>
              <span className="mt-1 block text-[10px] leading-snug text-muted">
                Terhubung dengan trainer &amp; member aktif.
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/5 bg-[#111218] text-primary-500">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M7 12l3-3 3 3 4-4M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <span className="block text-xs font-bold tracking-wide text-white">Tumbuh Bersama</span>
              <span className="mt-1 block text-[10px] leading-snug text-muted">
                Satu platform untuk operasional &amp; retensi gym.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Copyright Bar */}
      <div className="relative mx-auto mt-10 flex w-full max-w-[1343px] flex-col items-center justify-between gap-4 border-t border-white/5 px-4 pt-6 text-xs text-muted sm:flex-row sm:px-6 lg:px-8">
        <span>&copy; {new Date().getFullYear()} {tenant.gym_name}. Hak cipta dilindungi.</span>
        <span>Built with Fitnaya Engine</span>
      </div>
    </footer>
  );
}
