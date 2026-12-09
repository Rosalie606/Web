import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';

const origin = 'https://roscorex.com';
const routes = ['/', '/ev-charging/', '/mdi-molded-pallet/'];
const dist = 'dist';
const baseline = process.argv[2];
const isCrawlFile = (name) => name === 'robots.txt' || name === 'sitemap.xml';

function visibleHtml(html) {
  return html
    .replace(/^[ \t]*<meta (?:name="(?:description|twitter:[^"]+)"|property="og:[^"]+")[^>]*>\r?\n/gm, '')
    .replace(/^[ \t]*<script type="application\/ld\+json">[^\n]*<\/script>\r?\n/gm, '');
}

async function fileHashes(directory, prefix = '') {
  const entries = await readdir(join(directory, prefix), { withFileTypes: true });
  const hashes = await Promise.all(entries.map(async (entry) => {
    const name = prefix + entry.name;
    if (entry.isDirectory()) return fileHashes(directory, name + '/');
    if (name.endsWith('.html') || isCrawlFile(name)) return [];
    const content = await readFile(join(directory, name));
    return [[name, createHash('sha256').update(content).digest('hex')]];
  }));
  return hashes.flat().sort(([a], [b]) => a.localeCompare(b));
}

async function checkAsset(value, route) {
  const url = new URL(value, origin + route);
  if (url.origin !== origin) return;
  const file = join(dist, decodeURIComponent(url.pathname).slice(1));
  const info = await stat(file).catch(() => null);
  assert(info?.isFile() && info.size > 0, `${route}: missing or empty asset ${url.pathname}`);
}

const robots = await readFile(join(dist, 'robots.txt'), 'utf8');
assert.match(robots, /^User-agent:\s*\*\s*\r?\nAllow:\s*\/\s*$/im, 'robots.txt: expected public crawl rule');
assert.match(robots, /^Sitemap:\s*https:\/\/roscorex\.com\/sitemap\.xml\s*$/im, 'robots.txt: missing canonical sitemap');

const sitemap = await readFile(join(dist, 'sitemap.xml'), 'utf8');
assert.match(sitemap, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">[\s\S]*<\/urlset>/, 'sitemap.xml: invalid root');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);
assert.deepEqual(urls.sort(), routes.map((route) => origin + route).sort(), 'sitemap.xml: incorrect canonical URLs');

const titles = new Set();
const descriptions = new Set();
for (const route of routes) {
  const file = join(route.slice(1), 'index.html');
  const html = await readFile(join(dist, file), 'utf8');
  const body = html.match(/<body>([\s\S]+)<\/body>/)?.[1] ?? '';
  const h1 = [...body.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
  assert(h1.length === 1 && h1[0][1].replace(/<[^>]+>/g, '').trim(), `${route}: expected one nonempty main heading`);
  for (const target of routes.slice(1)) {
    assert(body.includes(`href="${target}"`), `${route}: missing product link to ${target}`);
  }
  const title = [...html.matchAll(/<title>([^<]+)<\/title>/g)];
  assert(title.length === 1 && title[0][1].trim() && !titles.has(title[0][1]), `${route}: missing or duplicate title`);
  titles.add(title[0][1]);
  const description = [...html.matchAll(/<meta name="description" content="([^"]+)">/g)];
  assert(description.length === 1 && description[0][1].trim() && !descriptions.has(description[0][1]), `${route}: missing or duplicate description`);
  descriptions.add(description[0][1]);
  const canonical = [...html.matchAll(/<link rel="canonical" href="([^"]+)">/g)];
  assert.equal(canonical.length, 1, `${route}: expected one canonical`);
  assert.equal(canonical[0][1], origin + route, `${route}: incorrect canonical`);
  assert(!/<meta\b[^>]*\bname=["'](?:robots|googlebot)["'][^>]*\b(?:noindex|none)\b/i.test(html),
    `${route}: blocking index directive`);

  const json = html.match(/<script type="application\/ld\+json">([^\n]+)<\/script>/)?.[1];
  assert(json, `${route}: missing structured data`);
  const graph = JSON.parse(json)['@graph'];
  assert(Array.isArray(graph), `${route}: missing structured data graph`);
  const page = graph.find((node) => node['@type'] === 'WebPage');
  assert.equal(page?.url, origin + route, `${route}: structured page URL mismatch`);
  assert.equal(page.isPartOf?.['@id'], origin + '/#website', `${route}: missing structured site reference`);
  if (route === '/') {
    const website = graph.find((node) => node['@type'] === 'WebSite');
    const organization = graph.find((node) => node['@type'] === 'Organization');
    assert.equal(organization?.['@id'], origin + '/#organization', 'Home: missing organization');
    assert.equal(website?.publisher?.['@id'], organization['@id'], 'Home: missing site publisher');
  } else {
    const breadcrumbs = graph.find((node) => node['@type'] === 'BreadcrumbList');
    assert.deepEqual(breadcrumbs?.itemListElement?.map(({ item }) => item), [origin + '/', origin + route],
      `${route}: incorrect breadcrumbs`);
  }

  const assets = new Set();
  for (const [tag] of html.matchAll(/<(?:img|source|video|script)\b[^>]*>|<link rel="(?:icon|stylesheet|preload)"[^>]*>|<meta property="og:image"[^>]*>/g)) {
    for (const [, value] of tag.matchAll(/\b(?:src|href|poster|content)="([^"]+)"/g)) assets.add(value);
    for (const [, srcset] of tag.matchAll(/\bsrcset="([^"]+)"/gi)) {
      for (const candidate of srcset.split(',')) assets.add(candidate.trim().split(/\s+/, 1)[0]);
    }
  }
  await Promise.all([...assets].map((asset) => checkAsset(asset, route)));

  if (baseline) {
    const previous = await readFile(join(baseline, file), 'utf8');
    assert(visibleHtml(previous) === visibleHtml(html), `${route}: metadata-only change modified protected HTML`);
  }
  console.log(`SEO checks passed: ${route}`);
}
if (baseline) {
  assert.deepEqual(await fileHashes(dist), await fileHashes(baseline), 'Metadata-only change modified published resources');
  console.log('Metadata-only comparison passed: page content, titles and assets are unchanged');
}
