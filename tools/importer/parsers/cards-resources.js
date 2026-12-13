/* eslint-disable */
/* global WebImporter */
/**
 * Parser: cards-resources -> block "Cards (carousel, resources)" (class: cards carousel resources)
 * Source: .onecard-gallery-x (Content Query Carousel of resource one-cards)
 * Model (cards convention: 2 columns, one row per resource; carousel clones are de-duplicated):
 *   cell 1: image
 *   cell 2: <p>{size or duration}</p> (when present), <h3><a href>{title}</a></h3>,
 *           <p>{description}</p>, <p>{date}</p>
 */
const clean = (text) => (text || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
export default function parse(element, { document }) {
  const cells = [];
  const seen = new Set();
  element.querySelectorAll('.one-card-x').forEach((card) => {
    const titleLink = card.querySelector('h1 a[href], h2 a[href], h3 a[href], h4 a[href], h5 a[href], a.headline-hoverable-target[href]');
    const heading = card.querySelector('h1, h2, h3, h4, h5') || titleLink;
    const title = clean(heading ? heading.textContent : '');
    const href = titleLink ? titleLink.getAttribute('href') : null;
    const key = card.getAttribute('data-itemid') || href || title;
    if (!title || seen.has(key)) return;
    seen.add(key);

    const imageCell = [];
    const img = card.querySelector('.media-x img') || card.querySelector('img');
    if (img && img.getAttribute('src')) {
      const out = document.createElement('img');
      out.src = img.getAttribute('src');
      out.alt = clean(img.getAttribute('alt'));
      imageCell.push(out);
    }

    const body = [];
    const info = card.querySelector('.thumbnail-info-x');
    if (info && clean(info.textContent)) {
      const p = document.createElement('p');
      p.textContent = clean(info.textContent);
      body.push(p);
    }

    const h3 = document.createElement('h3');
    if (href) {
      const a = document.createElement('a');
      a.href = href;
      a.textContent = title;
      h3.append(a);
    } else {
      h3.textContent = title;
    }
    body.push(h3);

    const desc = card.querySelector('.card-block-x > p, .card-block-x p');
    if (desc && clean(desc.textContent)) {
      const p = document.createElement('p');
      p.textContent = clean(desc.textContent);
      body.push(p);
    }

    const date = card.querySelector('.timestamp-x');
    if (date && clean(date.textContent)) {
      const p = document.createElement('p');
      p.textContent = clean(date.textContent);
      body.push(p);
    }

    cells.push([imageCell, body]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'Cards (carousel, resources)', cells });
  element.replaceWith(block);
}
