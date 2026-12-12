import { getMetadata } from '../../scripts/aem.js';

/**
 * Builds the list of URLs to try for the footer fragment.
 * The site path comes from the `footer` metadata (default `/footer`). A leading
 * `/content` is stripped so the same metadata works for local preview
 * (`aem up --html-folder content`, pages under `/content/...`) and DA/EDS.
 * @returns {string[]} candidate fragment URLs, most specific first
 */
function getFooterCandidates() {
  const footerMeta = getMetadata('footer') || '/footer';
  let sitePath = new URL(footerMeta, window.location).pathname
    .replace(/\.plain\.html$/, '')
    .replace(/\.html$/, '')
    .replace(/\/$/, '');
  if (sitePath === '/content' || sitePath.startsWith('/content/')) {
    sitePath = sitePath.slice('/content'.length);
  }
  if (!sitePath) sitePath = '/footer';
  const candidates = [];
  if (window.location.pathname.startsWith('/content/')) {
    candidates.push(`/content${sitePath}.plain.html`);
  }
  candidates.push(`${sitePath}.plain.html`);
  return candidates;
}

/**
 * Resolves relative media URLs in the fragment against the fragment's own URL,
 * so `images/x.png` in /partner/en-us/footer.plain.html does not resolve
 * against the page URL.
 * @param {Element} root fragment root
 * @param {string} baseUrl absolute URL of the fetched fragment
 */
function resolveRelativeMedia(root, baseUrl) {
  const isRelative = (url) => url && !/^(?:[a-z][a-z0-9+.-]*:|\/|#)/i.test(url.trim());
  root.querySelectorAll('img[src]').forEach((img) => {
    const src = img.getAttribute('src');
    if (isRelative(src)) img.setAttribute('src', new URL(src, baseUrl).href);
  });
  root.querySelectorAll('source[srcset], img[srcset]').forEach((el) => {
    const srcset = el.getAttribute('srcset')
      .split(',')
      .map((part) => {
        const [url, ...descriptor] = part.trim().split(/\s+/);
        const resolved = isRelative(url) ? new URL(url, baseUrl).href : url;
        return [resolved, ...descriptor].join(' ');
      })
      .join(', ');
    el.setAttribute('srcset', srcset);
  });
}

/**
 * Fetches the footer fragment and returns an element holding its sections.
 * @returns {Promise<Element|null>}
 */
async function loadFooterFragment() {
  const candidates = getFooterCandidates();
  for (let i = 0; i < candidates.length; i += 1) {
    // eslint-disable-next-line no-await-in-loop
    const resp = await fetch(candidates[i]);
    if (resp.ok) {
      // a template keeps images from loading before their URLs are fixed
      const template = document.createElement('template');
      // eslint-disable-next-line no-await-in-loop
      template.innerHTML = await resp.text();
      const root = document.createElement('div');
      root.append(template.content);
      resolveRelativeMedia(root, new URL(resp.url || candidates[i], window.location).href);
      return root;
    }
  }
  return null;
}

/**
 * Groups each heading with the list(s) that follow it into a link column.
 * @param {Element} section fragment section containing headings + lists
 * @returns {Element} nav holding the link columns
 */
function buildLinkColumns(section) {
  const nav = document.createElement('nav');
  nav.className = 'footer-links';
  nav.setAttribute('aria-label', 'Footer');
  let column = null;
  [...section.children].forEach((child) => {
    if (/^H[1-6]$/.test(child.tagName) || !column) {
      column = document.createElement('div');
      column.className = 'footer-column';
      nav.append(column);
    }
    if (/^H[1-6]$/.test(child.tagName)) child.classList.add('footer-heading');
    column.append(child);
  });
  return nav;
}

/**
 * Splits the bottom section: lists with images (locale / privacy choices) go
 * left; plain link lists and text (legal links, copyright) go right.
 * @param {Element} section fragment section without headings
 * @returns {Element} bottom bar
 */
function buildBottomBar(section) {
  const bar = document.createElement('div');
  bar.className = 'footer-bottom';
  const start = document.createElement('div');
  start.className = 'footer-bottom-start';
  const end = document.createElement('div');
  end.className = 'footer-bottom-end';

  [...section.children].forEach((child) => {
    if (child.tagName === 'UL' && child.querySelector('img')) {
      child.classList.add('footer-utility');
      child.querySelectorAll(':scope > li').forEach((li) => {
        const link = li.querySelector('a');
        if (link && /locale|language|region|country/i.test(link.getAttribute('href') || '')) {
          li.classList.add('footer-locale');
        }
      });
      start.append(child);
    } else if (child.tagName === 'UL') {
      child.classList.add('footer-legal');
      end.append(child);
    } else {
      if (child.tagName === 'P') child.classList.add('footer-copyright');
      end.append(child);
    }
  });

  if (start.children.length) bar.append(start);
  if (end.children.length) bar.append(end);
  return bar;
}

/**
 * loads and decorates the footer
 * @param {Element} block The footer block element
 */
export default async function decorate(block) {
  const fragment = await loadFooterFragment();
  block.textContent = '';
  if (!fragment) return;

  const inner = document.createElement('div');
  inner.className = 'footer-inner';

  [...fragment.children].forEach((section) => {
    if (section.querySelector('h1, h2, h3, h4, h5, h6')) {
      inner.append(buildLinkColumns(section));
    } else {
      inner.append(buildBottomBar(section));
    }
  });

  inner.querySelectorAll('img').forEach((img) => {
    img.loading = 'lazy';
    if (!img.getAttribute('alt')) img.setAttribute('alt', '');
  });

  block.append(inner);
}
