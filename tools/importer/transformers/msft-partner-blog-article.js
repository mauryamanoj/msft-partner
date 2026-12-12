/* eslint-disable */
/* global WebImporter */

/**
 * Blog article transformer for partner.microsoft.com (template "blog-article").
 *
 * Runs only on pages that have div.container-article. It must run BEFORE the
 * cleanup transformer: it reads the breadcrumb, the follow-us links of the
 * social blade and the article's YouTube iframe, which cleanup removes.
 *
 * beforeTransform restructures #main-content into one wrapper per authored
 * section (the template's section selectors point at these wrappers):
 *
 *   div.blog-article-section.breadcrumb  <ul> breadcrumb trail (default content)
 *   div.blog-article-section.hero        .article-container (hero-split-article parser)
 *   div.blog-article-section.article     .article-content-right (article-sidebar parser),
 *                                        <h2> description, article body (default content)
 *   div.blog-article-section.author      div.blog-article-author (columns-author parser)
 *   div.blog-article-section.related     "Keep reading" + <h2>, .series-list-items (cards-carousel parser)
 *   div.blog-article-section.social      "Connect with us on social" + <ul> of icon links
 */

const SOCIAL_ICONS = [
  [/facebook\.com/i, 'facebook'],
  [/(twitter\.com|x\.com)/i, 'x'],
  [/linkedin\.com/i, 'linkedin'],
  [/youtube\.com/i, 'youtube'],
  [/instagram\.com/i, 'instagram'],
];

const clean = (text) => (text || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();

function el(document, tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => {
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else node.setAttribute(k, v);
  });
  children.forEach((c) => c && node.append(c));
  return node;
}

function buildBreadcrumb(document, root) {
  const nav = root.querySelector('nav.breadcrumb-wrapper');
  if (!nav) return null;
  const items = [...nav.querySelectorAll('ol.breadcrumb > li.breadcrumb-item')];
  const list = items.length ? items : [...nav.querySelectorAll('li.breadcrumb-item')];
  const ul = document.createElement('ul');
  list.forEach((li) => {
    const a = li.querySelector('a[href]');
    if (a) {
      // drop the locale home crumb (e.g. /en-us/): the trail starts at the blog
      let segments = [];
      try { segments = new URL(a.href, 'https://partner.microsoft.com').pathname.split('/').filter(Boolean); } catch (e) { /* keep */ }
      if (segments.length <= 1) return;
      ul.append(el(document, 'li', {}, [el(document, 'a', { href: a.getAttribute('href'), text: clean(a.textContent) })]));
    } else {
      const text = clean(li.textContent);
      if (text) ul.append(el(document, 'li', { text }));
    }
  });
  return ul.children.length ? ul : null;
}

function buildSocialList(document, root) {
  const blade = root.querySelector('.social-blade');
  if (!blade) return null;
  const links = [...blade.querySelectorAll('#social-follow a[href], .socialblade-follow-us a[href], .social-follow-us a[href]')];
  const seen = new Set();
  const ul = document.createElement('ul');
  links.forEach((a) => {
    const href = a.getAttribute('href');
    if (!href || seen.has(href)) return;
    const icon = SOCIAL_ICONS.find(([re]) => re.test(href));
    if (!icon) return;
    seen.add(href);
    ul.append(el(document, 'li', {}, [el(document, 'a', { href, text: `:${icon[1]}:` })]));
  });
  return ul.children.length ? ul : null;
}

function isEmptyNode(node) {
  if (node.querySelector && node.querySelector('img, picture, iframe, video, table')) return false;
  return clean(node.textContent) === '';
}

function youtubeLink(document, iframe) {
  const src = (iframe.getAttribute('src') || '').trim();
  if (!src) return null;
  let href = src;
  const m = src.match(/youtube(?:-nocookie)?\.com\/embed\/([\w-]+)/i);
  if (m) href = `https://www.youtube.com/watch?v=${m[1]}`;
  return el(document, 'p', {}, [el(document, 'a', { href, text: href })]);
}

/** Returns the cleaned article body nodes of div.article-content-container. */
function extractBody(document, container) {
  // video embeds -> plain link paragraph (EDS embed-ready URL)
  container.querySelectorAll('iframe').forEach((iframe) => {
    const p = youtubeLink(document, iframe);
    const holder = iframe.parentElement && iframe.parentElement !== container
      && iframe.parentElement.children.length === 1 ? iframe.parentElement : iframe;
    if (p) holder.replaceWith(p); else holder.remove();
  });
  // inline elements with edge whitespace ("adoption </a>resource"): the importer trims link
  // text, so move the space outside the element to keep the words apart
  const textNodes = (node) => {
    const walker = document.createTreeWalker(node, 4 /* SHOW_TEXT */);
    const list = [];
    while (walker.nextNode()) list.push(walker.currentNode);
    return list;
  };
  container.querySelectorAll('a, strong, em, b, i, span, sup').forEach((inline) => {
    if (!clean(inline.textContent)) return;
    const texts = textNodes(inline).filter((t) => t.textContent.length);
    const first = texts[0];
    const last = texts[texts.length - 1];
    if (first && /^\s/.test(first.textContent)) {
      first.textContent = first.textContent.replace(/^\s+/, '');
      inline.before(document.createTextNode(' '));
    }
    if (last && /\s$/.test(last.textContent)) {
      last.textContent = last.textContent.replace(/\s+$/, '');
      inline.after(document.createTextNode(' '));
    }
  });
  // merge the inserted spaces into the neighbouring text (a lone whitespace node is dropped)
  container.normalize();
  // decorative / presentational attributes
  container.querySelectorAll('[style]').forEach((n) => n.removeAttribute('style'));
  // headings: bold is the heading style, not emphasis
  container.querySelectorAll('h1 strong, h2 strong, h3 strong, h4 strong, h5 strong, h6 strong, h1 b, h2 b, h3 b, h4 b, h5 b, h6 b')
    .forEach((s) => s.replaceWith(...s.childNodes));
  const nodes = [];
  [...container.childNodes].forEach((node) => {
    if (node.nodeType === 3) {
      if (clean(node.textContent)) nodes.push(el(document, 'p', { text: clean(node.textContent) }));
      return;
    }
    if (node.nodeType !== 1) return;
    if (isEmptyNode(node)) return; // spacer <p>&nbsp;</p>, <h2>&nbsp;</h2>, empty wrapper <p>
    if (node.tagName === 'DIV') {
      // unwrap layout divs
      [...node.childNodes].forEach((c) => {
        if (c.nodeType === 1 && !isEmptyNode(c)) nodes.push(c);
        else if (c.nodeType === 3 && clean(c.textContent)) nodes.push(el(document, 'p', { text: clean(c.textContent) }));
      });
      return;
    }
    nodes.push(node);
  });
  return nodes;
}

export default function transform(hookName, element, payload) {
  if (hookName === 'afterTransform') {
    // Runs before cleanup, which deletes whitespace-only spans: in the article body such a span
    // is the only space between two words ("adoption</a><span> </span>resource"), so turn it
    // into plain text first.
    element.querySelectorAll('.blog-article-section.article span').forEach((span) => {
      if (span.className || span.children.length || span.textContent.length === 0 || clean(span.textContent)) return;
      span.replaceWith(element.ownerDocument.createTextNode(' '));
    });
    element.querySelectorAll('.blog-article-section.article').forEach((s) => s.normalize());
    return;
  }
  if (hookName !== 'beforeTransform') return;
  const article = element.querySelector('.container-article');
  if (!article) return;
  const document = element.ownerDocument || payload.document;
  const mainContent = article.parentElement;

  const section = (name, children) => el(document, 'div', { class: `blog-article-section ${name}` }, children);

  // 1. breadcrumb + 6. social links, read before cleanup removes their containers
  const breadcrumb = buildBreadcrumb(document, element);
  const social = buildSocialList(document, element);

  // 2. hero: move the description out, keep the author box for the hero byline
  const hero = article.querySelector('.article-container');
  const desc = article.querySelector('p.blog-desc');
  const descText = desc ? clean(desc.textContent) : '';
  if (desc) desc.remove();
  const authorBox = article.querySelector('.blog-author-container');
  const authorClone = authorBox ? authorBox.cloneNode(true) : null;
  const categoryLink = article.querySelector('.blog-author-container .container-item a[href*="/blog/category/"]');

  // 3. article: sidebar (related blogs + topic), description heading, body
  const sidebar = article.querySelector('.article-content-right');
  if (sidebar && categoryLink) {
    sidebar.append(el(document, 'p', { class: 'article-topic' }, [
      el(document, 'a', { href: categoryLink.getAttribute('href'), text: clean(categoryLink.textContent) }),
    ]));
  }
  const bodyContainer = article.querySelector('.article-content-container');
  const bodyNodes = bodyContainer ? extractBody(document, bodyContainer) : [];

  // 5. related posts
  const series = article.querySelector('.series-list-items');
  let relatedTitle = '';
  if (series) {
    const title = series.querySelector('.list-title');
    relatedTitle = title ? clean(title.textContent) : '';
    series.querySelectorAll(':scope > hr').forEach((n) => n.remove());
    if (title) (title.closest('.series-list-items > div') || title).remove();
  }

  const sections = [];
  if (breadcrumb) sections.push(section('breadcrumb', [breadcrumb]));
  if (hero) sections.push(section('hero', [hero]));
  sections.push(section('article', [
    sidebar,
    descText ? el(document, 'h2', { text: descText }) : null,
    ...bodyNodes,
  ]));
  if (authorClone) {
    sections.push(section('author', [el(document, 'div', { class: 'blog-article-author' }, [authorClone])]));
  }
  if (series) {
    sections.push(section('related', [
      el(document, 'p', { text: 'Keep reading' }),
      relatedTitle ? el(document, 'h2', { text: relatedTitle }) : null,
      series,
    ]));
  }
  if (social) {
    sections.push(section('social', [el(document, 'p', { text: 'Connect with us on social' }), social]));
  }

  sections.forEach((s) => mainContent.insertBefore(s, article));
  article.remove();

  // page chrome that is not part of the authored article
  WebImporter.DOMUtils.remove(element, [
    'nav.breadcrumb-wrapper',
    '.subnav-bar-blog',
    '#mainform > div > .flex-notification-body',
    '.social-blade',
  ]);
}
