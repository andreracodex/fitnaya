import { useState, type FormEvent, type MouseEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch, ApiClientError } from '@/api/client';
import backgroundImg from '@/assets/register/background.jpg';
import brushImg from '@/assets/register/brush.png';
import brush2Img from '@/assets/register/brush2.png';
import brush3Img from '@/assets/register/brush3.png';
import dotsImg from '@/assets/register/dots.png';
import menWomenImg from '@/assets/register/men-women.png';
import { useAuth } from '@/components/providers/AuthProvider';
import { useTenant } from '@/components/providers/ThemeProvider';
import type { ApiEnvelope, AuthResponse } from '@/types/api';

export function RegisterPage() {
  const tenant = useTenant();
  const { setSession } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(true);
  const [acceptWaiver, setAcceptWaiver] = useState(true);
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
      const res = await apiFetch<ApiEnvelope<AuthResponse>>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          full_name: fullName,
          email,
          phone,
          password,
          referral_code: referralCode || undefined,
          accept_terms: acceptTerms,
          accept_waiver: acceptWaiver,
        }),
      });
      setSession(res.data);
      navigate('/member');
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Registrasi gagal');
    } finally {
      setIsLoading(false);
    }
  };

  const features = [
    {
      title: 'AKSES QR CHECK-IN INSTAN',
      desc: 'Masuk gym lebih cepat cukup dengan scan QR pribadi langsung dari HP Anda.',
      icon: (
        <svg className="h-4 w-4 shrink-0 text-[#bffe00]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      ),
    },
    {
      title: 'BOOKING KELAS & FREEZE FLEKSIBEL',
      desc: 'Pesan slot kelas dengan waitlist otomatis serta ajukan cuti membership kapan saja.',
      icon: (
        <svg className="h-4 w-4 shrink-0 text-[#bffe00]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      ),
    },
    {
      title: 'PANTAU PROGRES & LOYALTY',
      desc: 'Catat body metrics, kumpulkan loyalty points, dan ikuti tantangan bulanan gym.',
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
      <div className="relative z-10 mx-auto grid w-full max-w-[1343px] flex-1 grid-cols-1 items-center px-4 py-8 sm:px-6 lg:grid-cols-12 lg:py-0 lg:px-8">
        {/* Left Column: Branding, Copy & Bullet list */}
        <div className="z-20 hidden h-full flex-col justify-between py-8 lg:col-span-4 lg:flex lg:py-12">
          <Link to="/" className="flex items-center gap-2 text-2xl font-extrabold italic select-none">
            <svg className="h-7 w-7 shrink-0 fill-current text-[#bffe00]" viewBox="0 0 24 24">
              <path d="M4 19L7 3H20L19 7H10.5L9.5 11H17L16 15H8.5L7.5 19H4Z" />
            </svg>
            <span className="tracking-wide text-white">
              {firstWord}
              {restWords && <span className="text-[#bffe00]"> {restWords}</span>}
            </span>
          </Link>

          <div className="my-auto py-8">
            <h1 className="font-condensed text-3xl font-extrabold uppercase leading-[0.95] tracking-tight text-white md:text-4xl lg:text-[2.75rem]">
              MULAI PERJALANAN
              <br />
              <span className="text-[#bffe00]">FITNESS ANDA</span>
              <br />
              HARI INI.
            </h1>
            <p className="mt-4 max-w-sm text-xs leading-relaxed text-zinc-300">
              Bergabung dengan ribuan member aktif untuk akses fasilitas lengkap, kelas terjadwal,
              dan pemantauan progres latihan.
            </p>

            <div className="mt-8 flex flex-col gap-5">
              {features.map((item) => (
                <div key={item.title} className="flex max-w-sm items-start gap-4">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#bffe00]/30 bg-[#bffe00]/10">
                    {item.icon}
                  </div>
                  <div>
                    <h4 className="text-xs font-extrabold uppercase leading-tight tracking-wide text-white">
                      {item.title}
                    </h4>
                    <p className="mt-1 text-[10px] leading-normal text-zinc-400">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Testimonial Quote Card */}
            <div className="relative mt-8 max-w-xs overflow-hidden rounded-xl border border-white/5 bg-white/5 p-4 backdrop-blur-md">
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
                  &ldquo;Check-in QR dan booking kelasnya praktis banget, progres latihan jadi lebih
                  konsisten setiap minggu.&rdquo;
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
            className="absolute inset-0 z-10 flex scale-100 items-center justify-center opacity-40 mix-blend-screen"
          >
            <img src={brush3Img} alt="Brush 3" className="h-full w-full object-contain object-bottom" />
          </div>
          <div className="relative z-20 h-full w-[115%] max-w-none shrink-0 flex items-end justify-center">
            <img
              src={menWomenImg}
              alt="Fitness Models"
              className="h-full w-full object-contain object-bottom"
            />
          </div>
        </div>

        {/* Right Column: Register Form Card */}
        <div className="z-20 flex w-full items-center justify-center lg:col-span-4">
          <div className="flex min-h-0 w-full max-w-[360px] flex-col justify-between gap-3 rounded-2xl border border-white/5 bg-[#111218]/90 px-5 pb-4 pt-5 shadow-2xl backdrop-blur-md sm:min-h-[540px] sm:px-7 sm:pb-5 sm:pt-7">
            <div className="flex flex-col">
              <div className="pt-1">
                <h2 className="text-xl font-extrabold leading-snug text-white sm:text-2xl">
                  Daftar <span className="text-[#bffe00]">Member Baru</span>
                </h2>
              </div>

              <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-2">
                {/* Full Name */}
                <div className="space-y-1">
                  <label className="text-[9px] font-extrabold uppercase tracking-wider text-zinc-400">
                    Nama Lengkap
                  </label>
                  <div className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-950/60 px-3.5 py-2 transition-all focus-within:border-[#bffe00] focus-within:ring-2 focus-within:ring-[#bffe00]/20">
                    <svg className="h-3.5 w-3.5 shrink-0 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <input
                      type="text"
                      required
                      placeholder="Budi Santoso"
                      className="w-full border-0 bg-transparent py-0.5 text-xs text-white placeholder-zinc-500 outline-none"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="space-y-1">
                  <label className="text-[9px] font-extrabold uppercase tracking-wider text-zinc-400">
                    Email
                  </label>
                  <div className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-950/60 px-3.5 py-2 transition-all focus-within:border-[#bffe00] focus-within:ring-2 focus-within:ring-[#bffe00]/20">
                    <svg className="h-3.5 w-3.5 shrink-0 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <input
                      type="email"
                      required
                      placeholder="budi@email.com"
                      className="w-full border-0 bg-transparent py-0.5 text-xs text-white placeholder-zinc-500 outline-none"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                {/* Phone */}
                <div className="space-y-1">
                  <label className="text-[9px] font-extrabold uppercase tracking-wider text-zinc-400">
                    Nomor WhatsApp / HP
                  </label>
                  <div className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-950/60 px-3.5 py-2 transition-all focus-within:border-[#bffe00] focus-within:ring-2 focus-within:ring-[#bffe00]/20">
                    <svg className="h-3.5 w-3.5 shrink-0 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.94.725l.548 2.2a1 1 0 00.996.81h.812a1 1 0 00.996-.81l.548-2.2A1 1 0 0113.28 3H16.5a2 2 0 012 2v10a2 2 0 01-2 2H13.28a1 1 0 01-.94-.725l-.548-2.2a1 1 0 00-.996-.81h-.812a1 1 0 00-.996.81l-.548 2.2a1 1 0 01-.94.725H5a2 2 0 01-2-2V5z" />
                    </svg>
                    <input
                      type="tel"
                      required
                      placeholder="08123456789"
                      className="w-full border-0 bg-transparent py-0.5 text-xs text-white placeholder-zinc-500 outline-none"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="space-y-1">
                  <label className="text-[9px] font-extrabold uppercase tracking-wider text-zinc-400">
                    Password (min. 8 karakter)
                  </label>
                  <div className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-950/60 px-3.5 py-2 transition-all focus-within:border-[#bffe00] focus-within:ring-2 focus-within:ring-[#bffe00]/20">
                    <svg className="h-3.5 w-3.5 shrink-0 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    <input
                      type="password"
                      required
                      minLength={8}
                      placeholder="••••••••"
                      className="w-full border-0 bg-transparent py-0.5 text-xs text-white placeholder-zinc-500 outline-none"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </div>

                {/* Referral */}
                <div className="space-y-1">
                  <label className="text-[9px] font-extrabold uppercase tracking-wider text-zinc-400">
                    Kode Referral (Opsional)
                  </label>
                  <div className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-950/60 px-3.5 py-2 transition-all focus-within:border-[#bffe00] focus-within:ring-2 focus-within:ring-[#bffe00]/20">
                    <input
                      type="text"
                      placeholder="KODE88"
                      className="w-full border-0 bg-transparent py-0.5 text-xs text-white placeholder-zinc-500 outline-none"
                      value={referralCode}
                      onChange={(e) => setReferralCode(e.target.value)}
                    />
                  </div>
                </div>

                {/* Consents */}
                <div className="mt-1 space-y-1.5 text-[10px] text-zinc-400">
                  <label className="flex cursor-pointer items-start gap-2">
                    <input
                      type="checkbox"
                      checked={acceptTerms}
                      onChange={(e) => setAcceptTerms(e.target.checked)}
                      className="mt-0.5 accent-[#bffe00]"
                    />
                    <span>Saya menyetujui Syarat &amp; Ketentuan keanggotaan gym.</span>
                  </label>
                  <label className="flex cursor-pointer items-start gap-2">
                    <input
                      type="checkbox"
                      checked={acceptWaiver}
                      onChange={(e) => setAcceptWaiver(e.target.checked)}
                      className="mt-0.5 accent-[#bffe00]"
                    />
                    <span>Saya menyetujui Digital Liability Waiver latihan.</span>
                  </label>
                </div>

                {error && (
                  <div className="mt-1 rounded-xl border border-red-500/30 bg-red-500/10 p-2.5 text-[10px] text-red-400 select-text">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="mt-2 w-full cursor-pointer rounded-xl bg-[#bffe00] py-2.5 text-xs font-extrabold uppercase tracking-wider text-black shadow-md transition-colors hover:bg-lime-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isLoading ? 'Memproses...' : 'Daftar Sekarang'}
                </button>
              </form>
            </div>

            <div className="pb-1 text-center text-[11px] text-zinc-400 select-none">
              Sudah punya akun?{' '}
              <Link to="/login" className="font-extrabold text-[#bffe00] transition-colors hover:text-lime-400">
                Masuk di sini
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
