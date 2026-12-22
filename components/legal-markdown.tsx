import type { ReactNode } from "react";

/**
 * Renderizador mínimo e determinístico de markdown para páginas legais e
 * de produto. Cobre um subconjunto fixo da sintaxe: títulos
 * #/##/###, parágrafos, listas (-, 1.) com um nível de aninhamento, tabelas
 * GFM, **negrito**, *itálico* e [links](url). Gera elementos React, sem
 * `dangerouslySetInnerHTML` — nenhum HTML do texto é interpretado.
 *
 * Links absolutos para o próprio site viram caminhos relativos, para que a
 * navegação funcione também em preview e em desenvolvimento.
 */

const SELF_ORIGIN = /^https:\/\/www\.minefymining\.com(?=\/)/;
const EMAIL = /[a-z0-9._-]+@minefymining\.com/g;

const linkClass =
  "text-foreground underline underline-offset-4 decoration-primary/60 hover:decoration-primary transition-colors";

/** Converte e-mails institucionais soltos em links mailto. */
function withEmails(text: string, kp: string): ReactNode[] {
  const out: ReactNode[] = [];
  let n = 0;
  let last = 0;
  for (const m of text.matchAll(EMAIL)) {
    const i = m.index ?? 0;
    if (i > last) out.push(text.slice(last, i));
    out.push(
      <a key={`${kp}e${n++}`} href={`mailto:${m[0]}`} className={linkClass}>
        {m[0]}
      </a>,
    );
    last = i + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** Inline: links, negrito e itálico (sem aninhamento de link dentro de ênfase). */
export function renderInline(text: string, kp = "i"): ReactNode[] {
  const out: ReactNode[] = [];
  let n = 0;
  const key = () => `${kp}-${n++}`;
  const re = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    const i = m.index ?? 0;
    if (i > last) out.push(...withEmails(text.slice(last, i), key()));
    if (m[1] !== undefined) {
      const href = m[2].replace(SELF_ORIGIN, "");
      out.push(
        <a key={key()} href={href} className={linkClass}>
          {m[1]}
        </a>,
      );
    } else if (m[3] !== undefined) {
      out.push(
        <strong key={key()} className="font-semibold text-foreground">
          {renderInline(m[3], `${kp}b${n}`)}
        </strong>,
      );
    } else if (m[4] !== undefined) {
      out.push(<em key={key()}>{renderInline(m[4], `${kp}m${n}`)}</em>);
    }
    last = i + m[0].length;
  }
  if (last < text.length) out.push(...withEmails(text.slice(last), key()));
  return out;
}

type ListItem = { text: string; children: { ordered: boolean; items: string[] } | null };

function splitRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());
}

export type MdBlock =
  | { type: "h1" | "h2" | "h3" | "p"; text: string }
  | { type: "list"; ordered: boolean; items: ListItem[] }
  | { type: "table"; header: string[]; rows: string[][] };

/** Parser em blocos — exportado para os testes. */
export function parseMarkdown(md: string): MdBlock[] {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const blocks: MdBlock[] = [];
  let i = 0;
  const isList = (l: string) => /^(\s*)(-|\d+\.)\s+/.test(l);
  while (i < lines.length) {
    const line = lines[i];
    if (line.trim() === "") {
      i++;
      continue;
    }
    const h = /^(#{1,3})\s+(.*)$/.exec(line);
    if (h) {
      blocks.push({ type: (`h${h[1].length}` as "h1" | "h2" | "h3"), text: h[2].trim() });
      i++;
      continue;
    }
    if (line.trim().startsWith("|") && i + 1 < lines.length && /^\s*\|?\s*:?-{3,}/.test(lines[i + 1])) {
      const header = splitRow(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        rows.push(splitRow(lines[i]));
        i++;
      }
      blocks.push({ type: "table", header, rows });
      continue;
    }
    if (isList(line) && !/^\s+/.test(line)) {
      const ordered = /^\d+\./.test(line.trim());
      const items: ListItem[] = [];
      while (i < lines.length && isList(lines[i])) {
        const m = /^(\s*)(-|\d+\.)\s+(.*)$/.exec(lines[i])!;
        if (m[1].length === 0) {
          items.push({ text: m[3], children: null });
        } else {
          const parent = items[items.length - 1];
          if (!parent.children) parent.children = { ordered: /^\d+\./.test(m[2]), items: [] };
          parent.children.items.push(m[3]);
        }
        i++;
      }
      blocks.push({ type: "list", ordered, items });
      continue;
    }
    const para: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !/^#{1,3}\s/.test(lines[i]) &&
      !lines[i].trim().startsWith("|") &&
      !isList(lines[i])
    ) {
      para.push(lines[i].trim());
      i++;
    }
    blocks.push({ type: "p", text: para.join(" ") });
  }
  return blocks;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Renderiza o markdown, SEM o título h1 (a página o exibe no cabeçalho). */
export function LegalMarkdown({ markdown }: { markdown: string }) {
  const blocks = parseMarkdown(markdown).filter((b) => b.type !== "h1");
  return (
    <div className="space-y-5 text-[15px] leading-relaxed text-muted-foreground">
      {blocks.map((b, idx) => {
        switch (b.type) {
          case "h2":
            return (
              <h2
                key={idx}
                id={slugify(b.text)}
                className="scroll-mt-28 pt-6 text-xl font-semibold tracking-tight text-foreground"
              >
                {renderInline(b.text)}
              </h2>
            );
          case "h3":
            return (
              <h3 key={idx} id={slugify(b.text)} className="scroll-mt-28 pt-2 text-base font-semibold text-foreground">
                {renderInline(b.text)}
              </h3>
            );
          case "p":
            return <p key={idx}>{renderInline(b.text)}</p>;
          case "list": {
            const Tag = b.ordered ? "ol" : "ul";
            return (
              <Tag key={idx} className={`${b.ordered ? "list-decimal" : "list-disc"} space-y-2 pl-6 marker:text-primary/70`}>
                {b.items.map((it, j) => {
                  const Sub = it.children?.ordered ? "ol" : "ul";
                  return (
                    <li key={j}>
                      {renderInline(it.text)}
                      {it.children && (
                        <Sub className={`${it.children.ordered ? "list-decimal" : "list-[circle]"} mt-2 space-y-2 pl-6`}>
                          {it.children.items.map((c, n) => (
                            <li key={n}>{renderInline(c)}</li>
                          ))}
                        </Sub>
                      )}
                    </li>
                  );
                })}
              </Tag>
            );
          }
          case "table":
            return (
              <div
                key={idx}
                className="-mx-6 overflow-x-auto px-6 sm:mx-0 sm:px-0"
                role="region"
                aria-label="Tabela"
                tabIndex={0}
              >
                <table
                  className="w-full border-collapse text-left text-sm"
                  style={{ minWidth: `${Math.max(560, b.header.length * 150)}px` }}
                >
                  <thead>
                    <tr className="border-b border-primary/40">
                      {b.header.map((c, j) => (
                        <th key={j} scope="col" className="px-3 py-2 align-bottom font-semibold text-foreground">
                          {renderInline(c)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((r, j) => (
                      <tr key={j} className="border-b border-border align-top">
                        {r.map((c, n) => (
                          <td key={n} className="px-3 py-2">
                            {renderInline(c)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
        }
      })}
    </div>
  );
}
