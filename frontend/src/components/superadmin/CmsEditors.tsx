import { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, RotateCcw, Trash2 } from 'lucide-react';
import { apiFetch } from '@/api/client';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import {
  type CmsSectionKey,
  DEFAULT_FEATURES_PAGE_CMS,
  DEFAULT_FOOTER_CMS,
  DEFAULT_LANDING_SECTIONS_CMS,
  DEFAULT_NEWS_PAGE_CMS,
  DEFAULT_PACKAGES_PAGE_CMS,
  type FeaturesPageCms,
  type FooterCms,
  type LandingSectionsCms,
  type NewsArticleCms,
  type NewsPageCms,
  type PackagesPageCms,
  useCmsSection,
} from '@/lib/cms';

function Field({
  label,
  value,
  onChange,
  textarea = false,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  textarea?: boolean;
}) {
  return (
    <label className="block space-y-1 text-xs">
      <span className="text-muted">{label}</span>
      {textarea ? (
        <textarea
          rows={2}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm text-white outline-none focus:border-primary-500"
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm text-white outline-none focus:border-primary-500"
        />
      )}
    </label>
  );
}

function useCmsEditor<T extends object>(section: CmsSectionKey, fallback: T) {
  const qc = useQueryClient();
  const current = useCmsSection(section, fallback);
  const [form, setForm] = useState<T>(current);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    setForm(current);
  }, [current]);

  const mutation = useMutation({
    mutationFn: (payload: T) =>
      apiFetch(`/api/superadmin/cms/${section}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['public-cms', section] });
      setSavedMsg('Perubahan berhasil disimpan!');
      setTimeout(() => setSavedMsg(null), 3500);
    },
  });

  return { form, setForm, mutation, savedMsg };
}

function EditorActions({
  isPending,
  isError,
  savedMsg,
  onReset,
}: {
  isPending: boolean;
  isError: boolean;
  savedMsg: string | null;
  onReset: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 pt-2">
      <Button type="submit" size="sm" disabled={isPending}>
        {isPending ? 'Menyimpan...' : 'Simpan Perubahan'}
      </Button>
      <Button type="button" size="sm" variant="outline" onClick={onReset}>
        <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
        Reset Default
      </Button>
      {savedMsg && <span className="text-xs text-primary-500">{savedMsg}</span>}
      {isError && <span className="text-xs text-red-400">Gagal menyimpan perubahan.</span>}
    </div>
  );
}

export function LandingSectionsCmsEditor() {
  const { form, setForm, mutation, savedMsg } = useCmsEditor<LandingSectionsCms>(
    'landing_sections',
    DEFAULT_LANDING_SECTIONS_CMS,
  );

  return (
    <Card className="space-y-4">
      <div>
        <h2 className="font-condensed text-2xl font-bold uppercase">CMS Section Beranda</h2>
        <p className="text-xs text-muted">
          Edit judul &amp; subjudul seluruh section di halaman depan (`/`), testimoni, dan CTA bawah.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          mutation.mutate(form);
        }}
        className="space-y-5"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2 rounded-2xl border border-line bg-panel p-4">
            <p className="text-xs font-bold uppercase text-primary-500">Section 2: Inspired</p>
            <Field label="Baris 1" value={form.inspired_line1} onChange={(v) => setForm({ ...form, inspired_line1: v })} />
            <Field label="Baris 2 (Aksen)" value={form.inspired_line2} onChange={(v) => setForm({ ...form, inspired_line2: v })} />
            <Field label="Subjudul" textarea value={form.inspired_subtitle} onChange={(v) => setForm({ ...form, inspired_subtitle: v })} />
          </div>

          <div className="space-y-2 rounded-2xl border border-line bg-panel p-4">
            <p className="text-xs font-bold uppercase text-primary-500">Section 3: Discover</p>
            <Field label="Baris 1" value={form.discover_line1} onChange={(v) => setForm({ ...form, discover_line1: v })} />
            <Field label="Baris 2 (Aksen)" value={form.discover_line2} onChange={(v) => setForm({ ...form, discover_line2: v })} />
            <Field label="Subjudul" textarea value={form.discover_subtitle} onChange={(v) => setForm({ ...form, discover_subtitle: v })} />
          </div>

          <div className="space-y-2 rounded-2xl border border-line bg-panel p-4">
            <p className="text-xs font-bold uppercase text-primary-500">Section 4: Train Smarter</p>
            <Field label="Baris 1" value={form.train_line1} onChange={(v) => setForm({ ...form, train_line1: v })} />
            <Field label="Baris 2 (Aksen)" value={form.train_line2} onChange={(v) => setForm({ ...form, train_line2: v })} />
            <Field label="Subjudul" textarea value={form.train_subtitle} onChange={(v) => setForm({ ...form, train_subtitle: v })} />
          </div>

          <div className="space-y-2 rounded-2xl border border-line bg-panel p-4">
            <p className="text-xs font-bold uppercase text-primary-500">Section 5: Experience</p>
            <Field label="Baris 1" value={form.experience_line1} onChange={(v) => setForm({ ...form, experience_line1: v })} />
            <Field label="Baris 2 (Aksen)" value={form.experience_line2} onChange={(v) => setForm({ ...form, experience_line2: v })} />
            <Field label="Subjudul" textarea value={form.experience_subtitle} onChange={(v) => setForm({ ...form, experience_subtitle: v })} />
          </div>

          <div className="space-y-2 rounded-2xl border border-line bg-panel p-4">
            <p className="text-xs font-bold uppercase text-primary-500">Section 6: Trainers</p>
            <Field label="Baris 1" value={form.trainers_line1} onChange={(v) => setForm({ ...form, trainers_line1: v })} />
            <Field label="Baris 2 (Aksen)" value={form.trainers_line2} onChange={(v) => setForm({ ...form, trainers_line2: v })} />
            <Field label="Subjudul" textarea value={form.trainers_subtitle} onChange={(v) => setForm({ ...form, trainers_subtitle: v })} />
          </div>

          <div className="space-y-2 rounded-2xl border border-line bg-panel p-4">
            <p className="text-xs font-bold uppercase text-primary-500">Section 7 &amp; 8: Stories &amp; CTA</p>
            <Field label="Judul Stories (Baris 1)" value={form.stories_line1} onChange={(v) => setForm({ ...form, stories_line1: v })} />
            <div className="grid grid-cols-2 gap-2">
              <Field label="Baris 2 Awal" value={form.stories_line2_prefix} onChange={(v) => setForm({ ...form, stories_line2_prefix: v })} />
              <Field label="Baris 2 Aksen" value={form.stories_line2_accent} onChange={(v) => setForm({ ...form, stories_line2_accent: v })} />
            </div>
            <Field label="Judul Banner CTA" value={form.cta_title} onChange={(v) => setForm({ ...form, cta_title: v })} />
            <Field label="Subjudul Banner CTA" textarea value={form.cta_subtitle} onChange={(v) => setForm({ ...form, cta_subtitle: v })} />
            <Field label="Teks Tombol CTA" value={form.cta_button} onChange={(v) => setForm({ ...form, cta_button: v })} />
          </div>
        </div>

        <EditorActions
          isPending={mutation.isPending}
          isError={mutation.isError}
          savedMsg={savedMsg}
          onReset={() => setForm(DEFAULT_LANDING_SECTIONS_CMS)}
        />
      </form>
    </Card>
  );
}

export function PackagesCmsEditor() {
  const { form, setForm, mutation, savedMsg } = useCmsEditor<PackagesPageCms>(
    'packages_page',
    DEFAULT_PACKAGES_PAGE_CMS,
  );

  return (
    <Card className="space-y-4">
      <div>
        <h2 className="font-condensed text-2xl font-bold uppercase">CMS Halaman Paket (/paket)</h2>
        <p className="text-xs text-muted">
          Edit teks hero, fondasi SaaS, daftar FAQ, dan banner CTA di halaman `/paket`.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          mutation.mutate(form);
        }}
        className="space-y-4"
      >
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Hero Baris 1 (Awal)" value={form.hero_line1_before} onChange={(v) => setForm({ ...form, hero_line1_before: v })} />
          <Field label="Hero Baris 1 (Aksen)" value={form.hero_line1_accent} onChange={(v) => setForm({ ...form, hero_line1_accent: v })} />
          <Field label="Hero Baris 1 (Akhir)" value={form.hero_line1_after} onChange={(v) => setForm({ ...form, hero_line1_after: v })} />
          <Field label="Hero Baris 2 (Awal)" value={form.hero_line2_before} onChange={(v) => setForm({ ...form, hero_line2_before: v })} />
          <Field label="Hero Baris 2 (Aksen)" value={form.hero_line2_accent} onChange={(v) => setForm({ ...form, hero_line2_accent: v })} />
          <Field label="Hero Baris 2 (Akhir)" value={form.hero_line2_after} onChange={(v) => setForm({ ...form, hero_line2_after: v })} />
        </div>
        <Field label="Subjudul Hero" textarea value={form.hero_subtitle} onChange={(v) => setForm({ ...form, hero_subtitle: v })} />

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2 rounded-2xl border border-line bg-panel p-4">
            <p className="text-xs font-bold uppercase text-primary-500">Section Fondasi SaaS</p>
            <Field label="Baris 1" value={form.foundations_line1} onChange={(v) => setForm({ ...form, foundations_line1: v })} />
            <Field label="Baris 2 (Aksen)" value={form.foundations_line2} onChange={(v) => setForm({ ...form, foundations_line2: v })} />
            <Field label="Subjudul" textarea value={form.foundations_subtitle} onChange={(v) => setForm({ ...form, foundations_subtitle: v })} />
          </div>

          <div className="space-y-2 rounded-2xl border border-line bg-panel p-4">
            <p className="text-xs font-bold uppercase text-primary-500">Section FAQ &amp; CTA Bawah</p>
            <Field label="FAQ Baris 1" value={form.faq_line1} onChange={(v) => setForm({ ...form, faq_line1: v })} />
            <Field label="FAQ Baris 2 (Aksen)" value={form.faq_line2} onChange={(v) => setForm({ ...form, faq_line2: v })} />
            <Field label="Judul CTA Bawah" value={form.cta_title} onChange={(v) => setForm({ ...form, cta_title: v })} />
            <Field label="Subjudul CTA Bawah" textarea value={form.cta_subtitle} onChange={(v) => setForm({ ...form, cta_subtitle: v })} />
          </div>
        </div>

        <EditorActions
          isPending={mutation.isPending}
          isError={mutation.isError}
          savedMsg={savedMsg}
          onReset={() => setForm(DEFAULT_PACKAGES_PAGE_CMS)}
        />
      </form>
    </Card>
  );
}

export function FeaturesCmsEditor() {
  const { form, setForm, mutation, savedMsg } = useCmsEditor<FeaturesPageCms>(
    'features_page',
    DEFAULT_FEATURES_PAGE_CMS,
  );

  return (
    <Card className="space-y-4">
      <div>
        <h2 className="font-condensed text-2xl font-bold uppercase">CMS Halaman Fitur (/fitur)</h2>
        <p className="text-xs text-muted">
          Edit teks hero, judul alur terintegrasi, dan banner CTA di halaman `/fitur`.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          mutation.mutate(form);
        }}
        className="space-y-4"
      >
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Hero Baris 1 (Awal)" value={form.hero_line1_before} onChange={(v) => setForm({ ...form, hero_line1_before: v })} />
          <Field label="Hero Baris 1 (Aksen)" value={form.hero_line1_accent} onChange={(v) => setForm({ ...form, hero_line1_accent: v })} />
          <Field label="Hero Baris 1 (Akhir)" value={form.hero_line1_after} onChange={(v) => setForm({ ...form, hero_line1_after: v })} />
          <Field label="Hero Baris 2 (Awal)" value={form.hero_line2_before} onChange={(v) => setForm({ ...form, hero_line2_before: v })} />
          <Field label="Hero Baris 2 (Aksen)" value={form.hero_line2_accent} onChange={(v) => setForm({ ...form, hero_line2_accent: v })} />
          <Field label="Hero Baris 2 (Akhir)" value={form.hero_line2_after} onChange={(v) => setForm({ ...form, hero_line2_after: v })} />
        </div>
        <Field label="Subjudul Hero" textarea value={form.hero_subtitle} onChange={(v) => setForm({ ...form, hero_subtitle: v })} />

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2 rounded-2xl border border-line bg-panel p-4">
            <p className="text-xs font-bold uppercase text-primary-500">Section Alur Terintegrasi</p>
            <Field label="Baris 1" value={form.workflow_line1} onChange={(v) => setForm({ ...form, workflow_line1: v })} />
            <Field label="Baris 2 (Aksen)" value={form.workflow_line2} onChange={(v) => setForm({ ...form, workflow_line2: v })} />
            <Field label="Subjudul" textarea value={form.workflow_subtitle} onChange={(v) => setForm({ ...form, workflow_subtitle: v })} />
          </div>

          <div className="space-y-2 rounded-2xl border border-line bg-panel p-4">
            <p className="text-xs font-bold uppercase text-primary-500">Banner CTA Bawah</p>
            <Field label="Judul CTA" value={form.cta_title} onChange={(v) => setForm({ ...form, cta_title: v })} />
            <Field label="Subjudul CTA" textarea value={form.cta_subtitle} onChange={(v) => setForm({ ...form, cta_subtitle: v })} />
          </div>
        </div>

        <EditorActions
          isPending={mutation.isPending}
          isError={mutation.isError}
          savedMsg={savedMsg}
          onReset={() => setForm(DEFAULT_FEATURES_PAGE_CMS)}
        />
      </form>
    </Card>
  );
}

export function NewsCmsEditor() {
  const { form, setForm, mutation, savedMsg } = useCmsEditor<NewsPageCms>(
    'news_page',
    DEFAULT_NEWS_PAGE_CMS,
  );

  const addArticle = () => {
    const newItem: NewsArticleCms = {
      id: `news-${Date.now()}`,
      category: 'product',
      categoryLabel: 'Update Produk',
      title: 'Judul Berita Baru',
      excerpt: 'Ringkasan singkat berita terbaru.',
      content: ['Isi paragraf pertama artikel.'],
      author: 'Tim Fitnaya',
      publishedAt: 'Hari ini',
      readTime: '3 menit baca',
      featured: false,
    };
    setForm({ ...form, articles: [newItem, ...form.articles] });
  };

  const updateArticle = (idx: number, patch: Partial<NewsArticleCms>) => {
    setForm({
      ...form,
      articles: form.articles.map((a, i) => (i === idx ? { ...a, ...patch } : a)),
    });
  };

  const removeArticle = (idx: number) => {
    setForm({
      ...form,
      articles: form.articles.filter((_, i) => i !== idx),
    });
  };

  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-condensed text-2xl font-bold uppercase">CMS Halaman News (/news)</h2>
          <p className="text-xs text-muted">
            Tambah, edit, atau hapus artikel berita dan informasi hero di halaman `/news`.
          </p>
        </div>
        <Button type="button" size="sm" onClick={addArticle}>
          <Plus className="mr-1.5 h-4 w-4" />
          Tambah Artikel
        </Button>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          mutation.mutate(form);
        }}
        className="space-y-4"
      >
        <div className="grid gap-3 sm:grid-cols-4">
          <Field label="Hero Baris 1 (Awal)" value={form.hero_line1_before} onChange={(v) => setForm({ ...form, hero_line1_before: v })} />
          <Field label="Hero Baris 1 (Aksen)" value={form.hero_line1_accent} onChange={(v) => setForm({ ...form, hero_line1_accent: v })} />
          <Field label="Hero Baris 2 (Awal)" value={form.hero_line2_before} onChange={(v) => setForm({ ...form, hero_line2_before: v })} />
          <Field label="Hero Baris 2 (Aksen)" value={form.hero_line2_accent} onChange={(v) => setForm({ ...form, hero_line2_accent: v })} />
        </div>
        <Field label="Subjudul Hero" textarea value={form.hero_subtitle} onChange={(v) => setForm({ ...form, hero_subtitle: v })} />

        <div className="space-y-3">
          <p className="text-xs font-bold uppercase text-primary-500">
            Daftar Artikel ({form.articles.length})
          </p>
          {form.articles.map((article, idx) => (
            <div key={article.id} className="space-y-3 rounded-2xl border border-line bg-panel p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-white">#{idx + 1} • {article.title}</span>
                <button
                  type="button"
                  onClick={() => removeArticle(idx)}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-red-400 hover:bg-red-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Hapus
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <Field label="Judul Artikel" value={article.title} onChange={(v) => updateArticle(idx, { title: v })} />
                <Field label="Label Kategori" value={article.categoryLabel} onChange={(v) => updateArticle(idx, { categoryLabel: v })} />
                <Field label="Penulis" value={article.author} onChange={(v) => updateArticle(idx, { author: v })} />
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <Field label="Tanggal Terbit" value={article.publishedAt} onChange={(v) => updateArticle(idx, { publishedAt: v })} />
                <Field label="Estimasi Baca" value={article.readTime} onChange={(v) => updateArticle(idx, { readTime: v })} />
                <Field label="URL Gambar (Opsional)" value={article.imageUrl ?? ''} onChange={(v) => updateArticle(idx, { imageUrl: v.trim() || undefined })} />
              </div>
              <Field label="Ringkasan" textarea value={article.excerpt} onChange={(v) => updateArticle(idx, { excerpt: v })} />
              <Field
                label="Isi Artikel (Pisahkan paragraf dengan baris baru)"
                textarea
                value={article.content.join('\n')}
                onChange={(v) =>
                  updateArticle(idx, {
                    content: v.split('\n').filter((line) => line.trim().length > 0),
                  })
                }
              />
            </div>
          ))}
        </div>

        <EditorActions
          isPending={mutation.isPending}
          isError={mutation.isError}
          savedMsg={savedMsg}
          onReset={() => setForm(DEFAULT_NEWS_PAGE_CMS)}
        />
      </form>
    </Card>
  );
}

export function FooterCmsEditor() {
  const { form, setForm, mutation, savedMsg } = useCmsEditor<FooterCms>(
    'footer',
    DEFAULT_FOOTER_CMS,
  );

  return (
    <Card className="space-y-4">
      <div>
        <h2 className="font-condensed text-2xl font-bold uppercase">CMS Footer Global</h2>
        <p className="text-xs text-muted">
          Edit tagline brand, deskripsi singkat, kontak, dan info aplikasi di footer semua halaman.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          mutation.mutate(form);
        }}
        className="space-y-4"
      >
        <Field label="Tagline Brand" value={form.tagline} onChange={(v) => setForm({ ...form, tagline: v })} />
        <Field label="Deskripsi Brand" textarea value={form.description} onChange={(v) => setForm({ ...form, description: v })} />
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Email Kontak" value={form.email} onChange={(v) => setForm({ ...form, email: v })} />
          <Field label="Nomor Telepon" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
          <Field label="Alamat" value={form.address} onChange={(v) => setForm({ ...form, address: v })} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Judul Box Aplikasi" value={form.app_title} onChange={(v) => setForm({ ...form, app_title: v })} />
          <Field label="Subjudul Box Aplikasi" value={form.app_subtitle} onChange={(v) => setForm({ ...form, app_subtitle: v })} />
        </div>

        <EditorActions
          isPending={mutation.isPending}
          isError={mutation.isError}
          savedMsg={savedMsg}
          onReset={() => setForm(DEFAULT_FOOTER_CMS)}
        />
      </form>
    </Card>
  );
}
