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
