import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { LegalMarkdown, parseMarkdown } from "@/components/legal-markdown";
import { AT10A_PAGES, PUBLISHED_AT, type At10aSlug } from "@/lib/at10a-pages";
import { loadAt10aMarkdown } from "@/lib/at10a-content";
import { ogSlug } from "@/lib/seo";
import { SITE_ORIGIN, canonicalFor } from "@/lib/site";

/**
 * Metadata da página do AT-10A PRO. Conteúdo só em português: canonical
 * sempre na URL PT e SEM bloco hreflang (não existem versões traduzidas —
 * declarar en/es/zh-CN seria falso).
 */
export function at10aMetadata(slug: At10aSlug): Metadata {
  const page = AT10A_PAGES[slug];
  const url = canonicalFor("mineracao", page.path);
  const image = `${SITE_ORIGIN.mineracao}/api/og/${ogSlug("mineracao", page.path)}`;
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: url },
    openGraph: {
      title: page.title,
      description: page.description,
      url,
      siteName: "Minefy Mining System",
      type: "article",
      locale: "pt_BR",
      images: [{ url: image, width: 1200, height: 630, alt: page.title }],
    },
    twitter: { card: "summary_large_image", title: page.title, description: page.description, images: [image] },
    robots: { index: true, follow: true },
  };
}

/** Casca visual: cabeçalho e o texto da página mínima. */
export function At10aDocPage({ slug }: { slug: At10aSlug }) {
  const markdown = loadAt10aMarkdown(slug);
  const h1 = parseMarkdown(markdown).find((b) => b.type === "h1");
  const title = h1 && "text" in h1 ? h1.text : AT10A_PAGES[slug].title;

  return (
    <main data-hero-surface="theme" lang="pt-BR" className="px-6 pb-24 pt-28 sm:pt-32">
      <article className="mx-auto max-w-3xl">
        <header className="mb-10 border-b border-border pb-8">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-primary">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Minefy AT-10A PRO
          </p>
          <h1 className="text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {title}
          </h1>
          {PUBLISHED_AT && (
            <p className="mt-3 text-sm text-muted-foreground">Publicada em {PUBLISHED_AT}</p>
          )}
        </header>

        <LegalMarkdown markdown={markdown} />
      </article>
    </main>
  );
}
