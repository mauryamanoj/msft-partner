/* eslint-disable */
/* global WebImporter */
/**
 * Parser: columns-alert
 * Source: .flex-notification-body .flex-alert (large and inline alert variants)
 * Model: one row, two cells: message (heading + text) | CTA (button or link).
 * The info icon and close control are rendered by the block itself.
 */
export default function parse(element, { document }) {
  // Message: heading + paragraphs inside the body-copy span (both alert layouts)
  const body = element.querySelector('.body-copy, .text-body');
  const messageCell = [];
  if (body) {
    const heading = body.querySelector('h1, h2, h3, h4, h5, h6');
    if (heading) messageCell.push(heading);
    body.querySelectorAll('p').forEach((p) => {
      if (p.textContent.trim()) messageCell.push(p);
    });
  }

  // CTA: primary button (large alert) or text link (inline alert); never the close control
  const ctaCell = [];
  const ctaLinks = [...element.querySelectorAll('.cta-block a[href], a.cta-link[href], a.cta-x[href]')]
    .filter((a, i, arr) => !a.classList.contains('close') && arr.indexOf(a) === i);
  ctaLinks.forEach((a) => {
    const link = document.createElement('a');
    link.href = a.getAttribute('href');
    link.textContent = a.textContent.trim();
    const p = document.createElement('p');
    if (a.classList.contains('cta-x-primary') || a.classList.contains('button')) {
      const strong = document.createElement('strong');
      strong.append(link);
      p.append(strong);
    } else {
      p.append(link);
    }
    ctaCell.push(p);
  });

  const cells = [[messageCell, ctaCell]];
  const block = WebImporter.Blocks.createBlock(document, { name: 'columns-alert', cells });
  element.replaceWith(block);
}
