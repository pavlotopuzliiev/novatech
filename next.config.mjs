import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import createNextIntlPlugin from 'next-intl/plugin';

const projectRoot = dirname(fileURLToPath(import.meta.url));

// Points next-intl at the request config; without it, getRequestConfig is never loaded.
const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Pin the file-tracing root to this project. A stray package-lock.json in a parent
  // directory ($HOME) otherwise makes Next infer the wrong workspace root; pinning it
  // makes the build deterministic regardless of lockfiles outside the project.
  // See nextjs.org/docs/app/api-reference/config/next-config-js/output#caveats.
  outputFileTracingRoot: projectRoot,
  compiler: {
    // styled-components is the LOCKED V1 styling solution (CLAUDE.md rule 2,
    // docs/claude/TECHNICAL_ARCHITECTURE.md §10). The SWC transform is enabled here in Phase 1
    // — before the SSR registry + theme land in Phase 3 (T-010) — so the config
    // never has to be retrofitted. It is a no-op until styled-components code exists.
    styledComponents: {
      displayName: true,
      ssr: true,
    },
  },
  images: {
    // V1 ships placeholder inline-SVG art only; real product photography + an image
    // CDN arrive in V2 (docs/claude/RELEASE_ROADMAP.md §2). No remote image hosts are
    // permitted yet — add entries here (e.g. from NEXT_PUBLIC_IMAGE_CDN) when
    // photography lands.
    remotePatterns: [],
  },
};

export default withNextIntl(nextConfig);
