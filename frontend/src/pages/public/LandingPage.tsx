import { Fragment, useState, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Activity, ChevronLeft, ChevronRight, Clock, Crown, Droplets, Dumbbell, Flame, Footprints, Heart, HeartPulse, Leaf, Star, TrendingUp, UserCheck, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiFetch } from '@/api/client';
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
import trainer4Img from '@/assets/home/trainer-4.png';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/Button';
import {
  DEFAULT_LANDING_SECTION_ORDER,
  DEFAULT_LANDING_SECTIONS_CMS,
  type LandingSectionId,
  useCmsSection,
} from '@/lib/cms';
import type { ApiEnvelope, LandingHeroConfig } from '@/types/api';

const DEFAULT_HERO: LandingHeroConfig = {
  line1_before: 'Sculpt',
  line1_accent: 'Your',
  line1_after: 'Body,',
  line2_before: 'Elevate',
  line2_accent: 'Your',
  line2_after: 'Spirit',
  image_url: null,
  social_count: '12k+',
  social_label: 'Happy Spirits',
  cta_label: "Let's Start >>>",
  cta_to: '/register',
  slides: [
    { hours: '1.5', kcal: '550', poses: '20', sets: '5' },
    { hours: '1.0', kcal: '720', poses: '14', sets: '8' },
    { hours: '2.0', kcal: '640', poses: '24', sets: '6' },
  ],
};

export function LandingPage() {
  const [slideIdx, setSlideIdx] = useState(0);
  const [activeProgramIdx, setActiveProgramIdx] = useState(1);
  const [activeTrainerIdx, setActiveTrainerIdx] = useState(0);
  const [activeStoryIdx, setActiveStoryIdx] = useState(0);
  const [ctaEmail, setCtaEmail] = useState('');
  const [ctaJoined, setCtaJoined] = useState(false);

  const { data: heroRes } = useQuery({
    queryKey: ['public-hero'],
    queryFn: () => apiFetch<ApiEnvelope<LandingHeroConfig>>('/api/public/hero', {}, false),
    retry: false,
  });

  const hero = heroRes?.data ?? DEFAULT_HERO;
  const cms = useCmsSection('landing_sections', DEFAULT_LANDING_SECTIONS_CMS);
  const heroSlides = hero.slides?.length ? hero.slides : DEFAULT_HERO.slides;
  const stats = heroSlides[slideIdx % heroSlides.length] ?? heroSlides[0];

  const prevSlide = () => setSlideIdx((i) => (i - 1 + heroSlides.length) % heroSlides.length);
  const nextSlide = () => setSlideIdx((i) => (i + 1) % heroSlides.length);

  const hiddenSet = new Set(cms.hidden_sections ?? []);
  const orderedSections: LandingSectionId[] = (
    cms.section_order && cms.section_order.length > 0
      ? [
          ...cms.section_order,
          ...DEFAULT_LANDING_SECTION_ORDER.filter((id) => !cms.section_order?.includes(id)),
        ]
      : DEFAULT_LANDING_SECTION_ORDER
  ).filter((id) => !hiddenSet.has(id));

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
          <h1 className="relative z-10 text-center font-fitnaya text-4xl font-extrabold leading-[0.98] tracking-tight text-[#eef6d2] sm:text-6xl lg:text-[5.25rem]">
            {hero.line1_before}{' '}
            <span className="text-[#78844c]">{hero.line1_accent}</span>{' '}
            {hero.line1_after}
            <br />
            {hero.line2_before}{' '}
            <span className="text-[#78844c]">{hero.line2_accent}</span>{' '}
            {hero.line2_after}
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
                src={hero.image_url || heroAthleteImg}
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
              <span className="text-xl font-extrabold text-white">{hero.social_count}</span>
              <span className="ml-2 text-xs text-muted">{hero.social_label}</span>
            </div>
          </div>

          <Button
            to={hero.cta_to || '/register'}
            className="pointer-events-auto rounded-full bg-[#bffe00] px-7 py-3.5 text-sm font-bold text-black shadow-glow hover:bg-[#ceff33]"
          >
            {hero.cta_label}
          </Button>
        </div>
      </section>

      {(() => {
        const sectionsMap: Record<LandingSectionId, ReactNode> = {
          inspired: (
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
          <h2 className="font-fitnaya text-3xl font-extrabold leading-tight tracking-tight text-[#eef6d2] sm:text-5xl">
            {cms.inspired_line1}
            <br />
            <span className="text-[#78844c]">{cms.inspired_line2}</span>
          </h2>
          <p className="mt-3 text-xs text-muted sm:text-sm">
            {cms.inspired_subtitle}
          </p>

          {/* Feature Showcase Card (matched to Discover cards: rounded-[32px], borderless, olive-charcoal gradient) */}
          <div className="relative mt-10 overflow-hidden rounded-[32px] bg-gradient-to-b from-[#181a13] to-[#12140f] text-left shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
            <div className="grid grid-cols-12 items-end sm:items-center">
              {/* Left checklist */}
              <div className="relative z-20 col-span-7 grid gap-x-4 gap-y-4 p-5 sm:col-span-8 sm:grid-cols-2 sm:gap-x-8 sm:gap-y-7 sm:p-12">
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
                    <div key={item.label} className="flex items-center gap-2.5 sm:gap-3.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#05080d] text-[#bffe00] sm:h-11 sm:w-11">
                        <Icon className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={2.4} />
                      </div>
                      <span className="text-xs font-medium leading-tight text-white sm:text-sm">
                        {item.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Right Dramatic B&W Athlete (B&W -> Color on hover) */}
              <div className="relative col-span-5 flex h-[250px] items-end justify-end overflow-hidden sm:col-span-4 sm:h-[320px] lg:h-[340px]">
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
          ),
          discover: (
      <section className="bg-[#070709] py-16 sm:py-20 select-none">
        <div className="mx-auto w-full max-w-[1343px] px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-xl text-center">
            <h2 className="font-fitnaya text-3xl font-extrabold leading-tight tracking-tight text-[#eef6d2] sm:text-5xl">
              {cms.discover_line1}
              <br />
              <span className="text-[#78844c]">{cms.discover_line2}</span>
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-muted sm:text-sm">
              {cms.discover_subtitle}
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
                  className={`flex min-h-[230px] cursor-pointer flex-col justify-between rounded-[32px] p-7 transition-all duration-200 ${isActive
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
                      className={`mt-4 text-[13px] leading-[1.55] ${isActive ? 'text-[#c8ccb8]' : 'text-[#9aa192]'
                        }`}
                    >
                      {item.desc}
                    </p>
                  </div>

                  <div className="mt-6 flex justify-end">
                    <Link
                      to="/register"
                      onClick={(e) => e.stopPropagation()}
                      className={`rounded-full px-5 py-2 text-xs font-bold text-[#090a07] transition-colors ${isActive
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
                  className={`h-2 rounded-full transition-all ${activeDot ? 'w-6 bg-primary-500' : 'w-2 bg-white/20 hover:bg-white/40'
                    }`}
                />
              );
            })}
          </div>
        </div>
      </section>
          ),
          train: (
      <section className="bg-[#070709] py-16 sm:py-20 select-none">
        <div className="mx-auto w-full max-w-[1100px] px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-xl text-center">
            <h2 className="font-fitnaya text-3xl font-extrabold leading-tight tracking-tight text-[#eef6d2] sm:text-5xl">
              {cms.train_line1}
              <br />
              <span className="text-[#78844c]">{cms.train_line2}</span>
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-muted sm:text-sm">
              {cms.train_subtitle}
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
                <p className="mt-3.5 text-sm font-bold text-[#78844c] transition-colors group-hover:text-[#bffe00]">
                  {course.title}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>
          ),
          experience: (
      <section className="bg-[#070709] py-16 sm:py-20 select-none">
        <div className="mx-auto w-full max-w-[1100px] px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-fitnaya text-3xl font-extrabold leading-tight tracking-tight text-[#eef6d2] sm:text-5xl">
              {cms.experience_line1}
              <br />
              <span className="text-[#78844c]">{cms.experience_line2}</span>
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-muted sm:text-sm">
              {cms.experience_subtitle}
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
                <h3 className="text-xl font-bold text-[#78844c] sm:text-2xl">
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
                <h3 className="text-xl font-bold text-[#78844c] sm:text-2xl">Speed Surge</h3>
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
          ),
          trainers: (
      <section className="bg-[#070709] py-16 sm:py-20 select-none">
        <div className="mx-auto w-full max-w-[1100px] px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-fitnaya text-3xl font-extrabold leading-tight tracking-tight text-[#eef6d2] sm:text-5xl">
              {cms.trainers_line1}
              <br />
              <span className="text-[#78844c]">{cms.trainers_line2}</span>
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-muted sm:text-sm">
              {cms.trainers_subtitle}
            </p>
          </div>

          <div className="mt-12 grid gap-8 sm:grid-cols-3">
            {[
              [
                { name: 'Blake Hunter', img: inspireAthleteImg },
                { name: 'Liam Crossfit', img: expLeftImg },
                { name: 'Logan Torque', img: expRightImg },
              ],
              [
                { name: 'Liam Crossfit', img: expLeftImg },
                { name: 'Logan Torque', img: expRightImg },
                { name: 'Marcus Steel', img: trainer4Img },
              ],
              [
                { name: 'Logan Torque', img: expRightImg },
                { name: 'Marcus Steel', img: trainer4Img },
                { name: 'Blake Hunter', img: inspireAthleteImg },
              ],
            ][activeTrainerIdx].map((trainer) => (
              <Link key={trainer.name} to="/trainer" className="group block text-center">
                <div
                  className="relative mx-auto flex h-[320px] w-full items-end justify-center overflow-hidden"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 45%, rgba(191,254,0,0.09), #11130d 65%, #090a08 100%)',
                    clipPath:
                      'polygon(28px 0, 100% 0, 100% calc(100% - 28px), calc(100% - 28px) 100%, 0 100%, 0 28px)',
                  }}
                >
                  <img
                    src={trainer.img}
                    alt={trainer.name}
                    className="h-[92%] w-auto object-contain object-bottom grayscale contrast-125 transition-all duration-500 ease-out group-hover:scale-105 group-hover:grayscale-0 group-hover:contrast-100"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#090a08] to-transparent" />
                </div>
                <p className="mt-4 text-sm font-bold text-[#78844c] transition-colors group-hover:text-[#bffe00]">
                  {trainer.name}
                </p>
              </Link>
            ))}
          </div>

          {/* Slanted Pill Indicators */}
          <div className="mt-8 flex items-center justify-center gap-2">
            {[0, 1, 2].map((idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Trainer slide ${idx + 1}`}
                onClick={() => setActiveTrainerIdx(idx)}
                className={`h-1.5 w-4 -skew-x-12 rounded-sm transition-colors ${activeTrainerIdx === idx ? 'bg-[#bffe00]' : 'bg-white/20 hover:bg-white/40'
                  }`}
              />
            ))}
          </div>
        </div>
      </section>
          ),
          stories: (
      <section className="bg-[#070709] py-16 sm:py-24 select-none">
        <div className="mx-auto w-full max-w-[1160px] px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-fitnaya text-3xl font-extrabold leading-tight tracking-tight text-[#eef6d2] sm:text-5xl">
              {cms.stories_line1}
              <br />
              {cms.stories_line2_prefix}{' '}
              <span className="text-[#78844c]">{cms.stories_line2_accent}</span>
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-muted sm:text-sm">
              {cms.stories_subtitle}
            </p>
          </div>

          {(() => {
            const storyImages = [trainer4Img, expLeftImg, expRightImg];
            const storiesData =
              cms.stories?.length > 0 ? cms.stories : DEFAULT_LANDING_SECTIONS_CMS.stories;
            const stories = storiesData.map((s, idx) => ({
              ...s,
              img: storyImages[idx % storyImages.length],
              shortName: s.name,
            }));
            const active = stories[activeStoryIdx];
            const nextOne = stories[(activeStoryIdx + 1) % stories.length];
            const nextTwo = stories[(activeStoryIdx + 2) % stories.length];

            return (
              <div className="mt-14 grid items-center gap-10 lg:grid-cols-12">
                {/* Left Featured Story + Overlapping Frosted Quote Card */}
                <div className="relative flex min-h-[380px] items-end lg:col-span-7">
                  {/* Chamfered Olive Backdrop + B&W Athlete */}
                  <div
                    className="relative flex h-[360px] w-[72%] items-end justify-center overflow-hidden"
                    style={{
                      background:
                        'radial-gradient(circle at 55% 45%, rgba(191,254,0,0.12), #15180e 65%, #090a08 100%)',
                      clipPath:
                        'polygon(0 0, calc(100% - 36px) 0, 100% 36px, 100% 100%, 0 100%)',
                    }}
                  >
                    <img
                      src={active.img}
                      alt={active.name}
                      className="h-[95%] w-auto cursor-pointer object-contain object-bottom grayscale contrast-125 transition-all duration-500 ease-out hover:grayscale-0 hover:contrast-100"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#070709] to-transparent" />
                  </div>

                  {/* Overlapping Glass Quote Card */}
                  <div className="relative z-20 -ml-[32%] mb-6 w-[66%] rounded-2xl border border-white/15 bg-[#1b1e16]/85 p-6 shadow-[0_20px_50px_rgba(0,0,0,0.65)] backdrop-blur-xl">
                    <p className="text-xs leading-relaxed text-white/90 sm:text-sm">
                      {active.quote}
                    </p>
                    <div className="mt-5 flex items-end justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-white">&ndash; {active.name}</p>
                        <p className="text-[10px] text-muted">{active.location}</p>
                      </div>
                      <div className="flex items-center gap-0.5 text-[#bffe00]">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-[#bffe00]" />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Controls + 2 Vertical Preview Cards */}
                <div className="flex flex-col gap-5 lg:col-span-5">
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      aria-label="Previous story"
                      onClick={() =>
                        setActiveStoryIdx((i) => (i - 1 + stories.length) % stories.length)
                      }
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-muted transition-colors hover:border-[#bffe00] hover:text-[#bffe00]"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next story"
                      onClick={() => setActiveStoryIdx((i) => (i + 1) % stories.length)}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-muted transition-colors hover:border-[#bffe00] hover:text-[#bffe00]"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { item: nextOne, offset: 1 },
                      { item: nextTwo, offset: 2 },
                    ].map(({ item, offset }) => (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() => setActiveStoryIdx((activeStoryIdx + offset) % stories.length)}
                        className="group relative flex h-[250px] items-end justify-center overflow-hidden rounded-2xl bg-[#12140f] text-left transition-all"
                      >
                        <img
                          src={item.img}
                          alt={item.shortName}
                          className="h-[90%] w-auto object-contain object-bottom grayscale contrast-125 transition-all duration-500 ease-out group-hover:grayscale-0 group-hover:contrast-100"
                        />
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#090a08] to-transparent" />
                        <span
                          className="absolute bottom-4 right-2.5 text-xs font-bold tracking-wide text-[#78844c] transition-colors group-hover:text-[#bffe00]"
                          style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
                        >
                          {item.shortName}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      </section>
          ),
          cta: (
      <section className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="relative overflow-hidden rounded-[32px] bg-[#b4ef00] px-6 py-16 text-center shadow-[0_24px_60px_rgba(180,239,0,0.18)] sm:px-12 sm:py-20 lg:py-24">
          {/* Subtle top checkerboard texture fading down */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[55%] opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(45deg, rgba(0,0,0,0.22) 25%, transparent 25%), linear-gradient(-45deg, rgba(0,0,0,0.22) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(0,0,0,0.22) 75%), linear-gradient(-45deg, transparent 75%, rgba(0,0,0,0.22) 75%)',
              backgroundSize: '48px 48px',
              backgroundPosition: '0 0, 0 24px, 24px -24px, -24px 0',
              maskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 100%)',
              WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 100%)',
            }}
          />

          <div className="relative z-10 mx-auto max-w-3xl">
            <h2 className="font-fitnaya text-3xl font-extrabold tracking-tight text-[#070709] sm:text-5xl lg:text-[54px] lg:leading-[1.1]">
              {cms.cta_title}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-xs font-medium text-[#070709]/80 sm:text-sm">
              {cms.cta_subtitle}
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (ctaEmail.trim()) {
                  setCtaJoined(true);
                  setCtaEmail('');
                }
              }}
              className="mx-auto mt-8 flex max-w-md flex-col items-center justify-center gap-3 sm:flex-row"
            >
              <input
                type="email"
                required
                value={ctaEmail}
                onChange={(e) => {
                  setCtaEmail(e.target.value);
                  if (ctaJoined) setCtaJoined(false);
                }}
                placeholder="Your Email"
                aria-label="Your Email"
                className="h-11 w-full rounded-lg bg-white px-4 text-sm text-[#070709] placeholder:text-neutral-400 shadow-sm outline-none ring-1 ring-black/5 transition focus:ring-2 focus:ring-[#070709]"
              />
              <button
                type="submit"
                className="h-11 w-full shrink-0 rounded-lg bg-[#0c0d0b] px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1a1c17] sm:w-auto"
              >
                {cms.cta_button}
              </button>
            </form>

            {ctaJoined && (
              <p className="mt-3 text-xs font-semibold text-[#070709]">
                Thank you for joining! Check your inbox for your welcome invite.
              </p>
            )}
          </div>
        </div>
      </section>
          ),
        };
        return orderedSections.map((id) => <Fragment key={id}>{sectionsMap[id]}</Fragment>);
      })()}

      <Footer />
    </div>
  );
}
