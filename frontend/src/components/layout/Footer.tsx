import { Link } from 'react-router-dom';
import { useTenant } from '@/components/providers/ThemeProvider';
import { BrandLockup } from '@/components/ui/BrandLogo';
import { DEFAULT_FOOTER_CMS, useCmsSection } from '@/lib/cms';

export function Footer() {
  const tenant = useTenant();
  const footerCms = useCmsSection('footer', DEFAULT_FOOTER_CMS);

  const columns = {
    platform: {
      title: 'Platform',
      items: [
        { to: '/member', label: 'Portal Member' },
        { to: '/staff', label: 'Staff & Check-in' },
        { to: '/trainer', label: 'Trainer Portal' },
        { to: '/owner', label: 'Owner Dashboard' },
        { to: '/paket', label: 'Paket & Harga' },
      ],
    },
    fitur: {
      title: 'Fitur',
      items: [
        { to: '/fitur', label: 'QR & RFID Gate' },
        { to: '/fitur', label: 'Booking & Waitlist' },
        { to: '/fitur', label: 'Freeze Membership' },
        { to: '/fitur', label: 'Personal Trainer' },
        { to: '/fitur', label: 'Kasir POS & Shift' },
      ],
    },
    sumberDaya: {
      title: 'Sumber Daya',
      items: [
        { to: '/news', label: 'News & Artikel' },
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
              <Link to="/" className="inline-flex items-center">
                <BrandLockup logoUrl={tenant.logo_url} gymName={tenant.gym_name} imgClassName="h-7 sm:h-8" />
              </Link>
              <p className="mt-4 text-sm font-bold tracking-wide text-white">
                {footerCms.tagline}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                {footerCms.description}
              </p>
            </div>

            {/* Social Media Icons */}
            <div className="flex gap-2">
              <a
                href="#"
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/5 bg-[#111218] text-muted transition-all hover:border-primary-500/30 hover:text-primary-500"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href="#"
                aria-label="TikTok"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/5 bg-[#111218] text-muted transition-all hover:border-primary-500/30 hover:text-primary-500"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                </svg>
              </a>
              <a
                href="#"
                aria-label="LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/5 bg-[#111218] text-muted transition-all hover:border-primary-500/30 hover:text-primary-500"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
              </a>
              <a
                href="#"
                aria-label="YouTube"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/5 bg-[#111218] text-muted transition-all hover:border-primary-500/30 hover:text-primary-500"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>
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
                <span>{footerCms.email}</span>
                <span>{footerCms.phone}</span>
                <span>{footerCms.address}</span>
              </div>
            </div>

            <div className="flex flex-col gap-3 rounded-xl border border-white/5 bg-[#111218]/90 p-4 shadow-inner">
              <div>
                <span className="block text-xs font-bold leading-none tracking-wide text-white">
                  {tenant.gym_name} {footerCms.app_title}
                </span>
                <span className="mt-1 block text-[10px] leading-relaxed text-muted">
                  {footerCms.app_subtitle}
                </span>
              </div>
              <div className="flex flex-col gap-2">
                <a
                  href="#"
                  className="flex items-center gap-3 rounded-lg border border-white/10 bg-black px-3.5 py-2 text-white transition-all hover:border-primary-500/30"
                >
                  <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#00D2FF"
                      d="M3.609 1.814L13.792 12 3.61 22.186a1.75 1.75 0 01-.61-1.344V3.158c0-.517.224-.998.61-1.344z"
                    />
                    <path
                      fill="#00F076"
                      d="M17.205 8.587l-3.413 3.413-10.183-10.186c.385-.314.92-.393 1.43-.1l12.166 6.873z"
                    />
                    <path
                      fill="#FF3A44"
                      d="M17.205 15.413L5.039 22.286c-.51.293-1.045.214-1.43-.1L13.792 12l3.413 3.413z"
                    />
                    <path
                      fill="#FFD000"
                      d="M20.69 10.573c1.08.61 1.08 2.244 0 2.854l-3.485 1.986L13.792 12l3.413-3.413 3.485 1.986z"
                    />
                  </svg>
                  <div className="text-[8px] leading-tight">
                    <span className="block uppercase tracking-wider text-muted">GET IT ON</span>
                    <span className="block text-xs font-bold text-white">Google Play</span>
                  </div>
                </a>
                <a
                  href="#"
                  className="flex items-center gap-3 rounded-lg border border-white/10 bg-black px-3.5 py-2 text-white transition-all hover:border-primary-500/30"
                >
                  <svg className="h-5 w-5 shrink-0 fill-current text-white" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.33c.64-.78 1.08-1.86.96-2.94-.93.04-2.05.62-2.71 1.4-.58.68-1.1 1.78-.96 2.84 1.04.08 2.07-.52 2.71-1.3z" />
                  </svg>
                  <div className="text-[8px] leading-tight">
                    <span className="block tracking-wide text-muted">Download on the</span>
                    <span className="block text-xs font-bold text-white">App Store</span>
                  </div>
                </a>
              </div>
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
