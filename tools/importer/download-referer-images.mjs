#!/usr/bin/env node
/* eslint-disable no-console */
/**
 * Downloads images that their host only serves to requests coming from the source site
 * (e.g. https://assetsprod.microsoft.com/thumb/<id>, which returns a placeholder without the
 * source page as Referer and redirects to an expiring signed URL otherwise).
 *
 * Run BEFORE the import, so the parser's local paths exist:
 *   node tools/importer/download-referer-images.mjs \
 *     --page https://devicepartner.microsoft.com/en-US/ \
 *     --match 'https://assetsprod.microsoft.com/thumb/' \
 *     --out content/media-da/devicepartner/thumb
 *
 * It reads the source page HTML (with a browser user agent), collects every image URL starting
 * with --match, and saves each as <out>/<last-path-segment>.jpg (all thumbs are JPEG; the
 * content type is checked and non-images are rejected). The parser maps the same URLs to
 * /media-da/devicepartner/thumb/<id>.jpg.
 */
import fs from 'node:fs';
import path from 'node:path';

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, arg, i, all) => {
  if (arg.startsWith('--')) acc.push([arg.slice(2), all[i + 1]]);
  return acc;
}, []));

const {
  page, match, out, from,
} = args;
if (!page || !match || !out) {
  console.error('Usage: --page <source page url> --match <image url prefix> --out <folder> [--from <saved source html>]');
  process.exit(1);
}

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// --from reads a saved copy of the source page (use it when the page itself can't be fetched,
// e.g. its server sends an incomplete certificate chain); the page URL is still sent as Referer.
const html = from
  ? fs.readFileSync(from, 'utf8')
  : await (await fetch(page, { headers: { 'user-agent': UA } })).text();
const urls = [...new Set(html.match(new RegExp(`${escapeRe(match)}[A-Za-z0-9_-]+`, 'g')) || [])];
if (!urls.length) {
  console.error(`No image URLs starting with ${match} found on ${page}`);
  process.exit(1);
}

fs.mkdirSync(out, { recursive: true });
let failed = 0;
for (const url of urls) {
  const id = url.slice(match.length);
  // eslint-disable-next-line no-await-in-loop
  const resp = await fetch(url, { headers: { referer: page, 'user-agent': UA }, redirect: 'follow' });
  const type = resp.headers.get('content-type') || '';
  if (!resp.ok || !type.startsWith('image/') || resp.url.includes('Default_Thumbnail')) {
    console.error(`FAILED ${url} (${resp.status} ${type} ${resp.url})`);
    failed += 1;
  } else {
    // eslint-disable-next-line no-await-in-loop
    const bytes = Buffer.from(await resp.arrayBuffer());
    fs.writeFileSync(path.join(out, `${id}.jpg`), bytes);
    console.log(`saved ${id}.jpg (${bytes.length} bytes, ${type})`);
  }
}
process.exit(failed ? 1 : 0);
