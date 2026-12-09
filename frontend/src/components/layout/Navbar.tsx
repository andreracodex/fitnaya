import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useTenant } from '@/components/providers/ThemeProvider';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const tenant = useTenant();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = [
    { to: '/', label: 'Beranda' },
    { to: '/#paket', label: 'Paket' },
    { to: '/#keunggulan', label: 'Fitur' },
    { to: '/login', label: 'Portal' },
  ];

  const words = tenant.gym_name.trim().split(' ');
  const firstWord = words[0] ?? 'Fitnaya';
  const restWords = words.slice(1).join(' ');

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 transition-all duration-300',
        scrolled
          ? 'border-b border-white/10 bg-[#070709]/75 backdrop-blur-md shadow-lg'
          : 'border-b border-transparent bg-transparent',
      )}
    >
      <div className="mx-auto flex w-full max-w-[1343px] items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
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

        <nav className="hidden items-center gap-6 lg:flex">
          {links.map((link) => {
            const isActive = pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={cn(
                  'relative py-1 text-sm font-medium transition-colors',
                  isActive ? 'text-white' : 'text-muted hover:text-white',
                )}
              >
                {link.label}
                {isActive && (
                  <span className="absolute -bottom-1 left-0 right-0 h-0.5 rounded-full bg-primary-500" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Button
            variant="primary"
            size="sm"
            to="/login"
            className="rounded-full px-5 font-bold"
          >
            Masuk
          </Button>
          <Button
            variant="outline"
            size="sm"
            to="/register"
            className="rounded-full border-white/15 px-5 text-white hover:border-primary-500"
          >
            Daftar Member
          </Button>
        </div>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="rounded-lg p-2 text-muted hover:text-white lg:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-white/5 bg-[#070709] px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-3">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className="text-sm font-medium text-muted hover:text-white"
              >
                {l.label}
              </Link>
            ))}
            <div className="flex gap-2 pt-2">
              <Button variant="outline" size="sm" to="/login" className="flex-1">
                Masuk
              </Button>
              <Button variant="primary" size="sm" to="/register" className="flex-1">
                Daftar
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
