// Fails if a built page links to a page or file on this site that doesn't exist.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = process.argv[2] ?? 'dist';
// Other repos' GitHub Pages sites, served under this domain.
const external = ['/blue-prince-dartboard-puzzle-solver/'];
const site = 'https://www.adamrb.com';
const hosts = ['www.adamrb.com', 'adamrb.com'];

const pages = readdirSync(dist, { recursive: true }).map(String).filter((f) => f.endsWith('.html'));
const broken = [];
for (const page of pages) {
  const html = readFileSync(join(dist, page), 'utf8');
  for (const [, raw] of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
    const base = `${site}/${page.replace(/index\.html$/, '')}`;
    if (!URL.canParse(raw, base)) {
      broken.push(`${page}: ${raw}`);
      continue;
    }
    const url = new URL(raw, base);
    if (!url.protocol.startsWith('http') || !hosts.includes(url.hostname)) continue;
    const path = decodeURI(url.pathname);
    if (external.some((e) => path.startsWith(e))) continue;
    const file = join(dist, path);
    const ok = path.endsWith('/') ? existsSync(join(file, 'index.html')) : existsSync(file) && statSync(file).isFile();
    if (!ok) broken.push(`${page}: ${raw}`);
  }
}
if (broken.length) {
  console.error(`Broken internal links:\n${broken.join('\n')}`);
  process.exit(1);
}
console.log(`Links OK in ${pages.length} pages`);
