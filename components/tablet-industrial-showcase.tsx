"use client";
// Vitrine do tablet industrial no catálogo /solucoes#tablets (MIN-783).
// Frente e traseira lado a lado, conectores interativos, painel traseiro
// ampliado, vista 3D sob demanda (iframe criado só ao abrir) e recursos
// ADAS/DMS/NFC/CAN com as condições da ficha.
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Box, Maximize2, X } from "lucide-react";
import { Link } from "@/i18n/navigation";

type Port = { key: string; label: string; title: string; spec: string; text: string };
type Feature = { key: string; name: string; title: string; text: string; caption: string };
export type IndustrialShowcase = {
  badge: string;
  kicker: string;
  titleLead: string;
  titleAccent: string;
  lede: string;
  front: string;
  back: string;
  frontAlt: string;
  backAlt: string;
  frontData: { value: string; unit: string; label: string }[];
  portsAria: string;
  portsHint: string;
  ports: Port[];
  zoomOpen: string;
  zoomTitle: string;
  close: string;
  explore3d: string;
  viewerTitle: string;
  viewerFrame: string;
  viewerLoading: string;
  contact: string;
  featuresKicker: string;
  featuresTitle: string;
  featuresLede: string;
  features: Feature[];
  specsTitle: string;
  specs: [string, string][];
  note: string;
};

const MEDIA = "/images/products/tablet-industrial";
// Pontos medidos sobre conexoes.webp (1640 × 1118): posição do conector e da etiqueta.
const PORT_POINTS: Record<string, { x: number; y: number; end: number }> = {
  power: { x: 17.6, y: 81.2, end: 12 },
  a: { x: 36.7, y: 81.2, end: 36.7 },
  b: { x: 58.9, y: 81.2, end: 59.4 },
  ant: { x: 74.5, y: 87.2, end: 84 },
};
const FEATURE_MEDIA: Record<string, { src: string; w: number; h: number }> = {
  adas: { src: `${MEDIA}/safety.webp`, w: 1672, h: 941 },
  dms: { src: `${MEDIA}/cameras.webp`, w: 1180, h: 951 },
  nfc: { src: `${MEDIA}/principal.webp`, w: 1640, h: 908 },
  can: { src: `${MEDIA}/conexoes.webp`, w: 1640, h: 1118 },
  rest: { src: `${MEDIA}/explodida.webp`, w: 1640, h: 1062 },
};

function Ports({ data, active, onSelect, size }: { data: IndustrialShowcase; active: string; onSelect: (k: string) => void; size: { w: number; h: number } }) {
  const below = size.w < 420 ? 14 : 28;
  return (
    <div className="absolute inset-0" role="group" aria-label={data.portsAria}>
      {data.ports.map((port) => {
        const p = PORT_POINTS[port.key];
        if (!p) return null;
        const dx = (size.w * (p.end - p.x)) / 100;
        const dy = (size.h * (100 - p.y)) / 100 + below;
        const len = Math.hypot(dx, dy);
        const angle = -Math.atan2(dx, dy);
        const on = active === port.key;
        return (
          <button
            key={port.key}
            type="button"
            aria-pressed={on}
            onClick={() => onSelect(port.key)}
            className={`group/port absolute h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${on ? "text-[#EBC653]" : "text-[#C4C5C7] hover:text-[#EBC653]"}`}
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
          >
            {size.w > 0 && (
              <span
                aria-hidden="true"
                className="absolute left-1/2 top-1/2 w-px origin-top bg-current opacity-60"
                style={{ height: len, transform: `rotate(${angle}rad)` }}
              />
            )}
            <span
              aria-hidden="true"
              className={`absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all ${on ? "bg-[#EDC34B] shadow-[0_0_0_4px_#131210f2,0_0_0_5.5px_#F5CD5B,0_0_0_11px_#D4AF372D]" : "bg-[#F2EDE4] shadow-[0_0_0_4px_#121211e6,0_0_0_5px_#ffffff88] group-hover/port:bg-[#EDC34B]"}`}
            />
            <span
              className="absolute w-max whitespace-nowrap px-1 py-1.5 text-center text-[11px] font-bold leading-tight sm:px-2 sm:text-xs md:text-sm"
              style={{ left: `calc(50% + ${dx}px)`, top: `calc(50% + ${dy}px)`, transform: "translateX(-50%)" }}
            >
              {/* Celular estreito: "Porta / A" em duas linhas, para os rótulos vizinhos não se encostarem. */}
              <span className="whitespace-pre-line sm:hidden">{port.label.replace(/ (?=\S+$)/, "\n")}</span>
              <span className="hidden sm:inline">{port.label}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

function PortDetail({ port }: { port: Port }) {
  return (
    <div className="grid gap-3 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:gap-8">
      <div>
        <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#D4AF37]">{port.label}</span>
        <h4 className="mt-1 text-xl font-semibold text-[#F2F0E8]">{port.title}</h4>
      </div>
      <div>
        <p className="text-sm font-semibold text-[#E8E5D8]">{port.spec}</p>
        <p className="mt-2 text-sm leading-relaxed text-[#A9A79B]">{port.text}</p>
      </div>
    </div>
  );
}

export function TabletIndustrialShowcase({ data, locale }: { data: IndustrialShowcase; locale: string }) {
  const [port, setPort] = useState("a");
  const [feature, setFeature] = useState<string | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [zoomSize, setZoomSize] = useState({ w: 0, h: 0 });
  const [frame, setFrame] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const backRef = useRef<HTMLDivElement>(null);
  const zoomBoxRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef<HTMLDialogElement>(null);
  const viewerRef = useRef<HTMLDialogElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const boxes: [HTMLDivElement | null, (s: { w: number; h: number }) => void][] = [
      [backRef.current, setSize],
      [zoomBoxRef.current, setZoomSize],
    ];
    const observers = boxes.map(([el, set]) => {
      if (!el) return null;
      const ro = new ResizeObserver(([entry]) => set({ w: entry.contentRect.width, h: entry.contentRect.height }));
      ro.observe(el);
      return ro;
    });
    return () => observers.forEach((ro) => ro?.disconnect());
  }, []);

  // A vista 3D fica fora da página até o diálogo abrir; ao fechar, o iframe sai.
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin === window.location.origin && e.source === frameRef.current?.contentWindow && e.data?.type === "minefy-tablet-3d" && e.data.action === "close") viewerRef.current?.close();
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const openViewer = useCallback(() => {
    viewerRef.current?.showModal();
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (viewerRef.current?.open) setFrame(true);
    }));
  }, []);
  const backdropClose = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target !== e.currentTarget) return;
    const r = e.currentTarget.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) e.currentTarget.close();
  };

  const current = data.ports.find((p) => p.key === port) ?? data.ports[0];
  const media = FEATURE_MEDIA[feature ?? "rest"];
  const caption = feature ? data.features.find((f) => f.key === feature)?.caption : undefined;

  return (
    <div id="tablet-industrial" className="mt-10 scroll-mt-24 overflow-hidden rounded-3xl border border-[#2A2720] bg-[#0C0C0B] text-[#F2F0E8] shadow-[0_40px_90px_-40px_rgba(0,0,0,0.8)]">
      {/* Cabeçalho */}
      <div className="relative px-6 pb-4 pt-10 md:px-12 md:pt-14">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_80%_at_80%_0%,rgba(212,175,55,0.12),transparent_60%)]" aria-hidden="true" />
        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold uppercase tracking-[0.16em]">
              <span className="rounded-full border border-[#D4AF37]/60 bg-[#D4AF37]/10 px-3 py-1 text-[#E3C45A]">{data.badge}</span>
              <span className="text-[#A8A699]">{data.kicker}</span>
            </div>
            <h3 className="mt-5 text-5xl font-semibold leading-[0.95] tracking-tight md:text-6xl">
              {data.titleLead}{locale === "zh-CN" ? "" : " "}<span className="text-[#E0BD51]">{data.titleAccent}</span>
            </h3>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#CFCDC2]">{data.lede}</p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button type="button" onClick={openViewer} className="inline-flex items-center gap-2.5 rounded-sm bg-[#D4AF37] px-5 py-3.5 text-sm font-bold text-[#14170F] transition hover:-translate-y-0.5 hover:bg-[#E2C04F]">
              <Box className="h-4 w-4" aria-hidden="true" />
              {data.explore3d}
            </button>
            <Link href="/contato" className="inline-flex items-center gap-2 border-b border-white/30 py-2 text-sm font-bold transition hover:border-[#D4AF37] hover:text-[#D4AF37]">
              {data.contact} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      {/* Frente e traseira ao mesmo tempo */}
      <div className="grid gap-6 px-4 pb-10 md:grid-cols-2 md:gap-8 md:px-10">
        <figure className="flex flex-col">
          <figcaption className="flex items-center gap-3 px-2 text-xs font-bold uppercase tracking-[0.14em] text-[#BDBBAF]">
            <span className="text-[#D4AF37]">01</span> {data.front}
          </figcaption>
          <div className="relative mt-3 flex aspect-[1640/1191] items-center justify-center rounded-2xl bg-[radial-gradient(90%_70%_at_50%_35%,#1d1c19,#0b0b0a_75%)]">
            <Image src={`${MEDIA}/perspectiva.webp`} alt={data.frontAlt} width={1640} height={1191} sizes="(max-width: 768px) 92vw, 46vw" className="h-full w-full object-contain p-3 drop-shadow-[0_24px_40px_rgba(0,0,0,0.6)]" />
          </div>
          <dl className="mt-5 grid grid-cols-3 gap-3 px-2">
            {data.frontData.map((d) => (
              <div key={d.label} className="border-t border-white/10 pt-3">
                <dt className="sr-only">{d.label}</dt>
                <dd>
                  <strong className="block text-xl font-semibold text-[#F2F0E8] sm:text-2xl md:text-3xl">
                    {d.value}
                    {d.unit && <small className="block text-xs font-medium text-[#A9A79B] sm:ml-1 sm:inline">{d.unit}</small>}
                  </strong>
                  <span className="mt-1 block text-xs leading-snug text-[#A9A79B]" aria-hidden="true">{d.label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </figure>

        <figure className="flex flex-col">
          <figcaption className="flex items-center gap-3 px-2 text-xs font-bold uppercase tracking-[0.14em] text-[#BDBBAF]">
            <span className="text-[#D4AF37]">02</span> {data.back}
            <button type="button" onClick={() => zoomRef.current?.showModal()} aria-label={data.zoomOpen} title={data.zoomOpen} className="ml-auto grid h-9 w-9 place-items-center rounded-full border border-white/30 text-[#EDEBE2] transition hover:border-[#D4AF37] hover:text-[#D4AF37]">
              <Maximize2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </figcaption>
          <div className="relative mt-3 rounded-2xl bg-[radial-gradient(90%_70%_at_50%_35%,#1d1c19,#0b0b0a_75%)] px-3 pb-16 pt-3">
            <div ref={backRef} className="relative aspect-[1640/1118]">
              <Image src={`${MEDIA}/conexoes.webp`} alt={data.backAlt} width={1640} height={1118} sizes="(max-width: 768px) 92vw, 46vw" className="h-full w-full object-contain drop-shadow-[0_24px_40px_rgba(0,0,0,0.6)]" />
              <Ports data={data} active={port} onSelect={setPort} size={size} />
            </div>
          </div>
          <p className="mt-3 px-2 text-xs text-[#8F8D82]">{data.portsHint}</p>
        </figure>
      </div>

      <div className="mx-4 mb-10 rounded-2xl border border-white/10 bg-white/[0.03] p-6 md:mx-10 md:p-8" aria-live="polite">
        <PortDetail port={current} />
      </div>

      {/* Recursos */}
      <section id="tablet-recursos" className="scroll-mt-24 border-t border-white/10 px-6 py-12 md:px-12 md:py-16" aria-labelledby="tablet-recursos-title">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-14">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#D4AF37]">{data.featuresKicker}</span>
            <h4 id="tablet-recursos-title" className="mt-3 text-3xl font-semibold leading-tight md:text-4xl">{data.featuresTitle}</h4>
            <p className="mt-4 text-sm leading-relaxed text-[#B5B3A7]">{data.featuresLede}</p>
            <ul className="mt-8 divide-y divide-white/10 border-y border-white/10">
              {data.features.map((f) => {
                const open = feature === f.key;
                return (
                  <li key={f.key}>
                    <button
                      type="button"
                      aria-expanded={open}
                      aria-controls={`tablet-feature-${f.key}`}
                      onClick={() => setFeature(open ? null : f.key)}
                      className="flex w-full items-center gap-4 py-4 text-left transition hover:text-[#E3C45A]"
                    >
                      <span className={`w-14 shrink-0 text-xs font-bold tracking-[0.12em] ${open ? "text-[#D4AF37]" : "text-[#8F8D82]"}`}>{f.name}</span>
                      <span className="flex-1 text-base font-semibold">{f.title}</span>
                      <span aria-hidden="true" className="text-xl font-light text-[#D4AF37]">{open ? "−" : "+"}</span>
                    </button>
                    <p id={`tablet-feature-${f.key}`} hidden={!open} className="pb-5 pl-[4.5rem] pr-6 text-sm leading-relaxed text-[#B5B3A7]">{f.text}</p>
                  </li>
                );
              })}
            </ul>
          </div>
          <figure className="flex flex-col">
            <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden rounded-2xl bg-[radial-gradient(90%_70%_at_50%_35%,#1d1c19,#0b0b0a_75%)]">
              <Image key={media.src} src={media.src} alt={caption ?? ""} width={media.w} height={media.h} sizes="(max-width: 1024px) 92vw, 52vw" className={`h-full w-full ${feature === "adas" ? "object-cover" : "object-contain p-4"}`} />
            </div>
            {caption && <figcaption className="mt-3 text-xs text-[#8F8D82]">{caption}</figcaption>}
          </figure>
        </div>

        <div className="mt-14">
          <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-[#BDBBAF]">{data.specsTitle}</h4>
          <dl className="mt-4 grid gap-x-10 md:grid-cols-2">
            {data.specs.map(([label, value]) => (
              <div key={label} className="flex flex-col gap-1.5 border-t border-white/10 py-4 sm:flex-row sm:gap-6">
                <dt className="text-xs font-bold uppercase tracking-[0.1em] text-[#D4AF37] [overflow-wrap:anywhere] sm:w-40 sm:shrink-0">{label}</dt>
                <dd className="min-w-0 text-sm leading-relaxed text-[#D4D2C7] [overflow-wrap:anywhere]">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-xs leading-relaxed text-[#8F8D82]">{data.note}</p>
        </div>
      </section>

      {/* Painel traseiro ampliado */}
      <dialog ref={zoomRef} onClick={backdropClose} aria-label={data.zoomTitle} className="m-auto w-[min(96vw,1200px)] max-w-none rounded-2xl border border-white/15 bg-[#0D0D0C] p-0 text-[#F2F0E8] backdrop:bg-black/85 backdrop:backdrop-blur-sm">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5 text-xs font-bold uppercase tracking-[0.12em]">
          <span>{data.zoomTitle}</span>
          <button type="button" onClick={() => zoomRef.current?.close()} className="inline-flex items-center gap-2 rounded-sm border border-white/25 px-3 py-2 hover:border-[#D4AF37] hover:text-[#D4AF37]">
            {data.close} <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
        <div className="px-4 pb-16 pt-4 md:px-10">
          <div ref={zoomBoxRef} className="relative mx-auto aspect-[1640/1118] max-h-[62svh]">
            <Image src={`${MEDIA}/conexoes.webp`} alt={data.backAlt} width={1640} height={1118} sizes="96vw" className="h-full w-full object-contain" />
            <Ports data={data} active={port} onSelect={setPort} size={zoomSize} />
          </div>
        </div>
        <div className="border-t border-white/10 p-6" aria-live="polite">
          <PortDetail port={current} />
        </div>
      </dialog>

      {/* Vista 3D */}
      <dialog ref={viewerRef} onClick={backdropClose} onClose={() => { setFrame(false); setLoaded(false); }} aria-label={data.viewerTitle} className="m-auto h-[min(94svh,940px)] w-[min(97vw,1500px)] max-w-none flex-col rounded-2xl border border-white/15 bg-[#0D0D0C] p-0 text-[#F2F0E8] open:flex backdrop:bg-black/85 backdrop:backdrop-blur-sm">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5 text-xs font-bold uppercase tracking-[0.12em]">
          <span>{data.viewerTitle}</span>
          <button type="button" onClick={() => viewerRef.current?.close()} className="inline-flex items-center gap-2 rounded-sm border border-white/25 px-3 py-2 hover:border-[#D4AF37] hover:text-[#D4AF37]">
            {data.close} <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
        <div className="relative min-h-0 flex-1 bg-[#0A0A09]">
          {!loaded && <p className="absolute inset-0 grid place-items-center text-xs uppercase tracking-[0.12em] text-[#A9A89B]">{data.viewerLoading}</p>}
          {frame && <iframe ref={frameRef} src={`/tablet-3d/index.html?lang=${locale}`} title={data.viewerFrame} allow="fullscreen" onLoad={() => setLoaded(true)} className="absolute inset-0 h-full w-full border-0" />}
        </div>
      </dialog>
    </div>
  );
}
