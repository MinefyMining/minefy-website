import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        // Endereço curto da página de segurança de produto. Com um só
        // produto, leva direto à página do AT-10A PRO. Temporário (307): vira
        // índice quando houver mais produtos. Vale só nos hosts da Minefy
        // (o Next ancora a regex do host com ^...$).
        source: "/seguranca",
        has: [{ type: "host", value: "(www\\.)?minefymining\\.com" }],
        destination: "/seguranca/at-10a-pro",
        permanent: false,
      },
    ];
  },
  async headers() {
    return [
      {
        // Static home bundle (public/assets/optimized/*): every file name
        // carries a content hash (see the bundle's PERFORMANCE.md), so a
        // long immutable cache is safe — a new asset is a new URL. Mirrors
        // the bundle's own `_headers` rule (Cloudflare format, not read by
        // Vercel), made PUBLIC because the site is public.
        source: "/assets/optimized/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
