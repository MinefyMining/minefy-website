import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { At10aSlug } from "./at10a-pages";

const CONTENT_DIR = join(process.cwd(), "content", "at-10a-pro");

/** Lê o markdown da página publicada (build-time; a página é estática). */
export function loadAt10aMarkdown(slug: At10aSlug): string {
  return readFileSync(join(CONTENT_DIR, `${slug}.md`), "utf8");
}
