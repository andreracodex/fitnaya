import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Activity, Clock, Crown, Droplets, Dumbbell, Flame, Footprints, Heart, HeartPulse, Leaf, TrendingUp, UserCheck, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiFetch } from '@/api/client';
import backgroundMarble from '@/assets/home/background-marble.png';
import course1Img from '@/assets/courses/course-1.jpg';
import course2Img from '@/assets/courses/course-2.jpg';
import course3Img from '@/assets/courses/course-3.jpg';
import course4Img from '@/assets/courses/course-4.png';
import course5Img from '@/assets/courses/course-5.png';
import course6Img from '@/assets/courses/course-6.png';
import expLeftImg from '@/assets/home/exp-left.png';
import expRightImg from '@/assets/home/exp-right.png';
import heroAthleteImg from '@/assets/home/hero-athlete.png';
import inspireAthleteImg from '@/assets/home/inspire-athlete.png';
import stripsImg from '@/assets/home/strips.png';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { formatIdr } from '@/lib/utils';
import type { ApiEnvelope, MembershipPlan } from '@/types/api';

const HERO_SLIDES = [
  { hours: '1.5', kcal: '550', poses: '20', sets: '5' },
  { hours: '1.0', kcal: '720', poses: '14', sets: '8' },
  { hours: '2.0', kcal: '640', poses: '24', sets: '6' },
];

export function LandingPage() {
  const [slideIdx, setSlideIdx] = useState(0);
  const [activeProgramIdx, setActiveProgramIdx] = useState(1);

  const { data: plansData } = useQuery({
    queryKey: ['public-plans'],
    queryFn: () => apiFetch<ApiEnvelope<MembershipPlan[]>>('/api/plans', {}, false),
    retry: false,
  });

  const plans = plansData?.data ?? [];
  const stats = HERO_SLIDES[slideIdx];

  const prevSlide = () => setSlideIdx((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  const nextSlide = () => setSlideIdx((i) => (i + 1) % HERO_SLIDES.length);

  const solusiCards = [
    {
      to: '/member',
      title: 'QR & RFID CHECK-IN',
      desc: 'Scan QR dari HP atau tap RFID di turnstile otomatis tanpa antre di meja resepsionis.',
    },
    {
      to: '/member',
      title: 'BOOKING & WAITLIST',
      desc: 'Pesan kelas favorit dengan penguncian kuota real-time dan promosi waitlist otomatis.',
    },
    {
      to: '/trainer',
      title: 'PERSONAL TRAINER',
      desc: 'Atur jadwal ketersediaan trainer, sesi 1-on-1, progress body metrics & komisi otomatis.',
    },
    {
      to: '/owner',
      title: 'SAAS & WHITE-LABEL',
      desc: 'Dukung multi-cabang, custom domain, branding dinamis, kasir POS, dan laporan PPN.',
    },
  ];

  const metrics = [
    { value: '2.500+', label: 'MEMBER AKTIF' },
    { value: '1.200+', label: 'KELAS PER BULAN' },
    { value: '320+', label: 'CABANG & GYM' },
    { value: '98%', label: 'KEPUASAN PENGGUNA' },
  ];

  return (
    <div className="min-h-screen bg-[#070709] text-text">
      <Navbar />

      {/* 1. HERO SECTION (Centered Dramatic Athlete + Floating Tilted Stat Cards) */}
      <section className="relative flex min-h-[680px] w-full flex-col justify-end overflow-hidden bg-[#090a08] px-4 pt-24 pb-0 sm:px-6 lg:min-h-[740px] lg:pt-28 lg:px-8 select-none">
        {/* Subtle olive-lime radial glow behind center athlete */}
        <div
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              'radial-gradient(circle at 50% 52%, rgba(191,254,0,0.14), rgba(191,254,0,0.03) 35%, transparent 62%)',
          }}
        />

        {/* Left & Right Vertical PREV / NEXT Controls */}
        <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous workout"
          className="absolute left-3 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-1.5 text-[11px] font-semibold tracking-widest text-muted/70 transition-colors hover:text-primary-500 sm:flex lg:left-6"
        >
          {'PREV'.split('').map((ch, idx) => (
            <span key={idx}>{ch}</span>
          ))}
        </button>

        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next workout"
          className="absolute right-3 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-1.5 text-[11px] font-semibold tracking-widest text-muted/70 transition-colors hover:text-primary-500 sm:flex lg:right-6"
        >
          {'NEXT'.split('').map((ch, idx) => (
            <span key={idx}>{ch}</span>
          ))}
        </button>

        {/* Center Typography + Athlete Cutout + 4 Floating Cards */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1160px] flex-1 flex-col items-center justify-end pt-2">
          {/* Giant 2-line Display Headline behind athlete's head */}
          <h1 className="relative z-10 text-center font-sans text-4xl font-extrabold leading-[0.98] tracking-tight text-[#eef6d2] sm:text-6xl lg:text-[5.25rem]">
            Sculpt <span className="text-[#78844c]">Your</span> Body,
            <br />
            Elevate <span className="text-[#78844c]">Your</span> Spirit
          </h1>

          {/* Athlete + Floating Cards Container (cards tucked closely behind athlete's shoulders/arms) */}
          <div className="relative z-20 -mt-10 flex w-full max-w-[500px] items-end justify-center sm:-mt-16 lg:-mt-24">
            {/* Top-Left Tilted Card: Hours (z-10 behind athlete z-20) */}
            <div className="animate-float-left absolute left-4 top-20 z-10 hidden w-24 flex-col items-center rounded-2xl border border-white/20 bg-white/[0.06] p-3 text-center shadow-[0_8px_32px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:flex md:left-8 md:top-24">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#bffe00] text-black">
                <Clock className="h-4 w-4" />
              </div>
              <span className="mt-1.5 text-[11px] text-muted">Hours</span>
              <span className="text-base font-extrabold text-white">{stats.hours}</span>
            </div>

            {/* Bottom-Left Tilted Card: Kcal (z-30 in front of athlete z-20) */}
            <div
              style={{ animationDelay: '-2s' }}
              className="pointer-events-none animate-float-left absolute bottom-14 left-2 z-30 hidden w-24 flex-col items-center rounded-2xl border border-white/20 bg-white/[0.06] p-3 text-center shadow-[0_8px_32px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:flex md:bottom-16 md:left-6"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#bffe00] text-black">
                <Flame className="h-4 w-4" />
              </div>
              <span className="mt-1.5 text-[11px] text-muted">Kcal</span>
              <span className="text-base font-extrabold text-white">{stats.kcal}</span>
            </div>

            {/* Center B&W Athlete Image anchored flush to bottom (B&W -> Color on hover) */}
            <div className="relative z-20 flex w-full max-w-[440px] justify-center">
              <img
                src={heroAthleteImg}
                alt="Muscular Athlete"
                style={{
                  WebkitMaskImage:
                    'linear-gradient(to right, transparent 0%, #000 18%, #000 82%, transparent 100%)',
                  maskImage:
                    'linear-gradient(to right, transparent 0%, #000 18%, #000 82%, transparent 100%)',
                }}
                className="h-[380px] w-auto cursor-pointer object-contain object-bottom mix-blend-lighten grayscale contrast-125 transition-all duration-500 ease-out hover:grayscale-0 hover:contrast-100 sm:h-[460px] lg:h-[510px]"
              />
            </div>

            {/* Top-Right Tilted Card: Poses (z-10 behind athlete z-20) */}
            <div
              style={{ animationDelay: '-1s' }}
              className="animate-float-right absolute right-4 top-20 z-10 hidden w-24 flex-col items-center rounded-2xl border border-white/20 bg-white/[0.06] p-3 text-center shadow-[0_8px_32px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:flex md:right-8 md:top-24"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#bffe00] text-black">
                <Activity className="h-4 w-4" />
              </div>
              <span className="mt-1.5 text-[11px] text-muted">Poses</span>
              <span className="text-base font-extrabold text-white">{stats.poses}</span>
            </div>

            {/* Bottom-Right Tilted Card: Sets (z-30 in front of athlete z-20) */}
            <div
              style={{ animationDelay: '-3s' }}
              className="pointer-events-none animate-float-right absolute bottom-14 right-2 z-30 hidden w-24 flex-col items-center rounded-2xl border border-white/20 bg-white/[0.06] p-3 text-center shadow-[0_8px_32px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:flex md:bottom-16 md:right-6"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#bffe00] text-black">
                <Dumbbell className="h-4 w-4" />
              </div>
              <span className="mt-1.5 text-[11px] text-muted">Sets</span>
              <span className="text-base font-extrabold text-white">{stats.sets}</span>
            </div>
          </div>
        </div>

        {/* Bottom Hero Bar overlaid at bottom corners so athlete sits flush at bottom edge */}
        <div className="pointer-events-none absolute inset-x-0 bottom-6 z-30 mx-auto flex w-full max-w-[1343px] flex-wrap items-center justify-between gap-4 px-4 sm:bottom-8 sm:px-6 lg:px-8">
          <div className="pointer-events-auto flex items-center gap-3">
            <div className="flex -space-x-2.5">
              {['A', 'R', 'D'].map((init, i) => (
                <div
                  key={i}
                  className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#090a08] bg-panel text-xs font-bold text-[#bffe00]"
                >
                  {init}
                </div>
              ))}
            </div>
            <div>
              <span className="text-xl font-extrabold text-white">12k+</span>
              <span className="ml-2 text-xs text-muted">Happy Spirits</span>
            </div>
          </div>

          <Button
            to="/register"
            className="pointer-events-auto rounded-full bg-[#bffe00] px-7 py-3.5 text-sm font-bold text-black shadow-glow hover:bg-[#ceff33]"
          >
            Let&apos;s Start &gt;&gt;&gt;
          </Button>
        </div>
      </section>

      {/* 2. BRAND LOGOS + INSPIRED TO INSPIRE YOUR BEST SELF SECTION */}
      <section className="border-t border-white/5 bg-[#070709] py-12 sm:py-16">
        {/* Top 6 Monochrome Partner Logos */}
        <div className="mx-auto mb-16 w-full max-w-[1160px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-3 items-center justify-items-center gap-8 opacity-85 sm:grid-cols-6">
            <span className="font-condensed text-sm font-black tracking-widest text-white uppercase">
              UNDER ARMOUR
            </span>
            <span className="font-sans text-sm font-bold italic tracking-tight text-white">
              Reebok
            </span>
            <span className="font-sans text-sm font-bold lowercase tracking-wider text-white">
              adidas
            </span>
            <span className="font-sans text-sm font-black tracking-wider text-white uppercase">
              PUMA
            </span>
            <span className="text-center font-sans text-[10px] font-black leading-tight tracking-wider text-white uppercase">
              THE NORTH FACE
            </span>
            <span className="font-sans text-base font-black italic tracking-tighter text-white uppercase">
              NIKE
            </span>
          </div>
        </div>

        {/* Centered Headline */}
        <div className="mx-auto w-full max-w-[1040px] px-4 text-center sm:px-6">
          <h2 className="font-sans text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
            Inspired to
            <br />
            <span className="text-[#e6f5a3]">Inspire Your Best Self</span>
          </h2>
          <p className="mt-3 text-xs text-muted sm:text-sm">
            We&apos;re Your Partner In Achieving A Healthier, Stronger, And More Confident You.
          </p>

          {/* Feature Showcase Card (matched to Discover cards: rounded-[32px], borderless, olive-charcoal gradient) */}
          <div className="relative mt-10 overflow-hidden rounded-[32px] bg-gradient-to-b from-[#181a13] to-[#12140f] text-left shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
            <div className="grid items-center lg:grid-cols-12">
              {/* Left 2-col checklist */}
              <div className="relative z-20 grid gap-x-8 gap-y-7 p-8 sm:grid-cols-2 sm:p-12 lg:col-span-8">
                {[
                  { icon: Leaf, label: 'Nutrition Guidance' },
                  { icon: UserCheck, label: 'Expert Trainers' },
                  { icon: TrendingUp, label: 'Progress Tracking' },
                  { icon: Crown, label: 'Premium Membership' },
                  { icon: Users, label: 'Community Support' },
                  { icon: Dumbbell, label: 'Next-Level Fitness Spaces' },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className="flex items-center gap-3.5">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#05080d] text-[#bffe00]">
                        <Icon className="h-5 w-5" strokeWidth={2.4} />
                      </div>
                      <span className="text-sm font-medium text-white">{item.label}</span>
                    </div>
                  );
                })}
              </div>

              {/* Right Dramatic B&W Athlete (B&W -> Color on hover) */}
              <div className="relative flex h-[280px] items-end justify-end overflow-hidden lg:col-span-4 lg:h-[340px]">
                <img
                  src={inspireAthleteImg}
                  alt="Fitnaya Athlete"
                  className="h-full w-auto cursor-pointer object-contain object-bottom grayscale contrast-125 brightness-90 transition-all duration-500 ease-out hover:grayscale-0 hover:contrast-100 hover:brightness-100"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#151612] via-transparent to-transparent" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#151612] to-transparent" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. DISCOVER WHAT SETS US APART SECTION */}
      <section className="bg-[#070709] py-16 sm:py-20 select-none">
        <div className="mx-auto w-full max-w-[1343px] px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-xl text-center">
            <h2 className="font-sans text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
              Discover
              <br />
              <span className="text-[#e6f5a3]">What Sets Us Apart</span>
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-muted sm:text-sm">
              We Deliver A Fitness Experience That&apos;s Truly One-Of-A-Kind. Explore How We Help
              You Achieve Your Goals Faster And Smarter.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: HeartPulse,
                title: 'Cardio Training',
                desc: 'Boost endurance and heart health with high-energy cardio sessions designed to keep you moving.',
              },
              {
                icon: Dumbbell,
                title: 'Strength Build',
                desc: 'Develop power and resilience through expert-guided strength training tailored to all fitness levels.',
              },
              {
                icon: Droplets,
                title: 'Fat Loss',
                desc: 'Shed unwanted fat with dynamic workout routines and fat-burning strategies that deliver lasting results.',
              },
              {
                icon: Flame,
                title: 'HIIT Workouts',
                desc: 'Maximize calorie burn and improve fitness with short, intense high-intensity interval training sessions.',
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              const isActive = activeProgramIdx === idx;
              return (
                <div
                  key={item.title}
                  onClick={() => setActiveProgramIdx(idx)}
                  className={`flex min-h-[230px] cursor-pointer flex-col justify-between rounded-[32px] p-7 transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-b from-[#404531] to-[#343828] shadow-[0_20px_50px_rgba(0,0,0,0.45)]'
                      : 'bg-gradient-to-b from-[#181a13] to-[#12140f] hover:from-[#1f2218]'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#05080d] text-[#bffe00]">
                        <Icon className="h-5 w-5" strokeWidth={2.5} />
                      </div>
                      <h3 className="text-xl font-bold tracking-tight text-white">{item.title}</h3>
                    </div>
                    <p
                      className={`mt-4 text-[13px] leading-[1.55] ${
                        isActive ? 'text-[#c8ccb8]' : 'text-[#9aa192]'
                      }`}
                    >
                      {item.desc}
                    </p>
                  </div>

                  <div className="mt-6 flex justify-end">
                    <Link
                      to="/register"
                      onClick={(e) => e.stopPropagation()}
                      className={`rounded-full px-5 py-2 text-xs font-bold text-[#090a07] transition-colors ${
                        isActive
                          ? 'bg-[#bffe00] hover:bg-[#ceff33]'
                          : 'bg-[#708814] hover:bg-[#bffe00]'
                      }`}
                    >
                      See Plan
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination Dots */}
          <div className="mt-8 flex items-center justify-center gap-2">
            {[0, 1, 2].map((dotIdx) => {
              const activeDot = activeProgramIdx % 3 === dotIdx;
              return (
                <button
                  key={dotIdx}
                  type="button"
                  aria-label={`Slide ${dotIdx + 1}`}
                  onClick={() => setActiveProgramIdx(dotIdx)}
                  className={`h-2 rounded-full transition-all ${
                    activeDot ? 'w-6 bg-primary-500' : 'w-2 bg-white/20 hover:bg-white/40'
                  }`}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. TRAIN SMARTER UNLEASH YOUR POTENTIAL SECTION */}
      <section className="bg-[#070709] py-16 sm:py-20 select-none">
        <div className="mx-auto w-full max-w-[1100px] px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-xl text-center">
            <h2 className="font-sans text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
              Train Smarter
              <br />
              <span className="text-[#e6f5a3]">Unleash Your Potential</span>
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-muted sm:text-sm">
              Unlock Your Full Potential With Our Expertly Designed Courses, Tailored To Help You
              Maximize Results In Less Time.
            </p>
          </div>

          <div className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { title: 'Barbell Basics', img: course1Img },
              { title: 'Kettlebell Masterclass', img: course2Img },
              { title: 'Cardio Power Boost', img: course3Img },
              { title: 'Hypertrophy', img: course4Img },
              { title: 'Rope Climbing', img: course5Img },
              { title: 'TRX Suspension', img: course6Img },
            ].map((course) => (
              <Link key={course.title} to="/register" className="group block text-center">
                <div className="relative mx-auto aspect-[4/3.6] w-full overflow-hidden rounded-2xl bg-[#111218]">
                  {/* Olive-lime diagonal accent strip on top-right corner */}
                  <div
                    className="pointer-events-none absolute -right-6 -top-6 z-0 h-20 w-20 rotate-45 bg-[#6b7d22] transition-colors group-hover:bg-[#bffe00]"
                  />
                  {/* Chamfered B&W Image */}
                  <div
                    className="relative z-10 h-full w-full overflow-hidden rounded-2xl"
                    style={{
                      clipPath:
                        'polygon(0 0, calc(100% - 26px) 0, 100% 26px, 100% 100%, 26px 100%, 0 calc(100% - 26px))',
                    }}
                  >
                    <img
                      src={course.img}
                      alt={course.title}
                      className="h-full w-full object-cover grayscale contrast-125 transition-all duration-500 ease-out group-hover:scale-105 group-hover:grayscale-0 group-hover:contrast-100"
                    />
                  </div>
                </div>
                <p className="mt-3.5 text-sm font-bold text-[#e6f5a3] transition-colors group-hover:text-[#bffe00]">
                  {course.title}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. EXPERIENCE FITNESS LIKE NEVER BEFORE SECTION */}
      <section className="bg-[#070709] py-16 sm:py-20 select-none">
        <div className="mx-auto w-full max-w-[1100px] px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-sans text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
              Experience
              <br />
              <span className="text-[#e6f5a3]">Fitness Like Never Before</span>
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-muted sm:text-sm">
              Transform The Way You Train With Innovative Workouts, Expert Guidance, And
              State-Of-The-Art Facilities.
            </p>
          </div>

          <div className="mt-14 grid items-start gap-8 lg:grid-cols-2">
            {/* Left Card: Endurance Evolution */}
            <div className="group relative min-h-[380px] overflow-hidden rounded-[32px] bg-gradient-to-b from-[#181a13] to-[#12140f] p-7 shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
              {/* Left Athlete Cutout */}
              <div className="pointer-events-none absolute bottom-0 left-0 z-10 h-[92%] w-[55%]">
                <img
                  src={expLeftImg}
                  alt="Endurance Evolution"
                  className="pointer-events-auto h-full w-full cursor-pointer object-contain object-bottom grayscale contrast-125 transition-all duration-500 ease-out hover:grayscale-0 hover:contrast-100"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#12140f] to-transparent" />
              </div>

              {/* Right Copy + Tilted BPM Widget */}
              <div className="relative z-20 ml-auto flex h-full w-[58%] flex-col items-end text-right">
                <h3 className="text-xl font-bold text-[#e6f5a3] sm:text-2xl">
                  Endurance Evolution
                </h3>
                <p className="mt-3 text-xs leading-relaxed text-[#b7bda9]">
                  Boost Your Stamina And Resilience With Tailored Cardio And Endurance Workouts
                  Designed To Keep You Moving Stronger For Longer.
                </p>
                <Link
                  to="/register"
                  className="mt-5 rounded-full bg-[#bffe00] px-5 py-2 text-xs font-bold text-black transition-colors hover:bg-[#ceff33]"
                >
                  Read More
                </Link>

                {/* Tilted BPM Mini Card */}
                <div className="mt-8 w-28 -rotate-12 rounded-2xl border border-white/10 bg-gradient-to-b from-[#454b35] to-[#24281b] p-3.5 text-center shadow-xl">
                  <Heart className="mx-auto h-6 w-6 fill-[#bffe00] text-[#bffe00]" />
                  <svg viewBox="0 0 80 24" className="my-1.5 w-full stroke-[#0b0d09]" fill="none" strokeWidth={2}>
                    <path d="M0 14 H18 L24 4 L30 20 L36 10 L42 14 H80" />
                  </svg>
                  <p className="text-lg font-extrabold leading-none text-white">95</p>
                  <p className="mt-0.5 text-[10px] tracking-wider text-[#b7bda9]">BPM</p>
                </div>
              </div>
            </div>

            {/* Right Card: Speed Surge (offset downward) */}
            <div className="group relative min-h-[380px] overflow-hidden rounded-[32px] bg-gradient-to-b from-[#181a13] to-[#12140f] p-7 shadow-[0_20px_50px_rgba(0,0,0,0.45)] lg:mt-16">
              {/* Right Athlete Cutout */}
              <div className="pointer-events-none absolute bottom-0 right-0 z-10 h-[92%] w-[55%]">
                <img
                  src={expRightImg}
                  alt="Speed Surge"
                  className="pointer-events-auto h-full w-full cursor-pointer object-contain object-bottom grayscale contrast-125 transition-all duration-500 ease-out hover:grayscale-0 hover:contrast-100"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#12140f] to-transparent" />
              </div>

              {/* Left Copy + Tilted Steps Widget */}
              <div className="relative z-20 mr-auto flex h-full w-[58%] flex-col items-start text-left">
                <h3 className="text-xl font-bold text-[#e6f5a3] sm:text-2xl">Speed Surge</h3>
                <p className="mt-3 text-xs leading-relaxed text-[#b7bda9]">
                  Boost Your Agility And Explosiveness With High-Intensity Sprint And Movement
                  Drills. Speed Surge Is Designed To Take Your Performance To The Next Level!
                </p>
                <Link
                  to="/register"
                  className="mt-5 rounded-full bg-[#bffe00] px-5 py-2 text-xs font-bold text-black transition-colors hover:bg-[#ceff33]"
                >
                  Read More
                </Link>

                {/* Tilted Steps Mini Card */}
                <div className="mt-8 w-28 -rotate-12 rounded-2xl border border-white/10 bg-gradient-to-b from-[#454b35] to-[#24281b] p-3.5 text-center shadow-xl">
                  <Footprints className="mx-auto h-5 w-5 text-[#bffe00]" />
                  <div className="mx-auto mt-2 flex h-14 w-14 flex-col items-center justify-center rounded-full border-2 border-[#bffe00]/40 border-t-[#bffe00]">
                    <span className="text-sm font-extrabold leading-none text-white">1024</span>
                    <span className="mt-0.5 text-[8px] tracking-wider text-[#b7bda9]">STEPS</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. SOLUSI LENGKAP SECTION */}
      <section id="solusi" className="relative overflow-hidden border-t border-white/5 py-20">
        <div className="absolute inset-0">
          <img
            src={backgroundMarble}
            alt="Marble background"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-[#070709]/95" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1343px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="flex flex-col justify-start lg:col-span-3">
              <span className="text-xs font-extrabold uppercase tracking-widest text-primary-500">
                UNTUK SEMUA KEBUTUHAN
              </span>
              <h2 className="mt-2 font-condensed text-4xl font-extrabold uppercase leading-[0.95] text-white sm:text-5xl">
                SOLUSI LENGKAP OPERASIONAL GYM
              </h2>
              <p className="mt-4 text-xs leading-relaxed text-muted">
                Kami hadir untuk membantu pemilik gym, trainer, staf resepsionis, dan member
                berinteraksi dalam satu ekosistem digital.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-9 xl:grid-cols-4">
              {solusiCards.map((c) => (
                <Link
                  key={c.title}
                  to={c.to}
                  className="group flex min-h-[195px] flex-col justify-between rounded-2xl border border-white/5 bg-[#111218] p-5 shadow-md transition-all hover:border-primary-500/20 hover:bg-[#15161f]"
                >
                  <div>
                    <div className="mb-3 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/5 bg-[#181920] transition-colors group-hover:border-primary-500/10">
                      <svg className="h-5 w-5 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-primary-500">
                      {c.title}
                    </h3>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-muted/95">{c.desc}</p>
                  </div>
                  <div className="mt-3">
                    <svg
                      className="h-3.5 w-3.5 text-primary-500 transition-transform group-hover:translate-x-1"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={3}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. METRICS BANNER */}
      <div className="relative w-full overflow-hidden bg-transparent py-6 sm:py-8 md:py-10 select-none">
        <div className="absolute inset-0 z-0 flex items-center justify-center">
          <img
            src={stripsImg}
            alt="Paint Stripe Background"
            className="h-full w-full scale-y-110 object-cover md:scale-y-100"
          />
        </div>
        <div className="relative z-10 mx-auto w-full max-w-[1343px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-4 text-center text-black sm:gap-6 md:grid-cols-4">
            {metrics.map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col items-center justify-center border-r border-black/10 px-2 last:border-r-0"
              >
                <span className="font-condensed text-2xl font-extrabold leading-none sm:text-3xl md:text-5xl">
                  {stat.value}
                </span>
                <span className="mt-1 font-condensed text-[10px] font-bold uppercase tracking-wider opacity-90 sm:text-xs md:text-sm">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. MEMBERSHIP PLANS SECTION */}
      {plans.length > 0 && (
        <section id="paket" className="mx-auto w-full max-w-[1343px] px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-8">
            <p className="text-xs font-extrabold uppercase tracking-widest text-primary-500">
              Membership Plans
            </p>
            <h2 className="font-condensed text-4xl font-extrabold uppercase text-white">
              Pilih Paket Latihan
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {plans.map((plan) => (
              <Card key={plan.id} className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-condensed text-2xl font-bold uppercase text-white">
                      {plan.name}
                    </h3>
                    <Badge tone={plan.is_all_branch ? 'success' : 'default'}>
                      {plan.is_all_branch ? 'All Branch' : 'Single Branch'}
                    </Badge>
                  </div>
                  <p className="mt-3 font-condensed text-4xl font-black text-primary-500">
                    {formatIdr(plan.price_idr)}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    Berlaku {plan.duration_days} hari • Maks {plan.max_members} member
                  </p>
                  {plan.description && (
                    <p className="mt-4 text-sm text-muted">{plan.description}</p>
                  )}
                </div>
                <Button className="mt-6 w-full font-bold" to="/register">
                  Pilih Paket
                </Button>
              </Card>
            ))}
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
}
