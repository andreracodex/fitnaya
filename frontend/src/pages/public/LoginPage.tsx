import { useState, type FormEvent, type MouseEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch, ApiClientError } from '@/api/client';
import backgroundImg from '@/assets/login/background.jpg';
import brushImg from '@/assets/login/brush.png';
import brush2Img from '@/assets/login/brush2.png';
import brush3Img from '@/assets/login/brush3.png';
import dotsImg from '@/assets/login/dots.png';
import menWomenImg from '@/assets/login/men-women.png';
import { useAuth } from '@/components/providers/AuthProvider';
import { useTenant } from '@/components/providers/ThemeProvider';
import type { ApiEnvelope, AuthResponse } from '@/types/api';

export function LoginPage() {
  const tenant = useTenant();
  const { setSession } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const words = tenant.gym_name.trim().split(' ');
  const firstWord = words[0] ?? 'Fitnaya';
  const restWords = words.slice(1).join(' ');

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const x = event.clientX / window.innerWidth - 0.5;
    const y = event.clientY / window.innerHeight - 0.5;
    setMousePos({ x, y });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      const res = await apiFetch<ApiEnvelope<AuthResponse>>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setSession(res.data);
      const role = res.data.user.role;
      const target =
        role === 'super_admin'
          ? '/superadmin'
          : role === 'owner'
            ? '/owner'
            : role === 'staff'
              ? '/staff'
              : role === 'trainer'
                ? '/trainer'
                : '/member';
      navigate(target);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Login gagal');
    } finally {
      setIsLoading(false);
    }
  };

  const features = [
    {
      title: 'PORTAL TERPADU SATU PINTU',
      desc: 'Akses Member QR, Operasional Staff, Jadwal Trainer, hingga Analitik Owner dalam satu akun.',
      icon: (
        <svg className="h-4 w-4 shrink-0 text-[#bffe00]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      ),
    },
    {
      title: 'CHECK-IN & BOOKING REAL-TIME',
      desc: 'Pantau kapasitas kelas, antrean waitlist, dan live occupancy gym secara langsung.',
      icon: (
        <svg className="h-4 w-4 shrink-0 text-[#bffe00]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      ),
    },
    {
      title: 'KEAMANAN & TRANSPARANSI',
      desc: 'Dilengkapi JWT refresh token rotation, audit log, dan invoice PDF otomatis.',
      icon: (
        <svg className="h-4 w-4 shrink-0 text-[#bffe00]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
    },
  ];

  return (
    <div
      onMouseMove={handleMouseMove}
      className="relative flex min-h-screen w-full flex-col justify-between overflow-x-hidden bg-[#070709] text-white select-none lg:h-screen lg:overflow-hidden"
    >
      {/* Full-bleed Gym Background */}
      <div className="pointer-events-none absolute inset-0 z-0 select-none">
        <img
          src={backgroundImg}
          alt="Gym Background"
          className="h-full w-full object-cover object-center opacity-90"
        />
        <div className="absolute inset-0 bg-[#070709]/35" />
      </div>

      {/* Background Dots Patterns */}
      <div className="pointer-events-none absolute left-6 top-[30%] z-0 hidden h-[120px] w-[120px] select-none opacity-15 lg:block">
        <img src={dotsImg} alt="Dots Left" className="h-full w-full object-contain" />
      </div>
      <div className="pointer-events-none absolute bottom-[25%] right-6 z-0 hidden h-[120px] w-[120px] select-none opacity-15 lg:block">
        <img src={dotsImg} alt="Dots Right" className="h-full w-full object-contain" />
      </div>

      {/* Inner Container Grid Layout */}
      <div className="relative z-10 mx-auto grid w-full max-w-[1343px] flex-1 grid-cols-1 items-center px-4 py-4 sm:px-6 lg:grid-cols-12 lg:py-0 lg:px-8">
        {/* Left Column: Branding, Copy & Bullet list */}
        <div className="z-20 hidden h-full flex-col justify-between py-6 lg:col-span-4 lg:flex lg:py-10">
          <Link to="/" className="flex items-center gap-2 text-2xl font-extrabold italic select-none">
            <svg className="h-7 w-7 shrink-0 fill-current text-[#bffe00]" viewBox="0 0 24 24">
              <path d="M4 19L7 3H20L19 7H10.5L9.5 11H17L16 15H8.5L7.5 19H4Z" />
            </svg>
            <span className="tracking-wide text-white">
              {firstWord}
              {restWords && <span className="text-[#bffe00]"> {restWords}</span>}
            </span>
          </Link>

          <div className="my-auto py-4">
            <h1 className="font-condensed text-2xl font-extrabold uppercase leading-[0.95] tracking-tight text-white md:text-3xl lg:text-[2.6rem]">
              SELAMAT DATANG
              <br />
              <span className="text-[#bffe00]">KEMBALI DI</span>
              <br />
              {tenant.gym_name}.
            </h1>
            <p className="mt-3 max-w-sm text-[11px] leading-relaxed text-zinc-300">
              Masuk untuk mengakses QR check-in, jadwal kelas, manajemen kasir POS, dan laporan
              performa gym Anda.
            </p>

            <div className="mt-5 flex flex-col gap-3">
              {features.map((item) => (
                <div key={item.title} className="flex max-w-sm items-start gap-3">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#bffe00]/30 bg-[#bffe00]/10">
                    {item.icon}
                  </div>
                  <div>
                    <h4 className="text-[11px] font-extrabold uppercase leading-tight tracking-wide text-white">
                      {item.title}
                    </h4>
                    <p className="mt-0.5 text-[10px] leading-normal text-zinc-400">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Testimonial Quote Card */}
            <div className="relative mt-6 max-w-xs overflow-hidden rounded-xl border border-white/5 bg-white/5 p-3.5 backdrop-blur-md">
              <div className="pointer-events-none absolute bottom-3 right-3 flex gap-0.5 select-none opacity-20">
                {[...Array(6)].map((_, i) => (
                  <span key={i} className="text-[9px] font-extrabold italic text-[#bffe00]">
                    /
                  </span>
                ))}
              </div>
              <div className="relative z-10 flex items-start gap-2">
                <svg className="h-5 w-5 shrink-0 text-[#bffe00] opacity-70" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M14.017 21v-7.391c0-5.704 3.748-9.762 9-10.161l.412.834c-4.103.856-6.446 3.535-6.446 6.911h4.949v9.807h-7.915zm-14 0v-7.391c0-5.704 3.748-9.762 9-10.161l.412.834c-4.103.856-6.446 3.535-6.446 6.911h4.949v9.807h-7.915z" />
                </svg>
                <p className="text-[10px] italic leading-relaxed text-zinc-300">
                  &ldquo;Semua operasional cabang, kasir shift, sampai laporan omzet harian jadi
                  rapi dan terpantau real-time.&rdquo;
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Middle Column: Model illustrations + Parallax Brush Splatters */}
        <div className="pointer-events-none relative z-10 hidden h-full w-full items-end justify-center self-end select-none lg:col-span-4 lg:flex">
          <div
            style={{
              transform: `translate(${mousePos.x * 20}px, ${mousePos.y * 20}px)`,
              transition: 'transform 0.1s ease-out',
            }}
            className="absolute inset-0 z-10 flex scale-110 items-center justify-center opacity-90 mix-blend-screen"
          >
            <img src={brushImg} alt="Brush 1" className="h-full w-full object-contain object-bottom" />
          </div>
          <div
            style={{
              transform: `translate(${mousePos.x * -12}px, ${mousePos.y * -12}px)`,
              transition: 'transform 0.1s ease-out',
            }}
            className="absolute inset-0 z-10 flex scale-105 items-center justify-center opacity-60 mix-blend-screen"
          >
            <img src={brush2Img} alt="Brush 2" className="h-full w-full object-contain object-bottom" />
          </div>
          <div
            style={{
              transform: `translate(${mousePos.x * 8}px, ${mousePos.y * 8}px)`,
              transition: 'transform 0.1s ease-out',
            }}
            className="absolute inset-0 z-10 flex scale-100 items-center justify-center opacity-50 mix-blend-screen"
          >
            <img src={brush3Img} alt="Brush 3" className="h-full w-full object-contain object-bottom" />
          </div>
          <div className="relative z-20 flex h-full w-[115%] max-w-none shrink-0 items-end justify-center">
            <img
              src={menWomenImg}
              alt="Fitness Models"
              className="h-full w-full object-contain object-bottom"
            />
          </div>
        </div>

        {/* Right Column: Glassmorphism Login Card */}
        <div className="z-20 flex w-full items-center justify-center lg:col-span-4">
          <div className="flex w-full max-w-[350px] flex-col gap-3 rounded-2xl border border-white/5 bg-[#111218]/90 px-5 pb-5 pt-6 shadow-2xl backdrop-blur-md sm:px-6 sm:pt-7">
            <div>
              <h2 className="text-lg font-extrabold leading-snug text-white sm:text-xl">
                Masuk ke <span className="text-[#bffe00]">Portal</span>
              </h2>
              <p className="mt-0.5 text-[10px] font-semibold text-zinc-400">
                Gunakan akun Member, Staff, Trainer, atau Owner Anda.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-1 flex flex-col gap-2.5">
              {/* Email */}
              <div className="space-y-1">
                <label className="text-[9px] font-extrabold uppercase tracking-wider text-zinc-400">
                  Email
                </label>
                <div className="flex items-center gap-2.5 rounded-xl border border-zinc-800 bg-zinc-950/60 px-3 py-2 transition-all focus-within:border-[#bffe00] focus-within:ring-2 focus-within:ring-[#bffe00]/20">
                  <svg className="h-3.5 w-3.5 shrink-0 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <input
                    id="login-email"
                    type="email"
                    required
                    placeholder="nama@email.com"
                    className="w-full border-0 bg-transparent py-0.5 text-xs text-white placeholder-zinc-500 outline-none"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1">
                <label className="text-[9px] font-extrabold uppercase tracking-wider text-zinc-400">
                  Password
                </label>
                <div className="flex items-center gap-2.5 rounded-xl border border-zinc-800 bg-zinc-950/60 px-3 py-2 transition-all focus-within:border-[#bffe00] focus-within:ring-2 focus-within:ring-[#bffe00]/20">
                  <svg className="h-3.5 w-3.5 shrink-0 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  <input
                    id="login-password"
                    type="password"
                    required
                    placeholder="••••••••"
                    className="w-full border-0 bg-transparent py-0.5 text-xs text-white placeholder-zinc-500 outline-none"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-[10px] text-zinc-400">
                <label className="flex cursor-pointer items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="accent-[#bffe00]"
                  />
                  <span>Ingat saya</span>
                </label>
              </div>

              {error && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-2.5 text-[10px] text-red-400 select-text">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="mt-1 w-full cursor-pointer rounded-xl bg-[#bffe00] py-2.5 text-xs font-extrabold uppercase tracking-wider text-black shadow-md transition-colors hover:bg-lime-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? 'Memproses...' : 'Masuk Sekarang'}
              </button>
            </form>

            <div className="pt-2 text-center text-[11px] text-zinc-400 select-none">
              Belum punya akun?{' '}
              <Link to="/register" className="font-extrabold text-[#bffe00] transition-colors hover:text-lime-400">
                Daftar Member Baru
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
