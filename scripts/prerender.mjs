import { access, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createServer } from 'vite';

const origin = 'https://roscorex.com';
const pages = [
  {
    path: '/',
    name: 'RoscoreX',
    title: 'China Sourcing & On-the-Ground Business Support | RoscoreX',
    description: 'RoscoreX helps overseas businesses find suppliers in China, coordinate procurement and quality checks, and attend Chinese trade shows through a local representative.',
    image: '/roscorex-og-image-v2.png',
    content: 'Your China Partner',
  },
  {
    path: '/ev-charging/',
    name: 'EV Charging',
    title: 'EV Charging Equipment, Cables & Adapters | RoscoreX',
    description: 'Source EV charging equipment from China with RoscoreX. Explore AC, DC and portable chargers, charging connectors, cables and adapters.',
    image: '/ev/hero-panorama-v2.webp',
    content: 'EV Charging Equipment',
    faqCount: 36,
  },
  {
    path: '/mdi-molded-pallet/',
    name: 'MDI Molded Pallets',
    title: 'MDI Molded Wood Pallets for Industrial Logistics | RoscoreX',
    description: 'Source MDI molded wood pallets from China with RoscoreX. Compare model dimensions and weights, watch product demonstrations and request a quote.',
    image: '/pallet/hero.webp',
    content: 'MDI Molded Pallets',
    faqCount: 10,
  },
];

function escapeAttribute(value) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function structuredData(page, url) {
  const home = origin + '/';
  const organizationId = home + '#organization';
  const websiteId = home + '#website';
  const isHome = page.path === '/';
  const breadcrumbId = url + '#breadcrumb';
  const graph = [{
    '@type': 'WebPage',
    '@id': url + '#webpage',
    url,
    name: page.name,
    description: page.description,
    inLanguage: 'en',
    isPartOf: { '@id': websiteId },
    ...(isHome ? { about: { '@id': organizationId } } : { breadcrumb: { '@id': breadcrumbId } }),
  }];

  if (isHome) {
    graph.push({
      '@type': 'Organization',
      '@id': organizationId,
      name: page.name,
      url: home,
      email: 'info@roscorex.com',
      description: page.description,
    }, {
      '@type': 'WebSite',
      '@id': websiteId,
      name: page.name,
      url: home,
      inLanguage: 'en',
      publisher: { '@id': organizationId },
    });
  } else {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': breadcrumbId,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: home },
        { '@type': 'ListItem', position: 2, name: page.name, item: url },
      ],
    });
  }

  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c');
}

function pageMetadata(page) {
  const title = escapeAttribute(page.title);
  const description = escapeAttribute(page.description);
  const url = origin + page.path;
  const image = origin + page.image;
  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}">`,
    `<link rel="canonical" href="${url}">`,
    '<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="RoscoreX">',
    `<meta property="og:title" content="${title}">`,
    `<meta property="og:description" content="${description}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${image}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:image" content="${image}">`,
    `<script type="application/ld+json">${structuredData(page, url)}</script>`,
  ].join('\n    ');
}

await Promise.all(
  ['/roscorex-logo.svg', '/pallet/hero-480.webp', '/pallet/hero-800.webp',
    '/ev/hero-panorama-480.webp', '/ev/hero-panorama-800.webp', '/ev/ac.webp', ...pages.map(({ image }) => image)]
    .map((asset) => access(join('dist', asset.slice(1)))),
);

process.env.NODE_ENV = 'production';
const server = await createServer({
  server: { middlewareMode: true, watch: null, ws: false },
  optimizeDeps: { noDiscovery: true, include: [] },
});

try {
  const { renderPage } = await server.ssrLoadModule('/src/prerender.tsx');

  for (const page of pages) {
    const file = join('dist', page.path.slice(1), 'index.html');
    const template = await readFile(file, 'utf8');
    const body = renderPage(page.path);
    if (!template.includes('<div id="root"></div>') || !/<title>[^<]+<\/title>/.test(template)) {
      throw new Error(`Missing HTML entry markers for ${page.path}`);
    }
    if ((body.match(/<h1\b/g) ?? []).length !== 1 || !body.includes(page.content) ||
        !pages.slice(1).every(({ path }) => body.includes(`href="${path}"`)) ||
        (page.faqCount && (body.match(/<details\b/g) ?? []).length !== page.faqCount)) {
      throw new Error(`Missing prerendered content for ${page.path}`);
    }

    const html = template
      .replace(/<title>[^<]+<\/title>/, () => pageMetadata(page))
      .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
    await writeFile(file, html);
  }

  const urls = pages.map(({ path }) => `  <url><loc>${origin}${path}</loc></url>`).join('\n');
  await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
  await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);
} finally {
  await server.close();
}
