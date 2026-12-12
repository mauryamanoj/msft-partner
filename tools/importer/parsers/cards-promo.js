/* eslint-disable */
/* global WebImporter */
/**
 * Parser: cards-promo
 * Source: div.flex-container.no-theme > .flex-cards-tweak
 * Model: one row per card, two cells:
 *   image cell: desktop picture, then optional mobile picture (shown below 540px) when distinct
 *   body cell: heading, description, link(s)
 */
function cloneImage(document, img, altFallback) {
  const out = document.createElement('img');
  out.src = img.getAttribute('src');
  out.alt = img.getAttribute('alt') || altFallback || '';
  return out;
}

export default function parse(element, { document }) {
  const cells = [];
  const cards = [...element.querySelectorAll('.feed-unit-container')];

  cards.forEach((card) => {
    // Image cell
    const imageCell = [];
    const panel = card.querySelector('.image-panel');
    if (panel) {
      const desktop = panel.querySelector('img.desktop-image')
        || panel.querySelector('img.tablet-image')
        || panel.querySelector('img');
      const mobile = panel.querySelector('img.mobile-image');
      const alt = (desktop && desktop.getAttribute('alt')) || (mobile && mobile.getAttribute('alt')) || '';
      if (desktop && desktop.getAttribute('src')) imageCell.push(cloneImage(document, desktop, alt));
      if (mobile && mobile !== desktop && mobile.getAttribute('src')
        && (!desktop || mobile.getAttribute('src') !== desktop.getAttribute('src'))) {
        imageCell.push(cloneImage(document, mobile, alt));
      }
    }

    // Body cell
    const bodyCell = [];
    const reading = card.querySelector('.reading-panel') || card;
    const heading = reading.querySelector('h1, h2, h3, h4, h5, h6');
    if (heading) {
      const h = document.createElement(heading.tagName.toLowerCase());
      h.textContent = heading.textContent.trim();
      bodyCell.push(h);
    }
    reading.querySelectorAll('.bc1:not(li), .bc2:not(li), p').forEach((el) => {
      if (el.closest('ul, ol')) return;
      const text = el.textContent.replace(/\s+/g, ' ').trim();
      if (!text) return;
      const p = document.createElement('p');
      p.textContent = text;
      bodyCell.push(p);
    });
    reading.querySelectorAll('ul a[href], ol a[href]').forEach((a) => {
      const link = document.createElement('a');
      link.href = a.getAttribute('href');
      link.textContent = a.textContent.trim();
      if (a.getAttribute('title')) link.title = a.getAttribute('title');
      const p = document.createElement('p');
      p.append(link);
      bodyCell.push(p);
    });

    if (imageCell.length || bodyCell.length) cells.push([imageCell, bodyCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-promo', cells });
  element.replaceWith(block);
}
