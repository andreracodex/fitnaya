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

      {/* Copyright Bar */}
      <div className="relative mx-auto mt-10 flex w-full max-w-[1343px] flex-col items-center justify-between gap-4 border-t border-white/5 px-4 pt-6 text-xs text-muted sm:flex-row sm:px-6 lg:px-8">
        <span>&copy; {new Date().getFullYear()} {tenant.gym_name}. Hak cipta dilindungi.</span>
        <span>Built with Fitnaya Engine</span>
      </div>
    </footer>
  );
}
