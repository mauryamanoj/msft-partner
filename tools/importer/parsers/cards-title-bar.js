/* eslint-disable */
/* global WebImporter */
/**
 * Parser: cards-title-bar
 * Source: .flex-card-container.flex-card-feature
 * Model: one row per card, single cell: heading (title bar), body paragraph(s),
 * final paragraph containing only the card link.
 */
export default function parse(element, { document }) {
  const cells = [];
  const cards = [...element.querySelectorAll('.flex-card')];

  cards.forEach((card) => {
    const content = [];

    const titleEl = card.querySelector('.flex-card-title');
    const heading = (titleEl && titleEl.querySelector('h1, h2, h3, h4, h5, h6'))
      || card.querySelector('h1, h2, h3, h4, h5, h6');
    const titleText = (heading && heading.textContent.trim())
      || (titleEl && (titleEl.getAttribute('title') || titleEl.textContent.trim()));
    if (titleText) {
      const h = document.createElement(heading ? heading.tagName.toLowerCase() : 'h5');
      h.textContent = titleText;
      content.push(h);
    }

    card.querySelectorAll('.content-panel .body-copy, .content-panel p').forEach((el) => {
      const text = el.textContent.replace(/\s+/g, ' ').trim();
      if (!text) return;
      const p = document.createElement('p');
      p.textContent = text;
      content.push(p);
    });

    const cta = card.querySelector('.cta-panel a[href]');
    if (cta && cta.textContent.trim()) {
      const link = document.createElement('a');
      link.href = cta.getAttribute('href');
      link.textContent = cta.textContent.trim();
      const p = document.createElement('p');
      p.append(link);
      content.push(p);
    }

    if (content.length) cells.push([content]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-title-bar', cells });
  element.replaceWith(block);
}
