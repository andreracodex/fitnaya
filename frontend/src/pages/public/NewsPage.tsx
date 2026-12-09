import { useMemo, useState } from 'react';
import { ArrowRight, Calendar, Clock, Newspaper, User, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import course1Img from '@/assets/courses/course-1.jpg';
import course2Img from '@/assets/courses/course-2.jpg';
import course3Img from '@/assets/courses/course-3.jpg';
import course4Img from '@/assets/courses/course-4.png';
import course5Img from '@/assets/courses/course-5.png';
import course6Img from '@/assets/courses/course-6.png';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { DEFAULT_NEWS_PAGE_CMS, type NewsArticleCms, useCmsSection } from '@/lib/cms';
import { cn } from '@/lib/utils';

type NewsCategory = 'all' | 'product' | 'business' | 'training' | 'community';

type ResolvedArticle = NewsArticleCms & { image: string };

const CATEGORY_FALLBACK_IMAGES = [
  course4Img,
  course5Img,
  course6Img,
  course1Img,
  course2Img,
  course3Img,
];

export function NewsPage() {
  const [category, setCategory] = useState<NewsCategory>('all');
  const [selectedArticle, setSelectedArticle] = useState<ResolvedArticle | null>(null);
  const cms = useCmsSection('news_page', DEFAULT_NEWS_PAGE_CMS);

  const articles: ResolvedArticle[] = useMemo(() => {
    const source = cms.articles?.length ? cms.articles : DEFAULT_NEWS_PAGE_CMS.articles;
    return source.map((a, idx) => ({
      ...a,
      image: a.imageUrl || CATEGORY_FALLBACK_IMAGES[idx % CATEGORY_FALLBACK_IMAGES.length],
    }));
  }, [cms.articles]);

  const featuredArticle = useMemo(
    () => articles.find((a) => a.featured) ?? articles[0],
    [articles],
  );

  const filteredArticles = useMemo(() => {
    const list =
      category === 'all'
        ? articles.filter((a) => a.id !== featuredArticle?.id)
        : articles.filter((a) => a.category === category);
    return list;
  }, [articles, category, featuredArticle]);

  return (
    <div className="min-h-screen bg-[#070709] text-white">
      <Navbar />

      {/* HERO HEADER */}
      <section className="relative overflow-hidden px-4 pb-12 pt-32 sm:px-6 lg:px-8 lg:pb-16 lg:pt-36">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              'radial-gradient(circle at 50% 15%, rgba(191,254,0,0.14), rgba(191,254,0,0.03) 38%, transparent 68%)',
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1160px] text-center">
          <h1 className="font-fitnaya text-4xl font-extrabold leading-[0.98] tracking-tight text-[#eef6d2] sm:text-6xl lg:text-[5.25rem]">
            {cms.hero_line1_before}{' '}
            <span className="text-[#78844c]">{cms.hero_line1_accent}</span>
            <br />
            {cms.hero_line2_before}{' '}
            <span className="text-[#78844c]">{cms.hero_line2_accent}</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-neutral-400 sm:text-base">
            {cms.hero_subtitle}
          </p>

          {/* Category Filter Tabs */}
          <div className="mt-10 inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-white/10 bg-[#111216] p-1.5">
            {(
              [
                { id: 'all', label: 'Semua Berita' },
                { id: 'product', label: 'Update Produk' },
                { id: 'business', label: 'Tips Bisnis Gym' },
                { id: 'training', label: 'Training & Nutrisi' },
                { id: 'community', label: 'Event & Komunitas' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={cn(
                  'rounded-full px-4 py-1.5 text-xs font-semibold transition-all sm:text-sm',
                  category === tab.id
                    ? 'bg-[#bffe00] text-[#070709] shadow-sm'
                    : 'text-neutral-400 hover:text-white',
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED ARTICLE (shown when filter is 'all') */}
      {category === 'all' && (
        <section className="mx-auto max-w-[1260px] px-4 pb-12 sm:px-6 lg:px-8">
          <article
            onClick={() => setSelectedArticle(featuredArticle)}
            className="group grid cursor-pointer overflow-hidden rounded-3xl border border-[#bffe00]/30 bg-gradient-to-br from-[#16190f] via-[#111216] to-[#0b0c0f] transition-all hover:border-[#bffe00]/60 lg:grid-cols-12"
          >
            <div className="relative h-64 overflow-hidden lg:col-span-6 lg:h-auto">
              <img
                src={featuredArticle.image}
                alt={featuredArticle.title}
                className="h-full w-full object-cover grayscale transition-all duration-500 group-hover:scale-105 group-hover:grayscale-0"
              />
              <span className="absolute left-5 top-5 rounded-full bg-[#bffe00] px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#070709]">
                Sorotan Utama
              </span>
            </div>

            <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-6">
              <div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-400">
                  <span className="rounded-full border border-[#bffe00]/30 bg-[#bffe00]/10 px-3 py-0.5 font-semibold text-[#bffe00]">
                    {featuredArticle.categoryLabel}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {featuredArticle.publishedAt}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {featuredArticle.readTime}
                  </span>
                </div>

                <h2 className="mt-4 font-fitnaya text-2xl font-extrabold leading-tight text-[#eef6d2] sm:text-3xl">
                  {featuredArticle.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-neutral-400">
                  {featuredArticle.excerpt}
                </p>
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-5">
                <span className="inline-flex items-center gap-2 text-xs font-medium text-neutral-300">
                  <User className="h-4 w-4 text-[#bffe00]" />
                  {featuredArticle.author}
                </span>
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#bffe00] transition-transform group-hover:translate-x-1">
                  Baca Artikel
                  <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </div>
          </article>
        </section>
      )}

      {/* NEWS GRID */}
      <section className="mx-auto max-w-[1260px] px-4 pb-20 sm:px-6 lg:px-8">
        {filteredArticles.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-[#111216] p-12 text-center">
            <Newspaper className="mx-auto h-10 w-10 text-neutral-500" />
            <h3 className="mt-4 text-lg font-bold text-white">Belum ada artikel di kategori ini</h3>
            <button
              type="button"
              onClick={() => setCategory('all')}
              className="mt-5 rounded-full bg-[#bffe00] px-6 py-2 text-xs font-bold text-[#070709]"
            >
              Lihat Semua Berita
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredArticles.map((article) => (
              <article
                key={article.id}
                onClick={() => setSelectedArticle(article)}
                className="group flex cursor-pointer flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-[#111216] transition-all duration-300 hover:border-[#bffe00]/45"
              >
                <div>
                  <div className="relative h-52 overflow-hidden">
                    <img
                      src={article.image}
                      alt={article.title}
                      className="h-full w-full object-cover grayscale transition-all duration-500 group-hover:scale-105 group-hover:grayscale-0"
                    />
                    <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-[#070709]/80 px-3 py-1 text-[11px] font-semibold text-[#bffe00] backdrop-blur-md">
                      {article.categoryLabel}
                    </span>
                  </div>

                  <div className="p-6">
                    <div className="flex items-center gap-3 text-[11px] text-neutral-400">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {article.publishedAt}
                      </span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {article.readTime}
                      </span>
                    </div>

                    <h3 className="mt-3 font-sans text-lg font-bold leading-snug text-[#eef6d2] transition-colors group-hover:text-[#bffe00]">
                      {article.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-neutral-400 sm:text-sm">
                      {article.excerpt}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-white/5 px-6 py-4 text-xs">
                  <span className="text-neutral-400">{article.author}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#bffe00]">
                    Selengkapnya
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* BOTTOM CTA BANNER */}
      <section className="mx-auto max-w-[1200px] px-4 pb-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[32px] bg-[#b4ef00] px-6 py-14 text-center text-[#070709] shadow-[0_24px_60px_rgba(180,239,0,0.16)] sm:px-12 sm:py-16">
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

          <div className="relative z-10 mx-auto max-w-2xl">
            <h2 className="font-fitnaya text-2xl font-extrabold tracking-tight sm:text-4xl">
              {cms.cta_title}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-xs font-medium text-[#070709]/80 sm:text-sm">
              {cms.cta_subtitle}
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                to="/paket"
                className="inline-flex h-11 w-full items-center justify-center rounded-full bg-[#070709] px-7 text-sm font-bold text-white transition hover:bg-[#191b16] sm:w-auto"
              >
                Lihat Paket SaaS
              </Link>
              <Link
                to="/fitur"
                className="inline-flex h-11 w-full items-center justify-center rounded-full border border-[#070709]/30 bg-white/40 px-7 text-sm font-bold text-[#070709] transition hover:bg-white/70 sm:w-auto"
              >
                Jelajahi Fitur
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ARTICLE MODAL */}
      {selectedArticle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setSelectedArticle(null)}
        >
          <div
            className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/15 bg-[#111216] p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedArticle(null)}
              aria-label="Tutup artikel"
              className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#070709]/80 text-neutral-300 transition hover:border-[#bffe00] hover:text-[#bffe00]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="overflow-hidden rounded-2xl">
              <img
                src={selectedArticle.image}
                alt={selectedArticle.title}
                className="h-56 w-full object-cover sm:h-64"
              />
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-neutral-400">
              <span className="rounded-full border border-[#bffe00]/30 bg-[#bffe00]/10 px-3 py-0.5 font-semibold text-[#bffe00]">
                {selectedArticle.categoryLabel}
              </span>
              <span>{selectedArticle.publishedAt}</span>
              <span>•</span>
              <span>{selectedArticle.readTime}</span>
              <span>•</span>
              <span>{selectedArticle.author}</span>
            </div>

            <h2 className="mt-4 font-fitnaya text-2xl font-extrabold leading-tight text-[#eef6d2] sm:text-3xl">
              {selectedArticle.title}
            </h2>

            <div className="mt-5 space-y-4 text-sm leading-relaxed text-neutral-300">
              {selectedArticle.content.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
