import { NextRequest, NextResponse } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { AT10A_PAGES } from "./lib/at10a-pages";
import {
  isBrandedHost,
  mapPathnameForSite,
  resolveSiteFromHost,
  staticHomeFor,
  stripLocalePrefix,
  type Site,
} from "./lib/site";

const handleI18nRouting = createMiddleware(routing);

/**
 * Which brand "world" a request belongs to. Production traffic is split by
 * DOMAIN — no more in-app sector-chooser splash (removed 2026-07-23):
 *   - `agrofymining.com` → the Agrofy (agronegócio) world, green identity
 *   - `minefymining.com` (or anything unrecognized) → the Minefy (mineração)
 *     world, gold identity — mineração is the default/flagship brand
 */
/** Dev/preview cookie name — lets a non-branded host (localhost, a Vercel
 *  preview URL, etc.) "pin" which world to render across a session. */
const SITE_COOKIE = "mf-site";

function resolveSite(request: NextRequest): Site {
  // `request.headers.get("host")` (the literal incoming `Host` header, or
  // `x-forwarded-host` behind a proxy) is used instead of
  // `request.nextUrl.hostname` — the latter reflects the URL Next itself
  // resolved the request against, which in some deployments (self-hosted
  // behind a reverse proxy, or `next start` bound to a fixed local address)
  // does NOT pick up the actual requested domain, silently defaulting every
  // host to the fallback branch below. The raw header is what's actually
  // sent by the browser/CDN for the domain being visited.
  const host = request.headers.get("host") ?? request.nextUrl.hostname;
  if (isBrandedHost(host)) return resolveSiteFromHost(host);

  // Local/dev/preview hosts don't carry brand information in the hostname —
  // allow previewing either world via `?site=agro` / `?site=mineracao`. See
  // the query-override handling below for how this gets persisted.
  const queryOverride = request.nextUrl.searchParams.get("site");
  if (queryOverride === "agro" || queryOverride === "mineracao") return queryOverride;

  const cookieOverride = request.cookies.get(SITE_COOKIE)?.value;
  if (cookieOverride === "agro" || cookieOverride === "mineracao") return cookieOverride;

  return "mineracao";
}

export default async function proxy(request: NextRequest) {
  const site = resolveSite(request);
  const externalPathname = request.nextUrl.pathname;

  // SITE-I18N (CEO 2026-10-13): a tradução cobre o mundo Minefy. O mundo
  // Agrofy permanece PT-only — um prefixo de locale no domínio agro NÃO pode
  // renderizar uma versão falsa/incompleta: redireciona para a rota PT.
  if (site === "agro") {
    const { locale, path } = stripLocalePrefix(externalPathname);
    if (locale) {
      const url = request.nextUrl.clone();
      url.pathname = path;
      return NextResponse.redirect(url, 308);
    }
  }

  // Static home (CEO 2026-10-09): on the mineração world `/` serves the
  // self-contained cinematic experience from `public/home.html`. Rewrite
  // (never redirect) so the address bar stays `/`; next-intl is skipped —
  // the static page carries its own `lang`, metadata and canonical.
  // Agrofy (`staticHomeFor` → null) keeps its Next.js home untouched.
  // SITE-I18N: `/en`, `/es` e `/zh-CN` servem as homes localizadas geradas
  // em build (`/home-<locale>.html`), com o mesmo comportamento de rewrite.
  const staticHome = staticHomeFor(site, externalPathname);
  if (staticHome) {
    return NextResponse.rewrite(new URL(staticHome, request.url));
  }

  // SITE-I18N: o mapa de marca opera no path SEM prefixo de locale (senão
  // `/en/agrofy` furaria o isolamento de mundos). O prefixo é devolvido
  // depois, para o next-intl resolver o locale da rota mapeada — EXCETO na
  // rota de bloqueio cross-world: a mutação para caminho com prefixo não é
  // honrada pelo middleware do next-intl (verificado em QA), então o
  // bloqueio usa o caminho sem prefixo e o 404 sai no chrome pt-BR, como já
  // acontece para `/agrofy` sem prefixo.
  const { locale: pathLocale, path: unprefixed } = stripLocalePrefix(externalPathname);
  const mapped = mapPathnameForSite(site, unprefixed);
  const internalPathname =
    pathLocale && mapped !== "/mineracao-cross-world-blocked"
      ? `/${pathLocale}${mapped === "/" ? "" : mapped}`
      : mapped;

  // Rewrite the request's own pathname BEFORE handing off to next-intl's
  // middleware, so its locale-prefixing logic operates on the already-mapped
  // internal route. This is next-intl's documented pattern for composing
  // custom rewrites ahead of `handleI18nRouting` (mutate `request.nextUrl`
  // in place, then call it) — see https://next-intl.dev/docs/routing/middleware.
  if (internalPathname !== externalPathname) {
    request.nextUrl.pathname = internalPathname;
  }

  const response = handleI18nRouting(request);

  // SEO: paths internos não devem competir com os públicos (`/agrofy/*` ≡
  // `/*` no agro). `/mineracao` segue noindex: desde 2026-10-10 ele serve a
  // home corporativa ANTERIOR (link "Website institucional" da nova home
  // estática) — conteúdo legado, alcançável mas não indexável.
  // Decisão de arquitetura: noindex declarativo, NUNCA redirect aqui.
  if (
    (site === "mineracao" && unprefixed === "/mineracao") ||
    (site === "agro" &&
      (externalPathname === "/agrofy" || externalPathname.startsWith("/agrofy/")))
  ) {
    response.headers.set("X-Robots-Tag", "noindex, follow");
  }

  // A página de segurança do AT-10A PRO só existe em português. O next-intl
  // anuncia no header `Link` as alternativas en/es/zh-CN de toda rota, que
  // aqui apontariam para traduções inexistentes. Nesta página o header sai;
  // o canonical em português continua no <head>.
  if (site === "mineracao" && unprefixed === AT10A_PAGES.seguranca.path) {
    response.headers.delete("Link");
  }

  // Persist a `?site=` dev/preview override in a cookie: client-side
  // navigations after the first load don't repeat the query string, so
  // without this the second click would silently fall back to mineração.
  const queryOverride = request.nextUrl.searchParams.get("site");
  const host = request.headers.get("host") ?? request.nextUrl.hostname;
  if (
    (queryOverride === "agro" || queryOverride === "mineracao") &&
    !host.includes("agrofymining") &&
    !host.includes("minefymining")
  ) {
    response.cookies.set(SITE_COOKIE, queryOverride, {
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  return response;
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
