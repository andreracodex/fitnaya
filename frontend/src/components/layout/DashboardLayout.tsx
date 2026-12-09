import { useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Search } from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import { useTenant } from '@/components/providers/ThemeProvider';
import { cn } from '@/lib/utils';

export interface NavItem {
  label: string;
  to: string;
  icon: ReactNode;
  badge?: string;
}

export function DashboardLayout({
  title,
  navItems,
  children,
}: {
  title: string;
  navItems: NavItem[];
  children: ReactNode;
}) {
  const { user, logout } = useAuth();
  const tenant = useTenant();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const words = tenant.gym_name.trim().split(' ');
  const firstWord = words[0] ?? 'Fitnaya';
  const restWords = words.slice(1).join(' ');

  return (
    <div className="flex min-h-screen bg-[#070709] text-text">
      {/* LEFT FIXED SIDEBAR (fitportal style) */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-white/5 bg-[#0a0b0e] p-5 lg:flex">
        <div>
          {/* Brand Logo */}
          <Link to="/" className="mb-6 flex items-center gap-2 text-lg font-extrabold italic tracking-tight">
            {tenant.logo_url ? (
              <img src={tenant.logo_url} alt={tenant.gym_name} className="h-6 w-6 rounded object-cover" />
            ) : (
              <svg className="h-5 w-5 shrink-0 fill-current text-primary-500" viewBox="0 0 24 24">
                <path d="M4 19L7 3H20L19 7H10.5L9.5 11H17L16 15H8.5L7.5 19H4Z" />
              </svg>
            )}
            <span className="truncate tracking-wide text-white">
              {firstWord}
              {restWords && <span className="text-primary-500"> {restWords}</span>}
            </span>
          </Link>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    'flex items-center justify-between rounded-xl px-3 py-2.5 text-xs transition-colors',
                    active
                      ? 'border border-primary-500/25 bg-[#bffe00]/10 font-extrabold uppercase tracking-wider text-primary-500'
                      : 'font-semibold text-slate-400 hover:bg-white/5 hover:text-white',
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span className={active ? 'text-primary-500' : 'text-slate-500'}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary-500 text-[9px] font-extrabold text-black">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Promote Card & User */}
        <div className="space-y-4 border-t border-white/5 pt-4 select-none">
          <div className="relative flex min-h-[120px] flex-col justify-between overflow-hidden rounded-2xl border border-primary-500/15 bg-gradient-to-br from-[#121c00]/60 to-[#070709] p-4 shadow-sm">
            <div className="relative z-10 space-y-1.5">
              <h4 className="text-[10px] font-black uppercase leading-snug tracking-wider text-slate-100">
                {user?.full_name}
              </h4>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-primary-500">
                {user?.role}
              </p>
              <p className="truncate text-[10px] text-slate-400">{user?.email}</p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="relative z-10 mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary-500 py-2 text-[10px] font-extrabold uppercase tracking-wider text-black transition-colors hover:bg-primary-400"
            >
              <LogOut className="h-3.5 w-3.5" />
              Keluar
            </button>
          </div>
        </div>
      </aside>

      {/* RIGHT MAIN PANEL */}
      <div className="flex min-w-0 flex-1 flex-col bg-[#070709]">
        {/* TOP STICKY HEADER */}
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-white/10 bg-[#070709]/80 px-6 backdrop-blur-md">
          <div className="relative w-80 max-w-xs">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari member, kelas, transaksi..."
              className="w-full rounded-xl border border-white/10 bg-[#111218] py-2 pl-9 pr-4 text-xs text-white placeholder:text-slate-500 focus:border-primary-500/50 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-xs font-semibold text-slate-400 sm:inline">
              {user?.full_name}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-xl border border-white/10 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:border-primary-500/40 hover:text-white lg:hidden"
            >
              Keluar
            </button>
          </div>
        </header>

        <main className="flex-1 space-y-6 p-6">
          <h1 className="font-condensed text-3xl font-extrabold uppercase tracking-wide text-white sm:text-4xl">
            {title}
          </h1>
          {children}
        </main>
      </div>
    </div>
  );
}
