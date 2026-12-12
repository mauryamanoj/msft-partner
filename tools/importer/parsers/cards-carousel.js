/* eslint-disable */
/* global WebImporter */
/**
 * Parser: cards-carousel -> block "Cards (carousel)" (class: cards carousel)
 * Source: .series-list-items ("More from category" list)
 * Model (cards convention: 2 columns, one row per card):
 *   cell 1: image (img.series-img, alt kept)
 *   cell 2: <p>{date} • {read time}</p> <h3><a href>{title}</a></h3>
 *           <p>By {author}</p> <p><a href>Read more</a></p>
 */
const clean = (text) => (text || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();

export default function parse(element, { document }) {
  const cells = [];
  element.querySelectorAll('.series-item-container').forEach((card) => {
    const imageCell = [];
    const img = card.querySelector('img.series-img') || card.querySelector('img');
    if (img && img.getAttribute('src')) {
      const out = document.createElement('img');
      out.src = img.getAttribute('src');
      out.alt = clean(img.getAttribute('alt'));
      imageCell.push(out);
    }

    const body = [];
    const titleEl = card.querySelector('.series-item-title');
    const titleLink = (titleEl && titleEl.closest('a[href]')) || card.querySelector('a[href*="/blog/article/"]');
    const href = titleLink ? titleLink.getAttribute('href') : null;

    const date = [...card.querySelectorAll('.container-item p.item')].find((p) => !p.querySelector('a'));
    const readTime = card.querySelector('.container-item-c p.item');
    const meta = [date, readTime].map((p) => (p ? clean(p.textContent) : '')).filter(Boolean).join(' • ');
    if (meta) {
      const p = document.createElement('p');
      p.textContent = meta;
      body.push(p);
    }

    if (titleEl) {
      const h3 = document.createElement('h3');
      const title = clean(titleEl.textContent);
      if (href) {
        const a = document.createElement('a');
        a.href = href;
        a.textContent = title;
        h3.append(a);
      } else {
        h3.textContent = title;
      }
      body.push(h3);
    }

    const author = card.querySelector('.container-item a[href*="/blog/author/"]');
    if (author && clean(author.textContent)) {
      const p = document.createElement('p');
      p.textContent = `By ${clean(author.textContent)}`;
      body.push(p);
    }

    if (href) {
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.href = href;
      a.textContent = 'Read more';
      p.append(a);
      body.push(p);
    }

    if (imageCell.length || body.length) cells.push([imageCell, body]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'Cards (carousel)', cells });
  element.replaceWith(block);
}
