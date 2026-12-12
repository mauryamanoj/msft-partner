/* eslint-disable */
/* global WebImporter */
/**
 * Parser: cards-icon
 * Source: div.flex-container.ultra-bg-trans-txt-black > .flex-cards-tweak:has(> .feed-unit-container)
 * Model: one row per card, two cells:
 *   icon cell: picture
 *   body cell: heading (linked when the card has a link), text, optional link
 */
export default function parse(element, { document }) {
  const cells = [];
  const cards = [...element.querySelectorAll('.feed-unit-container')];

  cards.forEach((card) => {
    // Icon cell
    const iconCell = [];
    const panel = card.querySelector('.image-panel');
    if (panel) {
      const img = panel.querySelector('img.desktop-image')
        || panel.querySelector('img.tablet-image')
        || panel.querySelector('img');
      if (img && img.getAttribute('src')) {
        const alt = [...panel.querySelectorAll('img')]
          .map((i) => i.getAttribute('alt'))
          .find((a) => a && a.trim()) || '';
        const out = document.createElement('img');
        out.src = img.getAttribute('src');
        out.alt = alt;
        iconCell.push(out);
      }
    }

    // Body cell
    const bodyCell = [];
    const reading = card.querySelector('.reading-panel') || card;

    // Card link: the link wrapping the heading/text, else the list link, else the hidden CTA
    const headingLink = reading.querySelector('a[href] h1, a[href] h2, a[href] h3, a[href] h4, a[href] h5, a[href] h6');
    const cardAnchor = (headingLink && headingLink.closest('a[href]'))
      || reading.querySelector('ul a[href]')
      || card.querySelector('.ultra-cta-panel a[href]')
      || card.querySelector('a[href]');
    const cardHref = cardAnchor ? cardAnchor.getAttribute('href') : null;

    const heading = reading.querySelector('h1, h2, h3, h4, h5, h6');
    if (heading) {
      const h = document.createElement(heading.tagName.toLowerCase());
      const text = heading.textContent.trim();
      if (cardHref) {
        const a = document.createElement('a');
        a.href = cardHref;
        a.textContent = text;
        h.append(a);
      } else {
        h.textContent = text;
      }
      bodyCell.push(h);
    }

    reading.querySelectorAll('.bc1, .bc2, p').forEach((el) => {
      if (el.closest('ul, ol')) return;
      const text = el.textContent.replace(/\s+/g, ' ').trim();
      if (!text) return;
      const p = document.createElement('p');
      p.textContent = text;
      bodyCell.push(p);
    });

    reading.querySelectorAll('ul a[href], ol a[href]').forEach((a) => {
      const text = a.textContent.trim();
      if (!text) return;
      const link = document.createElement('a');
      link.href = a.getAttribute('href');
      link.textContent = text;
      const p = document.createElement('p');
      p.append(link);
      bodyCell.push(p);
    });

    if (iconCell.length || bodyCell.length) cells.push([iconCell, bodyCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-icon', cells });
  element.replaceWith(block);
}
