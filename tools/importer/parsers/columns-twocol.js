/* eslint-disable */
/* global WebImporter */
/**
 * Parser: columns-twocol -> block "Columns" (class: columns)
 * Source: .flex-article.flex-article-twocol (left/right article columns)
 * Model: one row, two cells (one per visual column):
 *   left:  H2, subheader as bold paragraph, CTA (primary = <strong>, secondary = <em>)
 *   right: body paragraphs and lists
 */
const clean = (text) => (text || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();

function ctaParagraph(document, a) {
  const link = document.createElement('a');
  link.href = a.getAttribute('href');
  link.textContent = clean((a.querySelector('.cta-text-span') || a).textContent);
  if (a.getAttribute('title')) link.title = a.getAttribute('title');
  const p = document.createElement('p');
  if (a.matches('.cta-x-primary, .cta-newdesign-primary, .button')) {
    const strong = document.createElement('strong');
    strong.append(link);
    p.append(strong);
  } else if (a.matches('.cta-x-secondary, .cta-newdesign-secondary')) {
    const em = document.createElement('em');
    em.append(link);
    p.append(em);
  } else {
    p.append(link);
  }
  return link.textContent ? p : null;
}

function columnContent(document, column) {
  const out = [];
  if (!column) return out;
  [...column.children].forEach((child) => {
    if (/^H[1-4]$/.test(child.tagName)) {
      const h = document.createElement(child.classList.contains('flex-article-header') ? 'h2' : child.tagName.toLowerCase());
      h.textContent = clean(child.textContent);
      if (h.textContent) out.push(h);
    } else if (/^H[5-6]$/.test(child.tagName)) {
      // subheader -> bold intro paragraph
      const text = clean(child.textContent);
      if (!text) return;
      const p = document.createElement('p');
      const strong = document.createElement('strong');
      strong.textContent = text;
      p.append(strong);
      out.push(p);
    } else if (child.tagName === 'A' && child.getAttribute('href')) {
      const p = ctaParagraph(document, child);
      if (p) out.push(p);
    } else if (clean(child.textContent)) {
      // body copy / body text: keep its paragraphs and lists; wrap loose text in a paragraph
      const blocks = [...child.querySelectorAll(':scope > p, :scope > ul, :scope > ol, :scope > h3, :scope > h4')];
      if (blocks.length) out.push(...blocks);
      else {
        const p = document.createElement('p');
        p.innerHTML = child.innerHTML.trim();
        out.push(p);
      }
      child.querySelectorAll(':scope > a[href]').forEach((a) => {
        const p = ctaParagraph(document, a);
        if (p) out.push(p);
      });
    }
  });
  return out;
}

export default function parse(element, { document }) {
  const left = element.querySelector(':scope > .left-flex-article') || element.children[0];
  const right = element.querySelector(':scope > .right-flex-article') || element.children[1];
  const cells = [[columnContent(document, left), columnContent(document, right)]];
  const block = WebImporter.Blocks.createBlock(document, { name: 'Columns', cells });
  element.replaceWith(block);
}
