import { access, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createServer } from 'vite';

const origin = 'https://roscorex.com';
const pages = [
  {
    path: '/',
    title: 'China Sourcing & On-the-Ground Business Support | RoscoreX',
    description: 'RoscoreX helps overseas businesses find suppliers in China, coordinate procurement and quality checks, and attend Chinese trade shows through a local representative.',
    image: '/city-hero.webp',
    content: 'Your China Partner',
  },
  {
    path: '/ev-charging/',
    title: 'EV Charging Equipment, Cables & Adapters | RoscoreX',
    description: 'Explore AC, DC and portable EV chargers, charging cables and adapters. Review product specifications and discuss your project with RoscoreX.',
    image: '/ev/hero-panorama-v2.webp',
    content: 'EV Charging Equipment',
    faqCount: 36,
  },
  {
    path: '/mdi-molded-pallet/',
    title: 'MDI Molded Wood Pallets for Industrial Logistics | RoscoreX',
    description: 'Compare MDI-bonded molded wood pallet models, dimensions and weights. View product demonstrations and request a quotation for your logistics needs.',
    image: '/pallet/hero.webp',
    content: 'MDI Molded Pallets',
    faqCount: 10,
  },
];

function escapeAttribute(value) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function pageMetadata(page) {
  const title = escapeAttribute(page.title);
  const description = escapeAttribute(page.description);
  const url = origin + page.path;
  const image = origin + page.image;
  const organization = page.path === '/' ? JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': origin + '/#organization',
    name: 'RoscoreX',
    url: origin + '/',
    email: 'info@roscorex.com',
    description: page.description,
  }).replaceAll('<', '\\u003c') : null;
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
    organization && `<script type="application/ld+json">${organization}</script>`,
  ].filter(Boolean).join('\n    ');
}

await Promise.all(
  ['/roscorex-logo.svg', ...pages.map(({ image }) => image)]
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
