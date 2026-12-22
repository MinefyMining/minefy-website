import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { parseMarkdown } from "@/components/legal-markdown";
import { AT10A_PAGES, PUBLISHED_AT } from "@/lib/at10a-pages";
import { OG_PAGES } from "@/lib/og-pages";
import { at10aMetadata } from "@/components/at10a-doc-page";
import { GET as ogGET } from "@/app/api/og/[slug]/route";
import nextConfig from "@/next.config";
import { matchHas } from "next/dist/shared/lib/router/utils/prepare-destination";

const ROOT = join(__dirname, "..");
const CONTENT = join(ROOT, "content", "at-10a-pro");
const PAGE_MD = join(CONTENT, "seguranca.md");
const APP = join(ROOT, "app", "[locale]", "(mineracao)");

/**
 * O site publica exatamente este texto. Alterar um byte do .md exige
 * atualizar o hash aqui, de propósito.
 */
const SHA256 = "c8fc17b0b502faea252201f106be4f332a0c49741e8a488c69ec2c08cc2b2b03";

describe("página mínima do AT-10A PRO", () => {
  const text = readFileSync(PAGE_MD, "utf8");

  it("conteúdo é o texto travado (hash)", () => {
    const hash = createHash("sha256").update(readFileSync(PAGE_MD)).digest("hex");
    expect(hash).toBe(SHA256);
  });

  it("traz os fatos obrigatórios", () => {
    expect(text).toContain("15207-26-13819");
    expect(text).toContain("Ter esse código não significa que o produto já esteja homologado.");
    expect(text).toContain("não pode ser comercializado nem utilizado");
    expect(text).toContain("seguranca@minefymining.com");
    expect(text).toContain("suporte@minefymining.com");
    expect(text).toContain("privacidade@minefymining.com");
    expect(text).toContain("art. 41");
    expect(text).toContain("Patryck Giovani da Silva");
    expect(text).toContain("[Política de Privacidade da Minefy](/privacidade)");
    expect(text).not.toContain("Documentos do produto");
  });

  it("tem um único h1 e não perde bloco no parser", () => {
    const blocks = parseMarkdown(text);
    expect(blocks.filter((b) => b.type === "h1")).toHaveLength(1);
    expect(blocks.length).toBeGreaterThan(5);
  });

  it("o produto tem uma única página", () => {
    expect(Object.keys(AT10A_PAGES)).toEqual(["seguranca"]);
    expect(readdirSync(CONTENT)).toEqual(["seguranca.md"]);
    expect(existsSync(join(APP, "seguranca", "at-10a-pro", "page.tsx"))).toBe(true);
    expect(existsSync(join(APP, "seguranca", "at-10a-pro", "politica"))).toBe(false);
    expect(existsSync(join(APP, "seguranca", "at-10a-pro", "software"))).toBe(false);
    expect(existsSync(join(APP, "privacidade", "at-10a-pro"))).toBe(false);
  });

  it("OG só da página mínima", () => {
    const at10a = Object.keys(OG_PAGES).filter((k) => k.includes("at-10a-pro"));
    expect(at10a).toEqual(["seguranca-at-10a-pro"]);
  });

  it("metadados travados", () => {
    const { title, description } = AT10A_PAGES.seguranca;
    expect(title).toBe("Segurança do produto: tablet Minefy AT-10A PRO");
    expect(description).toBe(
      "Situação regulatória na Anatel, canal para relatos de vulnerabilidade, suporte e contato de privacidade do tablet robusto veicular Minefy AT-10A PRO.",
    );
  });

  it("data de publicação só é preenchida no deploy", () => {
    expect(PUBLISHED_AT).toBe("");
  });

  it("título da página e título OG travados", () => {
    const page = AT10A_PAGES.seguranca;
    expect(page.title).toBe("Segurança do produto: tablet Minefy AT-10A PRO");
    expect(text.split("\n")[0]).toBe(`# ${page.title}`);
    const meta = at10aMetadata("seguranca");
    expect(meta.title).toBe(page.title);
    expect(meta.openGraph?.title).toBe(page.title);
    expect(OG_PAGES["seguranca-at-10a-pro"].title).toBe("Segurança do produto · AT-10A PRO");
    expect(meta.alternates?.languages).toBeUndefined();
  });
});

/** Subpáginas que não existem no site: devem responder 404. */
const ABSENT = [
  { path: "/seguranca/at-10a-pro/politica", og: "seguranca-at-10a-pro-politica" },
  { path: "/seguranca/at-10a-pro/software", og: "seguranca-at-10a-pro-software" },
  { path: "/privacidade/at-10a-pro", og: "privacidade-at-10a-pro" },
];

describe("rotas do AT-10A PRO", () => {
  it("/seguranca redireciona (307) para a página, só nos hosts da Minefy", async () => {
    const redirects = await nextConfig.redirects!();
    const r = redirects.filter((x) => x.source === "/seguranca");
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ destination: "/seguranca/at-10a-pro", permanent: false });
    expect(r[0].missing).toBeUndefined();
    const applies = (host: string) =>
      matchHas({ headers: { host } } as never, {}, r[0].has, r[0].missing) !== false;
    for (const host of ["minefymining.com", "www.minefymining.com", "www.minefymining.com:443"]) {
      expect(applies(host), host).toBe(true);
    }
    for (const host of [
      "preview.vercel.app",
      "example.org",
      "www.agrofymining.com",
      "agrofymining.com",
      "minefymining.com.example.org",
      "evil-minefymining.com",
      "localhost:3000",
    ]) {
      expect(applies(host), host).toBe(false);
    }
  });

  it.each(ABSENT)("$path é 404: sem rota e sem cartão OG", async ({ path, og }) => {
    const segments = path.split("/").filter(Boolean);
    expect(existsSync(join(APP, ...segments))).toBe(false);
    expect(OG_PAGES[og]).toBeUndefined();
    const res = await ogGET(new Request(`http://x/api/og/${og}`), { params: Promise.resolve({ slug: og }) });
    expect(res.status).toBe(404);
  });

  it("sem hreflang de traduções inexistentes só nesta página", () => {
    // O proxy (next-intl) não carrega no vitest; a resposta HTTP real é
    // conferida com `next start`. Aqui trava a regra no código.
    const src = readFileSync(join(ROOT, "proxy.ts"), "utf8");
    expect(src).toMatch(
      /if \(site === "mineracao" && unprefixed === AT10A_PAGES\.seguranca\.path\) \{\s*response\.headers\.delete\("Link"\);/,
    );
  });
});
