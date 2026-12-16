/**
 * MIN-783 — lançamento do tablet industrial (home + catálogo + vista 3D).
 * Trava: textos nos 4 idiomas, abertura fora do grafo inicial, vista 3D com a
 * mesma versão do three do portal e nenhuma promessa que a ficha não sustenta
 * (homologação concluída, câmeras incluídas, exclusividade, pronta entrega).
 */
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(__dirname, "..");
const PUBLIC = join(ROOT, "public");
const LOCALES = ["pt-BR", "en", "es", "zh-CN"] as const;
const HOME: Record<(typeof LOCALES)[number], string> = { "pt-BR": "home.html", en: "home-en.html", es: "home-es.html", "zh-CN": "home-zh-CN.html" };
const read = (...p: string[]) => readFileSync(join(...p), "utf8");

// Promessas proibidas pela ficha (CEO/pacote 15/12/2026), em todos os idiomas.
const FORBIDDEN = [
  /exclusiv/i, /\bexclusive\b/i, /独家/,
  /homologa(?:do|da|ção concluída)/i, /\bcertified\b/i, /\bhomologated\b/i, /homologad[oa]\b/i, /已认证/, /认证完成/,
  /câmeras? incluídas?/i, /cameras? (?:are )?included/i, /cámaras? incluidas?/i, /(?<!不)含摄像头/,
  /disponibilidade imediata/i, /pronta entrega/i, /available now/i, /in stock/i, /disponibilidad inmediata/i, /现货/,
  /galileo/i, /samsung/i, /roboflex/i,
];
const clean = (label: string, text: string) => {
  for (const rx of FORBIDDEN) expect(rx.test(text), `${label}: ${rx}`).toBe(false);
};

describe("home — abertura de lançamento", () => {
  it.each(LOCALES)("%s traz a chamada, o aviso da Anatel e a vista 3D no idioma", (locale) => {
    const html = read(PUBLIC, HOME[locale]);
    expect(html).toContain('class="hero launch"');
    expect(html).toContain('id="launch-title"');
    expect(html).toContain('id="tablet-industrial"');
    expect(html).toContain(`/tablet-3d/index.html?lang=${locale}`);
    expect(html).toMatch(/Anatel/);
    expect(html).not.toMatch(/\{\{launch\./);
  });

  it.each(LOCALES)("%s: dicionário runtime tem as 4 frases de guia", async (locale) => {
    const { DICT } = await import(join(PUBLIC, `home-text.${locale}.js`));
    expect(DICT["launch.cue"]).toHaveLength(4);
    for (const key of ["launch.play", "launch.pause", "launch.title", "launch.badge"]) expect(typeof DICT[key]).toBe("string");
  });

  it.each(LOCALES)("%s: textos de lançamento sem promessa proibida", (locale) => {
    const dict = JSON.parse(read(ROOT, "scripts", "home-i18n", "locales", `${locale}.json`));
    const text = Object.entries(dict).filter(([k]) => k.startsWith("launch.")).map(([, v]) => JSON.stringify(v)).join("\n");
    expect(text.length).toBeGreaterThan(200);
    clean(`home ${locale}`, text);
  });

  it("launch.js fica fora do grafo inicial (só import dinâmico)", () => {
    const app = read(PUBLIC, "app.js");
    expect(app).not.toMatch(/^import[^\n]*launch\.js/m);
    expect(app).toMatch(/import\('\.\/launch\.js\?v=[^']+'\)/);
    expect(read(PUBLIC, "launch.js")).not.toMatch(/from ['"]three/);
  });

  it("a abertura respeita a redução de movimento e a pausa da home", () => {
    const js = read(PUBLIC, "launch.js");
    expect(js).toContain("prefers-reduced-motion: reduce");
    expect(js).toContain("minefy-motion");
    expect(read(PUBLIC, "launch.css")).toContain("prefers-reduced-motion:reduce");
  });
});

describe("abertura — comportamento (MIN-783, revisão Codex de 6b5d526)", () => {
  it("a reprodução automática para em qualquer comando de rolagem", async () => {
    const { interrupts, drifted } = await import("../public/launch-rules.js");
    // Roda e arraste param sempre, inclusive sobre o botão de reprodução.
    expect(interrupts("wheel", undefined, true)).toBe(true);
    expect(interrupts("touchmove", undefined, true)).toBe(true);
    expect(interrupts("touchstart", undefined, false)).toBe(true);
    // Toque simples em "Pausar": o gesto inteiro não interrompe antes do click, que alterna uma vez só.
    let playing = true;
    for (const type of ["pointerdown", "touchstart", "touchend"]) if (interrupts(type, undefined, true)) playing = false;
    playing = !playing; // click no botão alterna
    expect(playing).toBe(false);
    // Teclas de rolagem param mesmo com o foco no botão.
    for (const key of ["PageDown", "PageUp", "End", "Home", "ArrowDown", "ArrowUp", "Tab"]) {
      expect(interrupts("keydown", key, true)).toBe(true);
      expect(interrupts("keydown", key, false)).toBe(true);
    }
    // Enter/Espaço no botão alternam pelo click; fora dele, param.
    expect(interrupts("keydown", "Enter", true)).toBe(false);
    expect(interrupts("keydown", " ", true)).toBe(false);
    expect(interrupts("keydown", " ", false)).toBe(true);
    // Clique no botão alterna pelo click; clique fora para.
    expect(interrupts("pointerdown", undefined, true)).toBe(false);
    expect(interrupts("pointerdown", undefined, false)).toBe(true);
    // Rolagem por barra ou âncora: a posição real se afastou da esperada.
    expect(drifted(1000, 1001.5)).toBe(false);
    expect(drifted(1000, 8700)).toBe(true);
    expect(drifted(8700, 350)).toBe(true);
    const js = read(PUBLIC, "launch.js");
    expect(js).toContain("interrupts(e.type, e.key, play.contains(e.target))");
    expect(js).toContain("drifted(expected, scrollY)");
  });

  it("a pausa da home chega à vista 3D antes e depois de abrir", async () => {
    const { viewerSrc } = await import("../public/launch-rules.js");
    expect(viewerSrc("/tablet-3d/index.html?lang=en", true)).toBe("/tablet-3d/index.html?lang=en&still=1");
    expect(viewerSrc("/tablet-3d/index.html?lang=en", false)).toBe("/tablet-3d/index.html?lang=en");
    const { stillFrom, motionMessage } = await import("../public/tablet-3d/js/calma.js");
    expect(stillFrom("?lang=en&still=1")).toBe(true);
    expect(stillFrom("?lang=en")).toBe(false);
    const origin = "https://www.minefymining.com";
    const parent = {}, other = {};
    expect(motionMessage({ origin, source: parent, data: { type: "minefy-motion", still: true } }, origin, parent)).toBe(true);
    expect(motionMessage({ origin, source: parent, data: { type: "minefy-motion", still: false } }, origin, parent)).toBe(false);
    expect(motionMessage({ origin: "https://outro.example", source: parent, data: { type: "minefy-motion", still: true } }, origin, parent)).toBeNull();
    expect(motionMessage({ origin, source: other, data: { type: "minefy-motion", still: true } }, origin, parent)).toBeNull();
    expect(motionMessage({ origin, source: parent, data: { type: "outra" } }, origin, parent)).toBeNull();
    // A vista 3D usa o mesmo predicado para o voo inicial e as transições; não sobra checagem só de prefers-reduced-motion.
    const app = read(PUBLIC, "tablet-3d", "js", "app.js");
    expect(app.match(/reduced\.matches/g)).toHaveLength(1);
    expect(app).toContain("const calm=()=>reduced.matches||still;");
    expect(app).toMatch(/if\(!started&&!calm\(\)\)fly|calm\(\)\|\|!duration/);
    expect(read(PUBLIC, "launch.js")).toContain("viewerSrc(frameBox.dataset.src, snap())");
    expect(read(PUBLIC, "launch.css")).toContain(".motion-paused .launch-view .launch-installation{transition:none}");
  });

  it("composição vertical e paisagem são mutuamente exclusivas, no CSS e no JS", () => {
    const css = read(PUBLIC, "launch.css"), js = read(PUBLIC, "launch.js");
    // Vertical é exatamente o complemento da paisagem (sem lacuna entre 1,199 e 1,2).
    expect(css).toContain("@media (aspect-ratio < 6/5) and (height > 420px){");
    expect(js).toContain("matchMedia('(aspect-ratio < 6/5) and (height > 420px)')");
    expect(css).toContain("@media (max-height:540px) and (aspect-ratio >= 6/5),(max-height:420px){");
    // A altura mínima de 560 px cai em qualquer proporção quando a tela é baixa.
    expect(css).toMatch(/@media \(max-height:540px\)\{\n \.hero\.launch\.is-live \.launch-stage\{min-height:0\}/);
    expect(css).not.toMatch(/max-aspect-ratio:\s*6\/5/);
    // Ajuste pela altura útil em qualquer proporção, com recolhimento do secundário.
    expect(js).toContain("function fit()");
    expect(css).toContain(".hero.launch.is-tight .hero-copy p");
  });

  it("a instalação revelada fica acessível, inclusive ampliada", () => {
    const js = read(PUBLIC, "launch.js");
    expect(js).toContain("driver.setAttribute('aria-hidden', String(!reveal))");
    expect(js).not.toMatch(/removeAttribute\('(role|aria-label)'\)/);
  });
});

describe("catálogo — tablet industrial", () => {
  it.each(LOCALES)("%s: três linhas com chave estável e vitrine completa", (locale) => {
    const msg = JSON.parse(read(ROOT, "messages", `${locale}.json`));
    const tablets = msg.solutions.items.find((i: { id: string }) => i.id === "tablets");
    expect(tablets.tiers.map((t: { key: string }) => t.key)).toEqual(["comercial", "semi", "industrial"]);
    const show = tablets.industrialShowcase;
    expect(show.ports.map((p: { key: string }) => p.key)).toEqual(["power", "a", "b", "ant"]);
    expect(show.features.map((f: { key: string }) => f.key)).toEqual(["adas", "dms", "nfc", "can"]);
    expect(show.note).toMatch(/Anatel/);
    clean(`catálogo ${locale}`, JSON.stringify(show));
  });

  it("as mídias do catálogo existem", () => {
    for (const f of ["perspectiva", "conexoes", "cameras", "principal", "explodida", "safety"])
      expect(existsSync(join(PUBLIC, "images", "products", "tablet-industrial", `${f}.webp`)), f).toBe(true);
  });
});

describe("vista 3D — /tablet-3d", () => {
  const DIR = join(PUBLIC, "tablet-3d");

  it("usa a mesma revisão do three do portal", () => {
    const pkg = JSON.parse(read(ROOT, "package.json"));
    const minor = String(pkg.dependencies.three).match(/0\.(\d+)/)?.[1];
    expect(read(DIR, "vendor", "three.core.min.js")).toContain(`const t="${minor}"`);
    const html = read(DIR, "index.html");
    expect(html).toContain('"three":"./vendor/three.module.min.js"');
    expect(html).toContain('"three/addons/":"./vendor/addons/"');
  });

  it("todo import local dos módulos existe", () => {
    const js = readdirSync(join(DIR, "js")).filter((f) => f.endsWith(".js"));
    for (const f of js) {
      for (const m of read(DIR, "js", f).matchAll(/from\s+['"](\.\.?\/[^'"]+)['"]/g))
        expect(existsSync(join(DIR, "js", m[1])), `${f} → ${m[1]}`).toBe(true);
      for (const m of read(DIR, "js", f).matchAll(/from\s+['"]three\/addons\/([^'"]+)['"]/g))
        expect(existsSync(join(DIR, "vendor", "addons", m[1])), `${f} → ${m[1]}`).toBe(true);
    }
  });

  it.each(LOCALES)("%s: textos da vista 3D sem promessa proibida", (locale) => {
    const text = read(DIR, "js", "i18n", `${locale}.js`);
    expect(text).toMatch(/Anatel/);
    clean(`3D ${locale}`, text);
  });
});
