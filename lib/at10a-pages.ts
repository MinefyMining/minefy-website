/**
 * Página de segurança do produto do tablet AT-10A PRO.
 *
 * O texto vive em `content/at-10a-pro/seguranca.md` e traz a situação
 * regulatória e os canais de contato (vulnerabilidades, suporte e
 * privacidade). Este arquivo guarda só os metadados da página; o texto não
 * é editado no TSX. O teste `tests/at10a-pages.test.ts` trava o conteúdo do
 * .md por hash: alterar o texto exige atualizar o hash junto.
 */

/**
 * Data de publicação: ÚNICO ponto a preencher no deploy, no formato
 * "22 de dezembro de 2026". Vazia = a linha "Publicada em" não aparece.
 * Nunca preencher antes do deploy efetivo.
 */
export const PUBLISHED_AT = "";

export type At10aSlug = "seguranca";

export type At10aPage = {
  slug: At10aSlug;
  path: string;
  title: string;
  description: string;
  shortLabel: string;
};

export const AT10A_PAGES: Record<At10aSlug, At10aPage> = {
  seguranca: {
    slug: "seguranca",
    path: "/seguranca/at-10a-pro",
    title: "Segurança do produto: tablet Minefy AT-10A PRO",
    description:
      "Situação regulatória na Anatel, canal para relatos de vulnerabilidade, suporte e contato de privacidade do tablet robusto veicular Minefy AT-10A PRO.",
    shortLabel: "Segurança do produto",
  },
};
