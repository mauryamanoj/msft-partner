/* eslint-disable */
/* global WebImporter */
/**
 * Parser: hero-split-article  -> block "Hero Split (article)" (class: hero-split article)
 * Source: .container-article .article-container (blog article header)
 * Model (hero convention: 1 column):
 *   row 1: featured image (img.img-article)
 *   row 2: <p> eyebrow "{category link} • {date} • {read time}", <h1> title,
 *          <p> "By {author link}, {author role}"
 * The blog description (p.blog-desc) is not part of the hero (it becomes the
 * article section's <h2>, see msft-partner-blog-article.js).
 */
const clean = (text) => (text || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();

function link(document, a, text) {
  const out = document.createElement('a');
  out.href = a.getAttribute('href');
  out.textContent = text || clean(a.textContent);
  return out;
}

export default function parse(element, { document }) {
  const cells = [];

  // row 1: featured image
  const img = element.querySelector('img.img-article') || element.querySelector('.article-image img');
  if (img && img.getAttribute('src')) {
    const out = document.createElement('img');
    out.src = img.getAttribute('src');
    out.alt = clean(img.getAttribute('alt'));
    cells.push([out]);
  }

  // row 2: text
  const text = [];
  const items = [...element.querySelectorAll('.blog-author-container .container-item p.item')];
  const categoryItem = items.find((p) => p.querySelector('a[href*="/blog/category/"]'));
  const plainItems = items
    .filter((p) => p !== categoryItem && !p.querySelector('a'))
    .map((p) => clean(p.textContent))
    .filter(Boolean);
  const parts = [];
  if (categoryItem) parts.push(link(document, categoryItem.querySelector('a[href*="/blog/category/"]')));
  plainItems.forEach((t) => parts.push(t));
  if (parts.length) {
    const eyebrow = document.createElement('p');
    parts.forEach((part, i) => {
      if (i > 0) eyebrow.append(' • ');
      eyebrow.append(part);
    });
    text.push(eyebrow);
  }

  const title = element.querySelector('h1.blog-title') || element.querySelector('h1');
  if (title) {
    const h1 = document.createElement('h1');
    h1.textContent = clean(title.textContent);
    text.push(h1);
  }

  const nameEl = element.querySelector('.blog-author-title');
  const roleEl = element.querySelector('.blog-author-desc');
  if (nameEl) {
    const by = document.createElement('p');
    by.append('By ');
    const nameLink = nameEl.closest('a[href]');
    if (nameLink) by.append(link(document, nameLink, clean(nameEl.textContent)));
    else by.append(clean(nameEl.textContent));
    const role = roleEl ? clean(roleEl.textContent) : '';
    if (role) by.append(`, ${role}`);
    text.push(by);
  }

  cells.push([text]);
  const block = WebImporter.Blocks.createBlock(document, { name: 'Hero Split (article)', cells });
  element.replaceWith(block);
}
