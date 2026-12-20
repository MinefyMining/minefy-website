import { MultiAgentFlow } from "@/components/multi-agent-flow";
import { AiDivisionIntro } from "@/components/ai-division-intro";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import { Check, ArrowRight } from "lucide-react";
import { ScrollReveal } from "@/components/scroll-reveal";
import { AuroraBackground } from "@/components/aurora-background";
import { TelemetryCard } from "@/components/telemetry-card";
import { Link } from "@/i18n/navigation";
import { pageMetadata } from "@/lib/seo";
import { FaqSection } from "@/components/faq-section";
import {
  TabletIndustrialShowcase,
  type IndustrialShowcase,
} from "@/components/tablet-industrial-showcase";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "services.hub.metadata" });
  return pageMetadata({
    site: "mineracao",
    path: "/solucoes",
    title: t("title"),
    description: t("description"),
    locale,
  });
}

export default async function SolutionsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("solutions");
  const tHome = await getTranslations("home");
  const tAI = await getTranslations("corporateHome.iaChapter");
  const aiAreas = tAI.raw("areas.items") as Array<{title: string; automate: string; deliver: string}>;
  const tHub = await getTranslations("services.hub.fronts");

  const fronts = tHub.raw("items") as Array<{
    id: string;
    badge: string;
    title: string;
    text: string;
    href: string;
    ctaLabel: string;
  }>;

  // Ofertas digitais — só as frentes de IA/agentes/TI entram na Divisão 02;
  // o portfólio industrial vive na Divisão 01 (Mineração).
  const digitalFronts = fronts.filter((f) =>
    ["ia", "agentes", "ti"].includes(f.id),
  );

  const divisionEntries = t.raw("divisions.entries") as Array<{
    id: string;
    badge: string;
    title: string;
    text: string;
    href: string;
    ctaLabel: string;
  }>;

  const items = t.raw("items") as Array<{
    id: string;
    badge: string;
    title: string;
    description: string;
    features?: string[];
    tiers?: {
      key: string;
      name: string;
      example: string;
      image: string;
      description: string;
      specs: string[];
    }[];
    industrialShowcase?: IndustrialShowcase;
    safetyFeatures?: string[];
    operationalFeatures?: string[];
    image: string;
    /** When true, renders `image` on a dark "studio stage" (like the tablet
     * tiers) instead of a full-bleed cover photo — for product cutouts with
     * a transparent background rather than on-site photography. */
    studioImage?: boolean;
    metric: { value: string; label: string };
  }>;

  return (
    <div className="min-h-screen bg-background">

      {/* ── Hero ── */}
      <section className="relative flex min-h-[60vh] items-center overflow-hidden pt-24">
        <Image
          src="/images/mining/escavadeira-grande-porte.jpg"
          alt="Escavadeira de grande porte em operação ao entardecer em mina a céu aberto"
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-[#0A0A0A]/80" aria-hidden="true" />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A] via-[#0A0A0A]/80 to-[#0A0A0A]/40"
          aria-hidden="true"
        />
        <AuroraBackground grid={false} particles={false} className="opacity-50" />
        <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-10 px-6 lg:grid-cols-[1.3fr_1fr]">
          <h1 className="text-4xl font-bold leading-tight text-white md:text-5xl">
            {t("hero.title")}
          </h1>
          <div className="hidden lg:block">
            <TelemetryCard className="ml-auto max-w-sm" />
          </div>
        </div>
      </section>

      {/* ── DUAS DIVISÕES (reorganização CEO 2026-09-10) — a antiga régua
             "quatro frentes" virou duas entradas: Mineração (catálogo
             industrial completo, PRIMEIRO) e IA & TI (ofertas
             digitais, depois). A âncora `#frentes` é preservada aqui; o
             portfólio industrial mantém as MESMAS âncoras de sempre
             (#tablets, #actisky, …). ── */}
      <section id="frentes" className="scroll-mt-24 px-6 py-20">
        <div className="mx-auto max-w-6xl">
          <ScrollReveal>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              {t("divisions.kicker")}
            </p>
            <h2 className="mt-3 text-3xl font-bold text-foreground md:text-4xl">
              {t("divisions.title")}
            </h2>
            <p className="mt-3 max-w-2xl text-muted-foreground">
              {t("divisions.subtitle")}
            </p>
          </ScrollReveal>
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
            {divisionEntries.map((entry, i) => (
              <ScrollReveal key={entry.id} delay={i * 90} className="h-full">
                <a href={entry.href} className="block h-full">
                  <div className="flex h-full flex-col rounded-2xl border border-border bg-card p-8 transition-all duration-300 hover:-translate-y-1 hover:border-primary/50">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-primary">
                      {entry.badge}
                    </span>
                    <h3 className="mt-3 text-xl font-semibold leading-snug text-foreground md:text-2xl">
                      {entry.title}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                      {entry.text}
                    </p>
                    <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                      {entry.ctaLabel}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </a>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto h-px max-w-5xl bg-border" />

      {/* ── DIVISÃO 01 · MINERAÇÃO — Scroller em destaque (tecnologia
             McCosker, autorização escrita 2026-09-20: nome + descrição
             funcional + fotografia já publicada em mccoskers.com.au, com
             atribuição obrigatória), catálogo industrial na sequência ── */}
      <section id="mineracao" className="scroll-mt-24 px-6 pt-20">
        <div className="mx-auto max-w-6xl">
          <ScrollReveal>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              {t("divisions.mineracao.kicker")}
            </p>
            <h2 className="mt-3 text-3xl font-bold text-foreground md:text-4xl">
              {t("divisions.mineracao.title")}
            </h2>
            <p className="mt-3 max-w-2xl text-muted-foreground">
              {t("divisions.mineracao.lede")}
            </p>
          </ScrollReveal>

          {/* Scroller — destaque da divisão. Fotografia oficial da
              McCosker (a mesma publicada em mccoskers.com.au), com crédito
              sobre a imagem e atribuição no bloco editorial. */}
          <ScrollReveal delay={80}>
            <div
              id="scroller"
              className="mt-10 grid scroll-mt-24 grid-cols-1 overflow-hidden rounded-2xl border border-border lg:grid-cols-[1.15fr_1fr]"
            >
              {/* fotografia oficial — integral, sem texto por cima */}
              <div className="relative min-h-[300px] md:min-h-[380px]">
                <Image
                  src="/images/scroller/scroller-mccosker.jpg"
                  alt={t("divisions.scrollerFeature.imageAlt")}
                  fill
                  sizes="(max-width: 1024px) 100vw, 640px"
                  className="object-cover"
                />
                <div
                  className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/60 to-transparent"
                  aria-hidden="true"
                />
                <p className="absolute bottom-3 right-4 z-10 font-mono text-[9px] uppercase tracking-[0.2em] text-white/75">
                  {t("divisions.scrollerFeature.mediaNote")}
                </p>
              </div>

              {/* bloco editorial — atribuição obrigatória em destaque */}
              <div className="flex flex-col justify-center border-t border-border bg-card p-8 md:p-12 lg:border-l lg:border-t-0">
                <span className="inline-block w-fit rounded-full border border-[#D4A847]/40 bg-[#0A0A0A]/60 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-[#E8C877]">
                  {t("divisions.scrollerFeature.badge")}
                </span>
                <h3 className="mt-4 text-4xl font-extrabold tracking-tight text-foreground md:text-5xl">
                  {t("divisions.scrollerFeature.title")}
                </h3>
                <p className="mt-3 max-w-xl border-l-2 border-[#D4A847]/60 pl-4 text-sm font-medium leading-relaxed text-foreground/85">
                  {t("divisions.scrollerFeature.attribution")}
                </p>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
                  {t("divisions.scrollerFeature.text")}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href="/solucoes/scroller"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#D4A847] px-6 py-3 text-sm font-semibold text-[#0A0A0A] transition-colors duration-200 hover:bg-[#C49B3F]"
                  >
                    {t("divisions.scrollerFeature.cta")}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/contato?servico=scroller"
                    className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-6 py-3 text-sm font-medium text-foreground transition-colors duration-200 hover:border-primary/50"
                  >
                    {t("divisions.scrollerFeature.ctaSecondary")}
                  </Link>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ── Catálogo industrial — âncoras históricas preservadas ── */}
      <div className="px-6">
        {items.map((item, index) => {
          const isEven = index % 2 === 0;

          // ── Tablets: full-width 3-tier showcase ──
          if (item.tiers) {
            return (
              <div key={item.id}>
                {/* A vitrine fica fora do ScrollReveal: a seção passa de 10×
                    a altura da tela em celulares e o limiar de 10% nunca
                    seria atingido. */}
                <section
                  id={item.id}
                  className="py-20 scroll-mt-24 max-w-6xl mx-auto"
                >
                  <ScrollReveal>
                    <div className="text-center mb-12">
                      <span className="text-xs uppercase tracking-wider bg-secondary text-primary px-3 py-1 rounded-md inline-block mb-4">
                        {item.badge}
                      </span>
                      <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">
                        {item.title}
                      </h2>
                      <p className="text-muted-foreground leading-relaxed max-w-2xl mx-auto">
                        {item.description}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {item.tiers.map((tier) => (
                        <div
                          key={tier.key}
                          className="group flex flex-col rounded-2xl border border-border bg-card overflow-hidden transition-all duration-300 hover:border-primary/50 hover:-translate-y-1"
                        >
                          {/* Product image — studio stage */}
                          <div className="relative h-64 overflow-hidden flex items-center justify-center p-7 bg-gradient-to-b from-[#191919] to-[#0C0C0C]">
                            {/* soft top light */}
                            <div
                              className="absolute inset-0"
                              style={{
                                background:
                                  "radial-gradient(120% 80% at 50% 30%, rgba(255,255,255,0.06), transparent 60%)",
                              }}
                              aria-hidden="true"
                            />
                            {/* gold stage glow at base */}
                            <div
                              className="absolute inset-x-0 bottom-0 h-24"
                              style={{
                                background:
                                  "radial-gradient(60% 100% at 50% 100%, rgba(212,168,71,0.12), transparent 70%)",
                              }}
                              aria-hidden="true"
                            />
                            {/* gold glow on hover */}
                            <div
                              className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                              style={{
                                background:
                                  "radial-gradient(circle at 50% 45%, rgba(212,168,71,0.18), transparent 62%)",
                              }}
                              aria-hidden="true"
                            />
                            <Image
                              src={tier.image}
                              alt={tier.name}
                              width={320}
                              height={240}
                              className="relative z-10 max-h-full w-auto object-contain transition-transform duration-500 group-hover:scale-[1.06]"
                              style={{
                                filter:
                                  "drop-shadow(0 18px 30px rgba(0,0,0,0.55))",
                              }}
                            />
                          </div>

                          {/* Body */}
                          <div className="flex flex-1 flex-col p-6">
                            <p className="text-base font-bold text-primary">
                              {tier.name}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1 mb-3">
                              {tier.example}
                            </p>
                            <p className="text-sm text-muted-foreground leading-relaxed mb-5">
                              {tier.description}
                            </p>
                            <div className="mt-auto flex flex-col gap-2.5 border-t border-[#1F1F1F] pt-4">
                              {tier.specs.map((spec) => (
                                <div
                                  key={spec}
                                  className="flex items-start gap-2.5"
                                >
                                  <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                                  <span className="text-xs text-muted-foreground">
                                    {spec}
                                  </span>
                                </div>
                              ))}
                            </div>
                            {tier.key === "industrial" &&
                              item.industrialShowcase && (
                                <a
                                  href="#tablet-industrial"
                                  className="mt-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary hover:underline"
                                >
                                  {item.industrialShowcase.badge}
                                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                                </a>
                              )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollReveal>
                  {item.industrialShowcase && (
                    <TabletIndustrialShowcase
                      data={item.industrialShowcase}
                      locale={locale}
                    />
                  )}
                </section>

                {index < items.length - 1 && (
                  <div className="h-px bg-border max-w-5xl mx-auto" />
                )}
              </div>
            );
          }

          return (
            <div key={item.id}>
              <ScrollReveal>
                <section
                  id={item.id}
                  className="py-20 scroll-mt-24 max-w-6xl mx-auto"
                >
                  <div
                    className={`flex flex-col gap-12 items-center ${
                      isEven ? "md:flex-row" : "md:flex-row-reverse"
                    }`}
                  >
                    {/* Image — studio-stage cutout (transparent PNG) or full-bleed photo */}
                    <div className="relative aspect-video w-full md:w-1/2 shrink-0 rounded-xl overflow-hidden">
                      {item.studioImage ? (
                        <div className="relative h-full w-full overflow-hidden bg-gradient-to-b from-[#191919] to-[#0C0C0C] p-3">
                          <div
                            className="absolute inset-0"
                            style={{
                              background:
                                "radial-gradient(120% 80% at 50% 30%, rgba(255,255,255,0.06), transparent 60%)",
                            }}
                            aria-hidden="true"
                          />
                          <div
                            className="absolute inset-x-0 bottom-0 h-28"
                            style={{
                              background:
                                "radial-gradient(60% 100% at 50% 100%, rgba(212,168,71,0.16), transparent 70%)",
                            }}
                            aria-hidden="true"
                          />
                          <Image
                            src={item.image}
                            alt={item.title}
                            fill
                            unoptimized={item.image.endsWith(".svg")}
                            className="relative z-10 object-contain"
                            style={{ filter: "drop-shadow(0 18px 30px rgba(0,0,0,0.55))" }}
                            sizes="(max-width: 768px) 100vw, 50vw"
                          />
                        </div>
                      ) : (
                        <Image
                          src={item.image}
                          alt={item.title}
                          fill
                          unoptimized={item.image.endsWith(".svg")}
                          className="object-cover"
                          sizes="(max-width: 768px) 100vw, 50vw"
                        />
                      )}
                      <div className="absolute bottom-4 left-4 bg-[#0A0A0A]/80 px-4 py-2 rounded-lg">
                        <p className="font-bold text-[#D4A847] text-xl leading-none">
                          {item.metric.value}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {item.metric.label}
                        </p>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="w-full md:w-1/2">
                      <span className="text-xs uppercase tracking-wider bg-secondary text-primary px-3 py-1 rounded-md inline-block mb-4">
                        {item.badge}
                      </span>
                      <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">
                        {item.title}
                      </h2>
                      <p className="text-muted-foreground mb-6 leading-relaxed">
                        {item.description}
                      </p>

                      {/* Generic features */}
                      {item.features && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {item.features.map((feature) => (
                            <div key={feature} className="flex items-start gap-3">
                              <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                              <span className="text-sm text-muted-foreground">{feature}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Safety features */}
                      {item.safetyFeatures && (
                        <div className="mb-5">
                          <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-3">
                            {t("safetyLabel")}
                          </p>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {item.safetyFeatures.map((feature) => (
                              <div key={feature} className="flex items-start gap-3">
                                <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                                <span className="text-sm text-muted-foreground">{feature}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Operational features */}
                      {item.operationalFeatures && (
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-3">
                            {t("operationalLabel")}
                          </p>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {item.operationalFeatures.map((feature) => (
                              <div key={feature} className="flex items-start gap-3">
                                <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                                <span className="text-sm text-muted-foreground">{feature}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </section>
              </ScrollReveal>

              {/* Divider */}
              {index < items.length - 1 && (
                <div className="h-px bg-border max-w-5xl mx-auto" />
              )}
            </div>
          );
        })}
      </div>

      {/* ── FAQ industrial — preservada na jornada de mineração (CODEX-UX):
          a home virou corporativa e a FAQ de gestor de mina vive AQUI. ── */}
      <FaqSection
        title={tHome("faq.title")}
        subtitle={tHome("faq.subtitle")}
        items={tHome.raw("faq.items") as Array<{ q: string; a: string }>}
      />


      {/* ── DIVISÃO 02 · IA & TI — ofertas digitais depois do catálogo
             industrial (ordem definida pelo CEO 2026-09-10) ── */}
      <section id="ia-ti" className="scroll-mt-20 bg-card pb-20">
        <AiDivisionIntro />
        <div className="mx-auto max-w-7xl px-6">
          <div className="my-12 border-y border-primary/20 py-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">{tAI("operation.kicker")}</p>
            <h3 className="mt-3 max-w-3xl text-2xl font-bold text-foreground md:text-3xl">{tAI("operation.title")}</h3>
            <p className="mt-4 max-w-3xl leading-relaxed text-muted-foreground">{tAI("operation.text")}</p>
          </div>
          <MultiAgentFlow />
          <h3 className="text-2xl font-bold text-foreground">{tAI("areas.title")}</h3>
          <div className="mt-7 grid gap-x-8 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
            {aiAreas.map((area, index) => (
              <article key={area.title} className="border-t border-border pt-5">
                <p className="text-xs font-mono text-primary">{String(index + 1).padStart(2, "0")}</p>
                <h4 className="mt-2 text-lg font-semibold text-foreground">{area.title}</h4>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{area.automate}</p>
                <p className="mt-4 text-sm leading-relaxed text-foreground/85"><span className="font-semibold">O que você recebe: </span>{area.deliver}</p>
              </article>
            ))}
          </div>
          <p className="mt-6 text-xs leading-relaxed text-muted-foreground">{tAI("areas.note")}</p>
          <h3 className="mt-14 text-2xl font-bold text-foreground">Três formas de transformar sua operação</h3>
          <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-3">
            {digitalFronts.map((front, i) => (
              <ScrollReveal key={front.id} delay={i * 70} className="h-full">
                <Link href={front.href} className="block h-full">
                  <div className="flex h-full flex-col rounded-2xl border border-border bg-background p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/50">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-primary">
                      {front.badge}
                    </span>
                    <h3 className="mt-3 text-lg font-semibold leading-snug text-foreground">
                      {front.title}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                      {front.text}
                    </p>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                      {front.ctaLabel}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>


      <section className="py-20 px-6 text-center">
        <ScrollReveal>
          <div className="glass-card relative overflow-hidden rounded-2xl max-w-3xl mx-auto p-12">
            <AuroraBackground grid={false} particles={false} className="opacity-50" />
            <div className="relative z-10">
              <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
                {t("cta.title")}
              </h2>
              <p className="text-muted-foreground mb-8 leading-relaxed">
                {t("cta.text")}
              </p>
              <Link
                href="/contato"
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-8 py-3 rounded-lg font-semibold text-sm hover:bg-primary/90 transition-colors duration-200"
              >
                {t("cta.button")}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
