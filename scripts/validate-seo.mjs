import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { XMLParser, XMLValidator } from 'fast-xml-parser';
import { parse } from 'parse5';
import robotsParser from 'robots-parser';
import { root, origin, locales, pages, read, source, route, canonicalPath, document, walk, attr, find, text, setText } from './site.mjs';

const sitemap = read('sitemap.xml');
assert.equal(XMLValidator.validate(sitemap), true);
const urls = new XMLParser({ ignoreAttributes: false }).parse(sitemap).urlset.url;
const expected = locales.flatMap(locale => pages.map(page => origin + route(locale, page)));
assert.equal(urls.length, 32);
assert.deepEqual([...urls.map(item => item.loc)].sort(), [...expected].sort());
const routes = new Set(expected.map(url => new URL(url).pathname));
const captures = JSON.parse(read('images/mac-screenshots.json'));
const homeCopy = JSON.parse(read('content/home.json'));
const helpCopy = JSON.parse(read('content/help.json'));
const guideCopy = JSON.parse(read('content/guides.json'));
assert.deepEqual(Object.keys(guideCopy).sort(), [...locales].sort(), 'guides.json must cover all 8 locales');
assert.deepEqual(Object.keys(captures).sort(), [...locales].sort());
for (const [locale, capture] of Object.entries(captures)) {
  assert.equal(capture.file, `images/mac-${locale}.jpg`);
  assert.match(capture.capturedOn, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(capture.capturedOn <= new Date().toISOString().slice(0, 10));
  assert.match(capture.sourceSHA256, /^[a-f0-9]{64}$/);
  assert.equal(createHash('sha256').update(fs.readFileSync(path.join(root, capture.file))).digest('hex'), capture.sha256);
  assert.ok(capture.width > 700 && capture.height > 500);
}
const isPage = pathname => routes.has(pathname);
function checkRobots(contents) {
  const rules = robotsParser(origin + '/robots.txt', contents);
  assert.ok(rules.getSitemaps().includes(origin + '/sitemap.xml'), 'Missing sitemap in robots.txt');
  for (const agent of ['Googlebot', 'bingbot', 'Applebot', 'Baiduspider', 'KimiBot']) {
    for (const url of [...expected, ...Object.values(captures).map(capture => origin + '/' + capture.file)]) {
      assert.equal(rules.isAllowed(url, agent), true, `${agent} blocked: ${url}`);
    }
  }
  assert.equal(rules.isAllowed(origin + '/cdn-cgi/l/email-protection', 'Googlebot'), false);
}
checkRobots(read('robots.txt'));
checkRobots('User-agent: GPTBot\nDisallow: /\n\n' + read('robots.txt'));
assert.throws(() => checkRobots(read('robots.txt') + '\nUser-agent: Googlebot\nDisallow: /\n'), /Googlebot blocked/);
for (const agent of ['Baiduspider', 'KimiBot']) {
  assert.throws(() => checkRobots(read('robots.txt') + `\nUser-agent: ${agent}\nDisallow: /\n`), new RegExp(`${agent} blocked`));
}
function check(doc, url, alias = false, live = false) {
  const nodes = walk(doc);
  const canonicals = nodes.filter(node => node.tagName === 'link' && attr(node, 'rel') === 'canonical');
  assert.equal(canonicals.length, 1, url);
  assert.equal(attr(canonicals[0], 'href'), url);
  assert.equal(attr(find(doc, 'meta', 'property', 'og:url'), 'content'), url);
  assert.ok(text(find(doc, 'title')).length > 5, url);
  assert.ok(attr(find(doc, 'meta', 'name', 'description'), 'content').length > 30, url);
  assert.ok(!/noindex/i.test(attr(find(doc, 'meta', 'name', 'robots') || {}, 'content') || ''), `${url}: canonical page must be indexable`);
  assert.equal(nodes.filter(node => node.tagName === 'h1').length, 1, url);
  assert.ok(nodes.find(node => attr(node, 'id') === 'main-content'), `${url}: skip link target`);
  assert.equal(attr(find(doc, 'a', 'class', 'skip-link'), 'href'), '#main-content');
  for (const file of ['style/base.css','style/tokens.css','scripts/navigation.js']) {
    const hash = createHash('sha256').update(read(file)).digest('hex').slice(0,12);
    assert.ok(nodes.some(node => attr(node, file.endsWith('.js') ? 'src' : 'href') === `/${file}?v=${hash}`), `${url}: stale asset version ${file}`);
  }
  assert.equal(attr(find(doc, 'select'), 'onchange'), undefined);
  const ids = nodes.map(node => attr(node, 'id')).filter(Boolean);
  assert.equal(ids.length, new Set(ids).size, `${url}: duplicate IDs`);
  const alternates = nodes.filter(node => node.tagName === 'link' && attr(node, 'hreflang'));
  assert.equal(alternates.length, 10, url);
  const languageMap = { en: 'en', 'en-US': 'en', 'zh-CN': 'zh-Hans', 'zh-TW': 'zh-Hant', 'es-ES': 'es-ES', 'fr-FR': 'fr-FR', 'de-DE': 'de-DE', ja: 'ja', ko: 'ko', 'x-default': 'en' };
  const page = new URL(url).pathname.endsWith('/') ? 'index.html' : new URL(url).pathname.split('/').at(-1) + '.html';
  const locale = new URL(url).pathname.split('/').filter(Boolean).find(piece => locales.includes(piece)) || 'en';
  const guide = guideCopy[locale];
  const languageNav = find(doc, 'nav', 'class', 'language-links');
  assert.ok(languageNav, `${url}: missing crawlable language navigation`);
  const languageAnchors = walk(languageNav).filter(node => node.tagName === 'a');
  assert.equal(languageAnchors.length, locales.length, `${url}: missing crawlable language link`);
  assert.deepEqual(languageAnchors.map(node => attr(node, 'href')).sort(), locales.map(language => route(language, page)).sort(), `${url}: missing crawlable language link or wrong page type`);
  assert.ok(languageAnchors.every(node => text(node).trim().length > 0), `${url}: unnamed language link`);
  const currentLanguage = languageAnchors.filter(node => attr(node, 'aria-current') === 'page');
  assert.equal(currentLanguage.length, 1);
  assert.equal(new URL(attr(currentLanguage[0], 'href'), origin).href, url);
  assert.equal(new Set(alternates.map(node => attr(node, 'hreflang'))).size, 10);
  for (const link of alternates) assert.equal(attr(link, 'href'), origin + route(languageMap[attr(link, 'hreflang')], page), `${url}: mismatched reciprocal language group`);
  assert.equal(attr(alternates.find(node => attr(node, 'hreflang') === 'x-default'), 'href'), origin + '/' + new URL(url).pathname.split('/').filter(Boolean).filter(piece => !locales.includes(piece)).join('/'));
  const graphs = nodes.filter(node => node.tagName === 'script' && attr(node, 'type') === 'application/ld+json');
  assert.equal(graphs.length, 1, url);
  const schema = JSON.parse(text(graphs[0]));
  assert.equal(schema['@context'], 'https://schema.org');
  const webpage = schema['@graph'].find(item => item['@type'] === 'WebPage');
  assert.equal(webpage.url, url);
  assert.equal(webpage['@id'], url + '#webpage');
  assert.ok(!JSON.stringify(schema).includes('aggregateRating'), 'Do not fabricate ratings');
  for (const node of nodes) {
    for (const field of ['href', 'src', 'value']) {
      const value = attr(node, field);
      if (!value || value.startsWith('mailto:')) continue;
      const link = new URL(value, url);
      if (link.origin !== origin) continue;
      assert.equal(link.pathname, canonicalPath(link.pathname), `${url}: redirected internal link ${value}`);
      assert.ok(!link.pathname.startsWith('/cdn-cgi/'), `${url}: Cloudflare email URL`);
      assert.ok(isPage(link.pathname) || fs.existsSync(path.join(root, link.pathname)), `${url}: missing ${value}`);
      if (link.hash && isPage(link.pathname)) {
        const match = expected.find(candidate => new URL(candidate).pathname === link.pathname);
        const index = expected.indexOf(match);
        const target = document(source(locales[Math.floor(index / pages.length)], pages[index % pages.length]));
        assert.ok(walk(target).some(node => attr(node, 'id') === decodeURIComponent(link.hash.slice(1))), `${url}: missing anchor ${value}`);
      }
    }
    if (!live && node.tagName === 'a' && attr(node, 'href')?.startsWith('mailto:')) {
      const siblings = node.parentNode.childNodes;
      const index = siblings.indexOf(node);
      assert.equal(siblings[index - 1].data, 'email_off');
      assert.equal(siblings[index + 1].data, '/email_off');
    }
  }
  if (new URL(url).pathname.endsWith('/help')) {
    assert.ok(find(doc, 'section', 'id', 'mac'));
    assert.ok(find(doc, 'section', 'id', 'apple-tv'));
    const questions = find(doc, 'section', 'id', 'questions');
    assert.equal(helpCopy[locale].faq.length, 8);
    assert.equal(walk(questions).filter(node => node.tagName === 'h3').length, 8);
    for (const [question, answer] of helpCopy[locale].faq) {
      assert.ok(text(questions).includes(question), `${url}: missing question`);
      assert.ok(text(questions).includes(answer), `${url}: missing answer`);
    }
    if (guide) {
      const examples = find(doc, 'section', 'id', 'examples');
      assert.ok(examples, `${url}: missing practical examples`);
      for (const item of guide.cases.filter(item => item.steps)) {
        const example = find(examples, 'article', 'id', item.id);
        assert.ok(example, `${url}: missing worked example ${item.id}`);
        for (const value of [item.title, item.overview, ...item.steps, item.result]) assert.ok(text(example).includes(value), `${url}: missing worked-example content`);
      }
      const checklist = find(doc, 'section', 'id', 'before-playback');
      assert.ok(checklist, `${url}: missing playback checklist`);
      for (const item of [...guide.checklist, guide.limits]) assert.ok(text(checklist).includes(item), `${url}: missing playback check`);
      const troubleshooting = find(doc, 'section', 'id', 'troubleshooting');
      assert.ok(troubleshooting, `${url}: missing troubleshooting`);
      for (const item of guide.troubleshooting) for (const value of [item.title, ...item.checks]) assert.ok(text(troubleshooting).includes(value), `${url}: missing troubleshooting content`);
      const related = find(doc, 'nav', 'class', 'related-guides');
      assert.ok(related, `${url}: missing related-page links`);
      assert.deepEqual(walk(related).filter(node => node.tagName === 'a').map(node => attr(node, 'href')), [route(locale, 'index.html') + '#use-cases', route(locale, 'support.html')]);
      const download = find(doc, 'div', 'class', 'download-strip');
      assert.equal(text(find(download, 'strong')), guide.downloadTitle);
      assert.equal(text(find(download, 'p')), guide.downloadText);
    }
  }
  if (!alias) assert.ok(routes.has(new URL(url).pathname));
  if (new URL(url).pathname.endsWith('/')) {
    const locale = new URL(url).pathname.split('/').filter(Boolean)[0] || 'en';
    const home = homeCopy[locale];
    assert.equal(text(find(doc, 'title')), home.seoTitle, `${url}: stale homepage title`);
    assert.equal(attr(find(doc, 'meta', 'property', 'og:title'), 'content'), home.seoTitle);
    assert.equal(attr(find(doc, 'meta', 'name', 'description'), 'content'), home.seoDescription);
    assert.equal(attr(find(doc, 'meta', 'property', 'og:description'), 'content'), home.seoDescription);
    assert.equal(text(find(doc, 'h1')), 'Screens Together');
    assert.equal(text(find(doc, 'p', 'class', 'lead')), home.intro);
    const app = schema['@graph'].find(item => item['@type'] === 'SoftwareApplication');
    assert.equal(app.description, home.intro, `${url}: structured data differs from visible description`);
    assert.equal(app.sameAs, 'https://apps.apple.com/app/id6673916351');
    const capture = captures[locale];
    const image = walk(find(doc, 'figure', 'class', 'product-shot')).find(node => node.tagName === 'img');
    assert.equal(attr(image, 'src'), `/${capture.file}?v=${capture.sha256.slice(0,12)}`);
    assert.equal(Number(attr(image, 'width')), capture.width);
    assert.equal(Number(attr(image, 'height')), capture.height);
    assert.equal(nodes.filter(node => node.tagName === 'details').length, 3);
    assert.equal(nodes.filter(node => node.tagName === 'summary').length, 3);
    for (const image of nodes.filter(node => node.tagName === 'img')) {
      assert.ok(Number(attr(image, 'width')) > 0 && Number(attr(image, 'height')) > 0, `${url}: image dimensions`);
    }
    assert.equal(attr(find(doc, 'img', 'class', 'hero-art'), 'fetchpriority'), 'high');
    assert.equal(attr(find(doc, 'img', 'loading', 'lazy'), 'decoding'), 'async');
    if (guide) {
      const cases = find(doc, 'section', 'id', 'use-cases');
      assert.ok(cases, `${url}: missing product use cases`);
      assert.equal(walk(cases).filter(node => node.tagName === 'article').length, guide.cases.length);
      for (const item of guide.cases) {
        assert.ok(text(cases).includes(item.title) && text(cases).includes(item.overview), `${url}: missing use-case content`);
        assert.ok(walk(cases).some(node => node.tagName === 'a' && attr(node, 'href') === route(locale, 'help.html') + '#' + item.id), `${url}: missing use-case guide link`);
        const cppAnchor = walk(cases).find(node => node.tagName === 'a' && attr(node, 'data-cpp-link') === item.id);
        assert.ok(cppAnchor, `${url}: missing CPP attribution link for ${item.id}`);
        const cppHref = attr(cppAnchor, 'href') || '';
        assert.ok(cppHref.includes('ppid=') && cppHref.includes('ct='), `${url}: CPP link missing ppid/ct for ${item.id}`);
      }
    }
  }
}

const staleTitle = document('index.html');
setText(find(staleTitle, 'title'), 'Outdated product title');
assert.throws(() => check(staleTitle, origin + '/'), /stale homepage title/);
const missingAnswer = document('help.html');
const answers = walk(find(missingAnswer, 'section', 'id', 'questions')).filter(node => node.tagName === 'p');
setText(answers.at(-1), '');
assert.throws(() => check(missingAnswer, origin + '/help'), /missing answer/);
const missingLanguageLink = document('index.html');
const languageLink = find(find(missingLanguageLink, 'nav', 'class', 'language-links'), 'a');
languageLink.attrs = languageLink.attrs.filter(item => item.name !== 'href');
assert.throws(() => check(missingLanguageLink, origin + '/'), /missing crawlable language link/);
const missingUseCase = document('index.html');
setText(find(find(missingUseCase, 'div', 'class', 'case-list'), 'p'), '');
assert.throws(() => check(missingUseCase, origin + '/'), /missing use-case content/);
const missingGuideStep = document('help.html');
setText(find(find(missingGuideStep, 'article', 'id', 'text-sign'), 'li'), '');
assert.throws(() => check(missingGuideStep, origin + '/help'), /missing worked-example content/);

for (const locale of [...locales, 'en-US']) for (const page of pages) check(document(source(locale, page)), origin + route(locale, page), locale === 'en-US');
const reachable = new Set(['/']);
const pending = ['/'];
while (pending.length) {
  const pathname = pending.shift();
  const index = expected.indexOf(origin + pathname);
  const doc = document(source(locales[Math.floor(index / pages.length)], pages[index % pages.length]));
  for (const link of walk(doc).filter(node => node.tagName === 'a' && attr(node, 'href'))) {
    const target = new URL(attr(link, 'href'), origin + pathname);
    if (target.origin === origin && routes.has(target.pathname) && !reachable.has(target.pathname)) {
      reachable.add(target.pathname);
      pending.push(target.pathname);
    }
  }
}
assert.deepEqual([...reachable].sort(), [...routes].sort(), 'Canonical pages must be reachable from home through HTML links');
for (const item of urls) {
  assert.match(item.lastmod, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(item.lastmod <= new Date().toISOString().slice(0, 10), 'Future lastmod');
}
const redirects = read('_redirects').split('\n').filter(line => line && !line.startsWith('#')).map(line => line.split(/\s+/));
assert.equal(redirects.length, 10);
for (const [from, to, code] of redirects) {
  assert.ok(from.startsWith('/en-US'));
  assert.ok(routes.has(to));
  assert.equal(code, '301');
  assert.notEqual(from, to);
}
assert.ok(read('robots.txt').includes('Disallow: /cdn-cgi/l/email-protection'));
assert.ok(attr(find(document('404.html'), 'meta', 'name', 'robots'), 'content').includes('noindex'));
assert.ok(read('_headers').includes('X-Robots-Tag: noindex'));
assert.equal((read('llms.txt').match(/https:\/\/screens-together\.luopeike\.com/g) || []).length, 32);
assert.ok(read('llms.txt').includes(`> ${homeCopy.en.intro}`), 'Agent summary differs from visible product introduction');
assert.ok(read('llms.txt').includes(helpCopy.en.faq.at(-1)[1]), 'Agent recovery guidance differs from help page');
console.log('PASS: 36 source pages, 32 canonical URLs reachable through HTML links, reciprocal language groups, practical guides, valid structured data, email guards, and English redirects.');

if (process.argv.includes('--live')) {
  const liveTimeout = Number(process.env.LIVE_TIMEOUT_MS || 25000);
  assert.ok(Number.isInteger(liveTimeout) && liveTimeout >= 1000 && liveTimeout <= 120000, 'LIVE_TIMEOUT_MS must be between 1000 and 120000');
  const fetchLive = async (url, options = {}) => {
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const response = await fetch(url, { ...options, signal: AbortSignal.timeout(liveTimeout) });
        const body = response.body ? await response.arrayBuffer() : null;
        return new Response(body, { status: response.status, statusText: response.statusText, headers: response.headers });
      } catch (error) {
        if (attempt === 3) throw new Error(`Live fetch failed: ${url}`, { cause: error });
        console.warn(`Retrying network request (${attempt}/3): ${url} (${error.cause?.code || error.name})`);
      }
    }
  };
  for (const url of expected) {
    const response = await fetchLive(url, { redirect: 'manual' });
    assert.equal(response.status, 200, `${url}: must return 200 without redirects`);
    assert.ok(response.headers.get('content-type').includes('text/html'));
    assert.ok(!/noindex/i.test(response.headers.get('x-robots-tag') || ''), `${url}: unexpected noindex header`);
    // Cloudflare consumes email_off comments; verify the surviving links, not comments.
    check(parse(await response.text()), url, false, true);
    console.log(`LIVE 200: ${new URL(url).pathname}`);
  }
  for (const [from, to] of redirects) {
    const response = await fetchLive(origin + from, { redirect: 'manual' });
    assert.ok([301, 308].includes(response.status), `Missing redirect ${from}`);
    assert.equal(new URL(response.headers.get('location'), origin).pathname, to);
  }
  for (const capture of Object.values(captures)) {
    const response = await fetchLive(`${origin}/${capture.file}?v=${capture.sha256.slice(0,12)}`);
    assert.equal(response.status, 200, capture.file);
    assert.ok(response.headers.get('content-type').includes('image/jpeg'));
    assert.equal(createHash('sha256').update(Buffer.from(await response.arrayBuffer())).digest('hex'), capture.sha256, `Stale deployed capture: ${capture.file}`);
    console.log(`LIVE screenshot SHA256: ${capture.file}`);
  }
  const liveMap = await fetchLive(origin + '/sitemap.xml');
  assert.equal(liveMap.status, 200);
  assert.ok(liveMap.headers.get('content-type').includes('xml'));
  assert.deepEqual(new XMLParser().parse(await liveMap.text()).urlset.url, urls, 'Deployed sitemap URLs and dates must match source');
  const robots = await fetchLive(origin + '/robots.txt');
  assert.equal(robots.status, 200);
  const robotsText = await robots.text();
  // Cloudflare prepends managed bot policies; keep them and validate the combined rules.
  assert.ok(robotsText.endsWith(read('robots.txt')), 'Deployed origin robots.txt rules changed');
  checkRobots(robotsText);
  // The owner allowed Baidu/Kimi on November 5; training policy is managed in Cloudflare, not by this site.
  const llms = await fetchLive(origin + '/llms.txt');
  assert.equal(llms.status, 200);
  assert.ok(llms.headers.get('content-type').includes('text/plain'));
  assert.equal(await llms.text(), read('llms.txt'));
  assert.ok(llms.headers.get('x-robots-tag').includes('noindex'));
  const missing = await fetchLive(origin + '/not-a-real-screenstogether-page', { redirect: 'manual' });
  assert.equal(missing.status, 404, 'Unknown routes must not be soft 404 homepages');
  console.log('PASS: all live canonical pages, screenshot checksums, redirects, sitemap URLs/dates, robots.txt, llms.txt, email guards, and true 404 responses.');
}
