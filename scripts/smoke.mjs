// Smoke test of the prerendered site in dist/ (run after `npm run build`).
// Routes come from src/data/contenido.js; exits 1 on any failure.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { contenido } from '../src/data/contenido.js';

const SITE = 'https://grandeyasociados.com.ar';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');

const routes = ['/', ...contenido.servicios.lista.map((s) => `/servicio/${s.id}`)];
const errors = [];
const fail = (msg) => errors.push(msg);

const decode = (s) =>
  s
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .trim();

const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i'));
  return m ? decode(m[2] ?? m[3]) : null;
};

const tags = (html, name) => html.match(new RegExp(`<${name}\\b[^>]*>`, 'gi')) ?? [];

const fileFor = (route) =>
  join(dist, ...route.split('/').filter(Boolean), 'index.html');

const seenTitles = new Map();
const seenDescs = new Map();

for (const route of routes) {
  const file = fileFor(route);
  if (!existsSync(file)) {
    fail(`${route}: falta el archivo HTML (${file})`);
    continue;
  }
  const html = readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '');

  const t = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  const title = t ? decode(t[1]) : '';
  if (!title) fail(`${route}: <title> vacío o ausente`);
  else if (seenTitles.has(title)) fail(`${route}: <title> repetido con ${seenTitles.get(title)}`);
  else seenTitles.set(title, route);

  const descTag = tags(html, 'meta').find((m) => attr(m, 'name')?.toLowerCase() === 'description');
  const desc = descTag ? (attr(descTag, 'content') ?? '') : '';
  if (!desc) fail(`${route}: meta description vacía o ausente`);
  else if (seenDescs.has(desc)) fail(`${route}: meta description repetida con ${seenDescs.get(desc)}`);
  else seenDescs.set(desc, route);

  const canonTags = tags(html, 'link').filter((l) => attr(l, 'rel')?.toLowerCase() === 'canonical');
  const canonical = canonTags[0] ? attr(canonTags[0], 'href') : null;
  const expected = route === '/' ? `${SITE}/` : `${SITE}${route}`;
  if (canonTags.length !== 1) fail(`${route}: se esperaba 1 canonical y hay ${canonTags.length}`);
  else if (canonical !== expected) fail(`${route}: canonical "${canonical}" != "${expected}"`);

  const h1s = (html.match(/<h1[\s>]/gi) ?? []).length;
  if (h1s !== 1) fail(`${route}: se esperaba exactamente 1 <h1> y hay ${h1s}`);

  const blocks = [...html.matchAll(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  for (const [i, b] of blocks.entries()) {
    try {
      JSON.parse(b[1]);
    } catch (e) {
      fail(`${route}: JSON-LD #${i + 1} no parsea (${e.message})`);
    }
  }
}

// sitemap.xml must list exactly the routes
const sitemapFile = join(dist, 'sitemap.xml');
if (!existsSync(sitemapFile)) {
  fail('sitemap.xml: falta dist/sitemap.xml');
} else {
  const locs = [...readFileSync(sitemapFile, 'utf8').matchAll(/<loc>\s*([^<]*?)\s*<\/loc>/g)].map((m) => m[1]);
  const want = routes.map((r) => (r === '/' ? `${SITE}/` : `${SITE}${r}`));
  for (const w of want) if (!locs.includes(w)) fail(`sitemap.xml: falta ${w}`);
  for (const l of locs) if (!want.includes(l)) fail(`sitemap.xml: sobra ${l}`);
  if (new Set(locs).size !== locs.length) fail('sitemap.xml: hay URLs repetidas');
}

// The studio's address must not be published as plain text anywhere in dist/
// (it is assembled in the browser from the parts in contenido.js).
const { usuario, dominio } = contenido.estudio.emailPartes;
const email = `${usuario}@${dominio}`.toLowerCase();
const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)],
  );
if (existsSync(dist)) {
  for (const f of walk(dist)) {
    if (!/\.(html|js|mjs|json|txt|xml|webmanifest|css|svg)$/i.test(f)) continue;
    if (readFileSync(f, 'utf8').toLowerCase().includes(email)) {
      fail(`${f.slice(dist.length + 1)}: contiene el mail del estudio en texto plano`);
    }
  }
}

if (errors.length) {
  console.error(`smoke: ${errors.length} falla(s)`);
  for (const e of errors) console.error(`  ✗ ${e}`);
  process.exit(1);
}
console.log(`smoke: OK (${routes.length} páginas, sitemap exacto, sin mail en texto plano)`);
