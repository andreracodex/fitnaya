import { useEffect, useMemo } from 'react';
import { ArrowLeft, ArrowRight, Calendar, Clock, Sparkles, User } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import course1Img from '@/assets/courses/course-1.jpg';
import course2Img from '@/assets/courses/course-2.jpg';
import course3Img from '@/assets/courses/course-3.jpg';
import course4Img from '@/assets/courses/course-4.png';
import course5Img from '@/assets/courses/course-5.png';
import course6Img from '@/assets/courses/course-6.png';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { DEFAULT_NEWS_PAGE_CMS, type NewsArticleCms, useCmsSection } from '@/lib/cms';

type ResolvedArticle = NewsArticleCms & { image: string };

const CATEGORY_FALLBACK_IMAGES = [
  course4Img,
  course5Img,
  course6Img,
  course1Img,
  course2Img,
  course3Img,
];

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function NewsDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const cms = useCmsSection('news_page', DEFAULT_NEWS_PAGE_CMS);

  const articles: ResolvedArticle[] = useMemo(() => {
    const source = cms.articles?.length ? cms.articles : DEFAULT_NEWS_PAGE_CMS.articles;
    return source.map((a, idx) => ({
      ...a,
      image: a.imageUrl || CATEGORY_FALLBACK_IMAGES[idx % CATEGORY_FALLBACK_IMAGES.length],
    }));
  }, [cms.articles]);

  const article = useMemo(
    () => articles.find((a) => a.id === slug),
    [articles, slug],
  );

  const relatedArticles = useMemo(
    () => articles.filter((a) => a.id !== slug).slice(0, 3),
    [articles, slug],
  );

  // SEO & AI Meta Tags + Canonical + JSON-LD Structured Data
  useEffect(() => {
    if (!article) return;

    const prevTitle = document.title;
    document.title = `${article.title} — Fitnaya News`;

    const canonicalUrl = `${window.location.origin}/news/${article.id}`;
    upsertMeta('name', 'description', article.excerpt);
    upsertMeta('property', 'og:type', 'article');
    upsertMeta('property', 'og:title', article.title);
    upsertMeta('property', 'og:description', article.excerpt);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', article.image);
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', article.title);
    upsertMeta('name', 'twitter:description', article.excerpt);

    let canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);

    window.scrollTo({ top: 0, behavior: 'smooth' });

    return () => {
      document.title = prevTitle;
    };
  }, [article]);

  const jsonLd = useMemo(() => {
    if (!article) return null;
    return JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
      headline: article.title,
      description: article.excerpt,
      articleSection: article.categoryLabel,
      author: {
        '@type': 'Person',
        name: article.author,
      },
      publisher: {
        '@type': 'Organization',
        name: 'Fitnaya',
      },
      datePublished: article.publishedAt,
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': typeof window !== 'undefined' ? window.location.href : `/news/${article.id}`,
      },
      articleBody: article.content.join('\n\n'),
    });
  }, [article]);

  return (
    <div className="min-h-screen bg-[#070709] text-white">
      <Navbar />

      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd }}
        />
      )}

      <main className="mx-auto max-w-[960px] px-4 pb-20 pt-28 sm:px-6 lg:px-8 lg:pt-32">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-xs text-neutral-400">
          <Link to="/" className="hover:text-[#bffe00]">
            Beranda
          </Link>
          <span>/</span>
          <Link to="/news" className="hover:text-[#bffe00]">
            News
          </Link>
          {article && (
            <>
              <span>/</span>
              <span className="truncate text-neutral-200">{article.title}</span>
            </>
          )}
        </nav>

        {!article ? (
          <div className="rounded-3xl border border-white/10 bg-[#111216] p-12 text-center">
            <h1 className="font-fitnaya text-3xl font-extrabold text-[#eef6d2]">
              Artikel Tidak Ditemukan
            </h1>
            <p className="mt-3 text-sm text-neutral-400">
              Artikel yang Anda cari mungkin telah dipindahkan atau dihapus.
            </p>
            <Link
              to="/news"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#bffe00] px-6 py-2.5 text-sm font-bold text-[#070709]"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Daftar Berita
            </Link>
          </div>
        ) : (
          <article itemScope itemType="https://schema.org/NewsArticle">
            <header>
              <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-400">
                <span
                  itemProp="articleSection"
                  className="rounded-full border border-[#bffe00]/30 bg-[#bffe00]/10 px-3 py-1 font-semibold text-[#bffe00]"
                >
                  {article.categoryLabel}
                </span>
                <time itemProp="datePublished" className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  {article.publishedAt}
                </time>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  {article.readTime}
                </span>
                <span itemProp="author" className="inline-flex items-center gap-1.5 text-neutral-200">
                  <User className="h-3.5 w-3.5 text-[#bffe00]" />
                  {article.author}
                </span>
              </div>

              <h1
                itemProp="headline"
                className="mt-5 font-fitnaya text-3xl font-extrabold leading-[1.08] tracking-tight text-[#eef6d2] sm:text-5xl"
              >
                {article.title}
              </h1>

              {/* AI-Friendly Key Takeaway / TL;DR Box */}
              <aside
                aria-label="Ringkasan Artikel"
                className="mt-6 rounded-2xl border border-[#bffe00]/25 bg-[#12160c] p-5"
              >
                <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#bffe00]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Ringkasan Utama
                </p>
                <p
                  itemProp="description"
                  className="mt-2 text-sm leading-relaxed text-neutral-200"
                >
                  {article.excerpt}
                </p>
              </aside>
            </header>

            <figure className="mt-8 overflow-hidden rounded-3xl border border-white/10">
              <img
                itemProp="image"
                src={article.image}
                alt={article.title}
                className="h-64 w-full object-cover sm:h-96"
              />
            </figure>

            <section
              itemProp="articleBody"
              className="mt-8 space-y-5 text-base leading-relaxed text-neutral-200"
            >
              {article.content.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </section>

            <div className="mt-10 border-t border-white/10 pt-6">
              <Link
                to="/news"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#bffe00] hover:underline"
              >
                <ArrowLeft className="h-4 w-4" />
                Kembali ke Semua Artikel
              </Link>
            </div>
          </article>
        )}

        {/* Related Articles */}
        {relatedArticles.length > 0 && (
          <section className="mt-16 border-t border-white/10 pt-12">
            <h2 className="font-fitnaya text-2xl font-extrabold text-[#eef6d2]">
              Artikel <span className="text-[#78844c]">Terkait</span>
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
              {relatedArticles.map((item) => (
                <Link
                  key={item.id}
                  to={`/news/${item.id}`}
                  className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#111216] p-5 transition hover:border-[#bffe00]/45"
                >
                  <div>
                    <span className="text-[11px] font-semibold text-[#bffe00]">
                      {item.categoryLabel}
                    </span>
                    <h3 className="mt-2 font-sans text-sm font-bold leading-snug text-[#eef6d2] group-hover:text-[#bffe00]">
                      {item.title}
                    </h3>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#bffe00]">
                    Baca
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
