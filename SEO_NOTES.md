# SEO And Agent Readability

## GSC Findings

The 2026-10-13 inspection of the `https://screens-together.luopeike.com/` URL-prefix property showed a report last updated 2026-10-09: 8 indexed pages and 47 excluded pages. Reasons were 16 redirected pages, 5 alternate pages with canonical tags, 1 not-found URL, and 25 crawled-but-not-indexed URLs. No submitted sitemap was visible in the sitemap report at the initial check.

Excluded redirects and alternate pages are not automatically errors. Legacy `.html` and duplicate English URLs should not become separately indexed pages. The crawled-but-not-indexed list contained both clean URLs and redirected aliases, including the homepage; indexing of desired canonical pages still needs Google reassessment.

The 404 URL was `/cdn-cgi/l/email-protection`, a Cloudflare-managed email-obfuscation endpoint. The fix removes originating synthetic links by guarding the public mailto links with Cloudflare's documented `email_off` comments and disallows crawler access to that endpoint. It does not create a fake content page or redirect every missing URL to the homepage. Historical 404 entries may persist after deployment.

## Changes

- Use clean URLs consistently in canonical, language annotations, navigation, Open Graph, JSON-LD, and sitemap.
- Consolidate duplicate `en-US` paths into the root English pages with permanent redirects. Keep all eight language versions available through 32 canonical URLs.
- Explain the actual iPhone/iPad, native Mac multi-window, and Apple TV roles; add setup steps, troubleshooting, and realistic synchronization limitations in all eight languages.
- Preserve the existing brand update and publish the new app icon assets. Do not claim the App Store release has already been approved.
- Include WebSite, WebPage, SoftwareApplication, and breadcrumb data matching visible content. There are no fabricated reviews or ratings, or promises of FAQ rich results.
- Add a small, maintainable `llms.txt` with official page links. It has a `noindex` header to avoid indexing an auxiliary duplicate summary; agents can still fetch it.
- Validate source pages and deployment using HTML and XML parsers. Do not generate a new sitemap date without a real page change.

## References

- [Google AI search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide): SEO fundamentals still apply. Google does not use `llms.txt` for ranking or visibility, and no special AI markup is required.
- [Canonical URL guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls): align canonical annotations, redirects, and sitemap preferences.
- [Cloudflare clean URLs](https://developers.cloudflare.com/pages/configuration/serving-pages/): HTML files redirect to extension-less paths.
- [Cloudflare email obfuscation](https://developers.cloudflare.com/waf/tools/scrape-shield/email-address-obfuscation/): use `email_off` comments for individual public email links.
- [llms.txt proposal](https://llmstxt.org/): an optional navigation convention, not an indexing guarantee.

## Follow-Up

Successful deployment, a successful sitemap submission, a positive live URL test, and an accepted indexing request are different from actual indexing. Record the observed GSC results rather than claiming all excluded pages have been indexed. Monitor canonical homepage/help URLs after Google recrawls; do not repeatedly request the same URL, submit duplicate aliases, or remove valid canonical pages to clear a report.

## 2026-10-13 Verification

The independent website repository changes were committed and pushed in logical batches: brand icons (`54c635d`), clean URLs and multilingual guidance (`e0c7d7b`), real unknown-path 404 responses (`d044d6d`), and deployed-link validation after Cloudflare consumes email guards (`b3f4df7`). Cloudflare Pages reported successful deployment for the last code revision. The App repository was not committed or changed by this website task.

`npm test` and `npm run test:live` passed. All 32 production canonical pages returned HTTP 200 without redirects and matched their canonical/language annotations. All 10 English aliases permanently redirected to the intended root pages. The deployed sitemap matched the 32 source entries. `llms.txt` returned `text/plain` with `X-Robots-Tag: noindex`, and unknown URLs returned HTTP 404 rather than the homepage. The production public mailto links survived without `/cdn-cgi/l/email-protection` replacements. Repeated generation was idempotent.

Chrome checks covered the default desktop viewport and 390 x 844 mobile viewport. Homepage, questions link, and English/Chinese language switching worked with clean URLs; images loaded, there was no horizontal overflow, and the relevant console checks returned no warnings or errors. Temporary viewport overrides were reset.

GSC live homepage testing at 10:59 Asia/Shanghai reported crawl success, crawling/indexing allowed, and the corrected canonical `https://screens-together.luopeike.com/`. One homepage indexing request was accepted. This is not evidence that it has already been indexed.

The sitemap submission was accepted, but its report still showed `Could not fetch`, unknown type, and 0 discovered pages. It was retried once after deployment and live checks; repeated submissions were not continued. GSC's separate live test of `sitemap.xml` at 11:02:44 reported successful crawling. Public normal and Googlebot-user-agent HTTP checks returned 200 with `application/xml`, and HTML/XML parser validation passed. The mismatch between the sitemap report and successful live fetch remains unresolved; processing delay is a possibility, not a confirmed cause. Recheck this report after Google processes the submission, and investigate host/CDN logs if it persists. Do not report the sitemap as successfully read or all 47 excluded URLs as fixed/indexed.

## 2026-10-30 GSC Recheck

Chrome inspection found the latest indexing notification dated October 22: "Alternate page with proper canonical tag" for submitted sitemap pages. The aggregate report, last updated October 23, showed 4 indexed and 60 excluded URLs: 17 redirects, 5 alternate/canonical URLs, 1 not-found URL, 28 crawled-but-not-indexed and 9 discovered-but-not-indexed. These totals include legacy aliases and are not 60 failed canonical pages. The 404 example was the historical `/cdn-cgi/l/email-protection` endpoint, last crawled July 27; no fake page or homepage redirect is needed.

The sitemap report now shows **Success**, last read October 30, with all **32** canonical pages discovered. This supersedes the October 13 could-not-fetch snapshot. The existing sitemap URL is unchanged; do not delete and resubmit a successful sitemap to clear historical exclusions.

URL Inspection still showed the homepage as crawled-but-not-indexed (last crawled October 13) and `/help` as an alternate page based on an August 20 crawl with the former `.html` canonical. Google's live mobile tests on October 30 at 11:23 and 11:25 Asia/Shanghai successfully fetched both updated pages, allowed crawling/indexing, and reported the correct clean self-canonical URLs. One request per updated page was accepted into the priority crawl queue. Neither the live test nor an accepted request establishes actual indexing; the remaining indexing decision is still pending.

The website refresh replaces all eight obsolete Mac controller screenshots with the verified October 25 build-15 captures, corrects the Mac toolbar and iPhone/iPad playback-navigation guidance in all eight languages, and aligns `llms.txt` with those visible instructions. Image checksums and real dimensions are validated, image URLs are content-versioned, and modified generated documents receive Git-derived sitemap dates. No URLs were added, no release availability was invented, and `llms.txt` remains optional agent navigation with its existing noindex header.

## 2026-10-31 Publishing Recheck

Cloudflare confirmed production deployment `f8ba453b-8f0d-4be2-88f1-4aa6d26a8dda` for commit `65497d3`, status `success`, on October 30. The custom production domain visibly served the new native controller capture; Chinese-to-English language selection loaded the canonical English homepage. Chrome checks covered the desktop page and a 390 x 844 mobile viewport, including scrolling to the screenshot and opening the corrected Mac setup instructions. The mobile capture loaded at its original 1052 x 804 pixel ratio, with no horizontal overflow. Device emulation was disabled and the owned local preview server was stopped afterwards.

GSC was checked again on October 31: the existing `/sitemap.xml` remains successful, with 32 discovered pages and a last-read date of October 30. It was not deleted or repeatedly resubmitted. This does not establish that Google has indexed the pages or processed the newest sitemap modification dates.

The production robots response contains Cloudflare-managed policy text before the unchanged origin rules. The validator now parses the combined response instead of requiring byte identity, checking that Googlebot, bingbot and Applebot can access the canonical pages and screenshot assets, and that the configured sitemap is present. A negative test rejects a Googlebot root block. Existing training-crawler restrictions were not relaxed. Reference: [Cloudflare managed robots.txt](https://developers.cloudflare.com/bots/additional-configurations/managed-robots-txt/).

Live verification retries only failed network transfers, at most three times with a fresh timeout per attempt. Response bodies are fully downloaded before assertions; HTTP errors, canonical mismatches, unexpected noindex headers, stale screenshot checksums and sitemap date mismatches still fail. Local proxy/TLS interruptions occurred during verification and are not themselves evidence of a Googlebot or origin outage. A separate complete HTTP/1.1 download of the previously interrupted German screenshot matched the local SHA-256 exactly.

## 2026-11-05 Bing Submission

The existing `https://screens-together.luopeike.com/` property was accessible in
the signed-in Bing Webmaster Tools account. Its sitemap list was empty.
`https://screens-together.luopeike.com/sitemap.xml` was submitted once, then
independently reread in a new tab. The report showed one known sitemap, status
**Processing**, zero errors, zero warnings and zero discovered URLs. Bing displayed
the submission date as `11/4/2026`; this observation was made November 5 in
Asia/Shanghai. The public sitemap returned HTTP 200 with `application/xml`.

This confirms accepted submission, not successful crawling or indexing. Wait for
Bing's processing result before investigating discovery counts; do not repeatedly
submit the same sitemap. No new account permissions, verification-file deployment,
website-content changes or IndexNow configuration were needed for this submission.

## 2026-11-05 App Metadata Alignment

With the user's approval, the website now follows the App metadata submitted with version 1.2.1: video walls, scrolling text and event signage across all eight languages. Homepage titles/descriptions and visible introductions have an explicit source in `content/home.json`; brand headings remain `Screens Together`. Page and application structured data use the generated visible content, retain the same entity IDs and free offer, and link the application entity to its existing App Store listing. No pending app version is presented as publicly released, and no hidden App Store keyword list, fabricated rating or synchronization guarantee was added.

The help pages retain their five existing questions and add three concrete topics in every language: event/exhibition use cases, Apple TV's dependence on a host, and restoring denied local-network access. The English introduction and recovery answer also feed `llms.txt`, preventing a separate agent summary from drifting from the public pages. The file remains optional navigation with the existing noindex header; it is not a Google ranking or AI-search indexing requirement. Reference: [Google's generative AI search guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide).

All 32 canonical URLs, reciprocal language groups, English redirects, support/privacy content, verification files and image assets are preserved. Only the 16 changed canonical homepage/help pages receive a new sitemap modification date; unchanged support/privacy dates are retained. The successful sitemap addresses are unchanged and were not deleted or repeatedly resubmitted in either webmaster service.

Local parser checks passed, including new negative fixtures for an outdated homepage title and a missing permission-recovery answer. Repeated generation was content-idempotent. Native Chrome was driven with a temporary Playwright-core installation because the Browser plugin was not available; no project/browser dependency was added. All eight languages passed at 1440 x 1000 and 390 x 844: page identity, rendered text, loaded hero/native screenshots, FAQ open/close, help navigation, bottom-of-help recovery content, language switching, no horizontal overflow and no browser console/page errors. Screenshots were reviewed, and short Chinese overview labels were tightened to remove orphaned-character wrapping. Temporary QA scripts and captures are outside the website repository.

Crawler policy assessment: production `robots.txt` contains Cloudflare-managed directives ahead of the origin file, including restrictions for Baiduspider, KimiBot and training crawlers. API inspection of this Pages project works, but the zone Bot Management read returned an authorization error. No crawler setting, account permission, firewall rule or global training restriction was changed, and no conflicting origin allow rule was added. Baidu/Kimi access has not been opened by this content release. Any later change needs a separate decision about the intended services and website-scoped versus zone-wide impact. Reference: [Cloudflare managed robots policies](https://developers.cloudflare.com/bots/additional-configurations/managed-robots-txt/).

Cloudflare confirmed production deployment `6dbfde08-08b2-4875-a381-9abee973e374` for content revision `a949ba0d83e9e7e18af33d2fdcc3b5a1a4d692d9`, status `success`, at 20:26:20 Asia/Shanghai. The custom production domain is included in the deployment aliases. The independent website repository was pushed; no App source, store submission or other project was changed by this website work.

The complete production check subsequently passed with the normal 25000 ms deadline and existing bounded retries: all 32 canonical pages returned 200 with the expected content and metadata, all 10 aliases redirected correctly, all eight native screenshot SHA-256 values matched source, sitemap URLs/dates matched, `llms.txt` matched its generated source and retained noindex, expected search crawlers remained allowed, the checked training crawlers remained disallowed, mail links were preserved and unknown paths returned 404. Earlier image-transfer failures and broader headless/headed production browser runs had timeouts/decoding errors, so they are retained as failure evidence rather than reported as passing attempts. The exact production German flow was rerun successfully at both viewport sizes, including the image, disclosure, permission-recovery answer and language switch, with no console/page errors. The eight-language, sixteen-combination browser result above is the local-preview acceptance, not a claim that every production browser run succeeded. No origin image corruption was established: all eight complete screenshot downloads matched their expected hashes, and no cache purge, image replacement or global proxy-setting change was made.

For slow verification environments, the live script now accepts a bounded `LIVE_TIMEOUT_MS` override without removing any status/content/checksum assertions or increasing the three-attempt limit. Its default remains 25000 ms; the complete successful run above did not require an override. The redundant extended-deadline run was stopped after that normal run completed. No TLS verification, image assertion or failed UI flow was disabled. QA scripts, screenshots, detailed logs and deployment receipts remain in `/tmp/screens-together-seo-qa-20261105/`, outside committed source.

No webmaster submission was repeated, and this deployment is not evidence of indexing, ranking improvement or AI citation visibility. Those outcomes still require later observation in the relevant services.

## 2026-11-09 Indexing Follow-Up

The signed-in GSC report, updated November 6, showed four indexed URLs overall and three indexed canonical URLs from the 32-URL sitemap. The remaining sitemap URLs were 19 crawled-but-not-indexed, nine discovered-but-not-indexed and one alternate/canonical URL. The sitemap remained successful with 32 discovered pages and an October 30 last-read date. The English homepage had been crawled successfully on October 30 with crawling/indexing allowed and a matching self-canonical; the Simplified Chinese homepage had no ordinary crawl recorded. Google's live mobile tests on November 9 successfully fetched both homepages and allowed indexing. The English Help inspection still reflected an August crawl and its former `.html` canonical. These are observations of slow recrawling and indexing decisions, not proof of a penalty or a particular content-quality diagnosis.

Manual actions and Security Issues both reported no detected problems. The crawl report, updated November 7, showed 177 requests over the previous 90 days, a 132 ms average response and no host-availability problems. Some local bulk HTTP transfers had TLS timeouts; those were not treated as Googlebot failures or hidden as passing checks.

With the user's approval, every canonical page now includes visible HTML language links to the corresponding page in all eight languages, while retaining the existing header selector. All 32 canonical pages are reachable from the English homepage through ordinary HTML anchors. English and Simplified Chinese homepages link to practical scrolling-sign, video-wall and Mac multi-window instructions. Their Help pages add worked examples, a pre-playback checklist, screen-count distinctions, configuration-limit caveats, ordered troubleshooting and related-page links. The content comes from `content/guides.json`; privacy/support body copy, canonical paths, redirects, media and App Store availability claims are unchanged.

The sitemap still has exactly 32 canonical URLs. All pages receive a real modification date because the shared language navigation and its versioned stylesheet changed; the four priority pages also have substantive content changes. No date-only refresh, extra low-value page, fabricated rating or indexing guarantee was added. Existing `llms.txt` remains optional navigation and does not need a separate copy of the new guides.

The owner changed Cloudflare crawler policies to Allow on November 5 after the previous content release. Current production robots rules no longer contain the managed Baiduspider/KimiBot blocks. The site validator now checks their intended access alongside Googlebot, Bing and Applebot, and no longer incorrectly requires the former training-crawler restrictions. Training policies remain a separate Cloudflare decision. No zone setting or origin robots rule was changed by this implementation.

Local parser/graph checks and repeated generation passed. Added negative fixtures reject non-crawlable language links, missing use-case content and missing worked-example steps. Temporary Chrome/Playwright checks passed 18 responsive flows: all eight languages at 1440 x 1000 and 390 x 844, plus the two priority languages at 320 x 740. The checks include page identity, loaded images, console health, case-to-guide and return navigation, checklist/troubleshooting anchors, related support links and footer geometry. All 32 canonical pages also passed language switching with JavaScript disabled. Screenshots include the page tops, use cases, worked examples, checklist, lower troubleshooting content and footer. The installed Browser connection reported `The browser access host is unavailable`; the temporary Playwright tooling did not change project dependencies. QA artifacts remain outside source at `/tmp/screens-together-gsc-qa-20261109/`.

Publishing and live verification are separate from Google indexing. Do not reset a successful sitemap or request all 32 URLs repeatedly; observe the important homepage/Help URLs after Google processes the actual changes.
