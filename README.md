# ScreensTogether Website

Static landing, support, help, and privacy pages for ScreensTogether.

Production domain:

```text
https://screens-together.luopeike.com
```

## Structure

- Root pages are the canonical English entry points. Legacy `en-US/` paths redirect to them.
- `zh-Hans/`, `zh-Hant/`, `es-ES/`, `fr-FR/`, `de-DE/`, `ja/`, and `ko/` provide localized page paths.
- Pages use Cloudflare Pages clean URLs, for example `/zh-Hans/` and `/zh-Hans/help`, not redirected `.html` URLs.
- Every page includes consistent canonical, Open Graph, JSON-LD, and reciprocal `hreflang` metadata.
- `sitemap.xml` lists 32 canonical landing, help, support, and privacy URLs, with Git-derived modification dates.
- `robots.txt` points crawlers to the sitemap.
- `content/help.json` contains the eight localized setup instructions and questions. Generated HTML is committed and works without JavaScript rendering.
- `content/home.json` owns the eight localized homepage SEO titles, descriptions and visible copy. `scripts/home.mjs` renders the product overview, setup, actual macOS interface, platform roles and native disclosure questions. Keep the video-wall/scrolling-sign positioning consistent with the App metadata without copying hidden keyword lists.
- `content/guides.json` adds English and Simplified Chinese worked examples, pre-playback checks and ordered troubleshooting. Homepage use cases link directly to the relevant Help sections; Help links back to those examples and to support. Keep device counts and playback limitations grounded in the App implementation.
- Every canonical page has eight ordinary HTML language links in its footer, each pointing to the same page type in another language. The header dropdown remains a convenience; the footer links also work without JavaScript. All 32 canonical pages must be reachable from the English homepage through HTML anchors.
- `style/tokens.css` delivers the shared light-theme palette; `style/base.css` owns responsive layouts and accessible controls. The design-system source and design canvas are in the App workspace at `Design/WebsiteSystem/` and `Design/WebsiteRefresh/`.
- `scripts/navigation.js` only handles language selection. Core content, navigation, setup links, and disclosure questions do not depend on JavaScript rendering.
- Generated pages version both stylesheets and the navigation script with content hashes. This prevents returning browsers from combining a new HTML release with cached old styling. Run `npm run sync` after changing these files.
- `images/README.md` records which images are conceptual and which are actual app captures. Screenshots are localized, compressed, and lazy-loaded; the hero has eager priority and explicit dimensions.
- `images/mac-screenshots.json` records the verified native capture date, original/output checksums and actual image dimensions. Run `swift scripts/import-mac-screenshots.swift SOURCE_DIRECTORY YYYY-MM-DD` on macOS to replace all eight controller screenshots before regenerating pages. Image URLs are content-versioned to avoid showing an older interface from cache.
- `llms.txt` is optional agent navigation, not a Google ranking feature. Its summary and permission-recovery guidance are generated from the visible English homepage/help copy, rather than maintained as a separate product description.
- `_redirects` and `_headers` are Cloudflare Pages configuration files; upload them alongside the HTML files.

## Local Check

Use Node.js 22 or newer. Development dependencies are parsers only; the deployed site has no runtime dependency on them:

```sh
npm ci --ignore-scripts
npm run sync
npm test
npm run preview
```

Then open:

```text
http://127.0.0.1:4173/zh-Hans/
```

After deployment, run `npm run test:live`. It verifies all 32 canonical pages return HTTP 200 without redirects, legacy English redirects, sitemap entries, image/link paths, email protection guards, `llms.txt`, and a true 404 for unknown URLs. Check deployment results before submitting the sitemap or requesting indexing in Google Search Console.

Live checks also compare all eight screenshot checksums and sitemap modification dates, reject unintended noindex metadata, and parse Cloudflare's combined robots rules for search crawlers. Network transfers have a bounded retry; content failures are not retried or ignored. When a local HTTP proxy is required, a supporting Node runtime can use `NODE_USE_ENV_PROXY=1 npm run test:live` (verified with Node 26) without changing system network settings.

For a slow connection, `LIVE_TIMEOUT_MS=90000 npm run test:live` extends the
per-transfer deadline without changing content assertions or the three-attempt
limit. The default remains 25000 ms; accepted overrides are 1000-120000 ms.

The content checks verify homepage metadata against the localized source, match application structured data to the visible introduction, and require all eight help questions and answers. They also check worked examples, related-page links and the HTML-only language/navigation graph. Negative fixtures reject stale titles, missing permission-recovery answers, absent language links, missing use cases and removed setup steps. Live checks require Googlebot, Bing, Applebot, Baiduspider and KimiBot access, matching the owner's November 5 Cloudflare change. Training-crawler policies remain zone-owned rather than enforced as a site-content requirement. Do not add conflicting origin rules or change the entire zone for a website-only update.

Do not reset `lastmod` dates just to request recrawling, add fabricated reviews/ratings, or promise frame-perfect synchronization. See `SEO_NOTES.md` for the GSC findings and indexing limitations.
