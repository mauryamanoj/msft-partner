/* eslint-disable */
/* global WebImporter */
/**
 * Parser: hero-split
 * Source: .flex-hero-v2.has-image
 * Model (one column):
 *   row 1: desktop picture, then optional mobile picture (shown below 900px)
 *   row 2: H1, intro paragraph(s), CTA links (primary = <strong>, secondary = plain link)
 */
function cloneImage(document, img) {
  const out = document.createElement('img');
  out.src = img.getAttribute('src');
  out.alt = img.getAttribute('alt') || '';
  return out;
}

function makeLink(document, a) {
  const link = document.createElement('a');
  link.href = a.getAttribute('href');
  const textEl = a.querySelector('.cta-text-span');
  link.textContent = (textEl || a).textContent.trim();
  if (a.getAttribute('title')) link.title = a.getAttribute('title');
  return link;
}

export default function parse(element, { document }) {
  // Row 1: media (desktop first, mobile second if it is a distinct image)
  const mediaCell = [];
  const panel = element.querySelector('.image-panel') || element;
  const desktop = panel.querySelector('img.desktop-image');
  const mobile = panel.querySelector('img.mobile-image');
  const fallback = panel.querySelector('img');
  const primaryImg = desktop || mobile || fallback;
  if (primaryImg && primaryImg.getAttribute('src')) mediaCell.push(cloneImage(document, primaryImg));
  if (desktop && mobile && mobile.getAttribute('src')
    && mobile.getAttribute('src') !== desktop.getAttribute('src')) {
    mediaCell.push(cloneImage(document, mobile));
  }

  // Row 2: text content
  const textCell = [];
  const reading = element.querySelector('.reading-panel') || element;
  const heading = reading.querySelector('h1, h2, h3');
  if (heading) {
    const h1 = document.createElement('h1');
    h1.textContent = heading.textContent.trim();
    textCell.push(h1);
  }
  reading.querySelectorAll(':scope > .hb1, :scope > .bc2, :scope > p').forEach((el) => {
    const text = el.textContent.replace(/\s+/g, ' ').trim();
    if (!text) return;
    const p = document.createElement('p');
    p.textContent = text;
    textCell.push(p);
  });

  const ctaPanel = reading.querySelector('.ultra-cta-panel');
  if (ctaPanel) {
    ctaPanel.querySelectorAll('a[href]').forEach((a) => {
      const link = makeLink(document, a);
      if (!link.textContent) return;
      const p = document.createElement('p');
      const isPrimary = a.closest('.primary-cta') || a.classList.contains('cta-x-primary');
      if (isPrimary) {
        const strong = document.createElement('strong');
        strong.append(link);
        p.append(strong);
      } else if (a.closest('.secondary-cta') || a.classList.contains('cta-x-secondary')) {
        // secondary CTA -> <em> (secondary button)
        const em = document.createElement('em');
        em.append(link);
        p.append(em);
      } else {
        p.append(link);
      }
      textCell.push(p);
    });
  }

  const cells = [];
  if (mediaCell.length) cells.push([mediaCell]);
  cells.push([textCell]);

  const block = WebImporter.Blocks.createBlock(document, { name: 'hero-split', cells });
  element.replaceWith(block);
}
