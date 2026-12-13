/* eslint-disable */
/* global WebImporter */
/**
 * Parser: columns-alert-notice -> block "Columns Alert" / "Columns Alert (error)" / "Columns Alert (warning)"
 * Source: .flex-notification-body .flex-alert (Device Partner Center notice alerts without CTA)
 * Model: one row, one column (the alert has no CTA column): the message, keeping paragraphs,
 *   bold text and inline links. The columns-alert block treats a single cell as the message.
 *   alert-warning -> (warning), alert-info -> default, any other (alert-danger only) -> (error).
 * The icon and close control are rendered by the block itself.
 */
const INLINE_ATTRS = ['href', 'title'];

function cleanNode(node) {
  node.querySelectorAll('*').forEach((el) => {
    [...el.attributes].forEach((attr) => {
      if (!(el.tagName === 'A' && INLINE_ATTRS.includes(attr.name))) el.removeAttribute(attr.name);
    });
  });
  // empty formatting elements (e.g. <strong></strong>)
  node.querySelectorAll('strong, b, em, i, span').forEach((el) => {
    if (!el.textContent.trim() && !el.querySelector('img, a')) el.remove();
  });
}

function blockName(alert) {
  if (alert.classList.contains('alert-warning')) return 'Columns Alert (warning)';
  if (alert.classList.contains('alert-info')) return 'Columns Alert';
  return 'Columns Alert (error)';
}

export default function parse(element, { document }) {
  const alert = element.matches('.flex-alert') ? element : (element.querySelector('.flex-alert') || element);
  const body = alert.querySelector('.body-copy, .text-body');
  const messageCell = [];

  if (body) {
    const source = body.cloneNode(true);
    source.querySelectorAll('a.close, .icon').forEach((el) => el.remove());
    cleanNode(source);

    // group loose inline content into paragraphs; keep block children as they are
    let current = null;
    [...source.childNodes].forEach((node) => {
      const isBlock = node.nodeType === 1 && /^(P|H[1-6]|UL|OL|DIV)$/.test(node.tagName);
      if (isBlock) {
        current = null;
        if (!node.textContent.trim()) return;
        if (node.tagName === 'DIV') {
          const p = document.createElement('p');
          p.innerHTML = node.innerHTML.trim();
          messageCell.push(p);
        } else {
          messageCell.push(node);
        }
        return;
      }
      if (node.nodeType === 3 && !node.textContent.trim() && !current) return;
      if (!current) {
        current = document.createElement('p');
        messageCell.push(current);
      }
      current.append(node);
    });
    messageCell.forEach((p) => {
      if (p.firstChild && p.firstChild.nodeType === 3) p.firstChild.textContent = p.firstChild.textContent.replace(/^\s+/, '');
      if (p.lastChild && p.lastChild.nodeType === 3) p.lastChild.textContent = p.lastChild.textContent.replace(/\s+$/, '');
    });
  }

  const cells = [[messageCell]];
  const block = WebImporter.Blocks.createBlock(document, { name: blockName(alert), cells });
  element.replaceWith(block);
}
