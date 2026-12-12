import { createOptimizedPicture } from '../../scripts/aem.js';

/**
 * cards-icon: one row per card. Cells: icon (picture or :icon:) | body (title, text, link).
 * A single cell works too: a leading picture/icon in it is used as the card icon.
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-icon-card';
    const icon = document.createElement('div');
    icon.className = 'cards-icon-card-icon';
    const body = document.createElement('div');
    body.className = 'cards-icon-card-body';

    [...row.children].forEach((cell) => {
      const isIconCell = !cell.textContent.trim() && cell.querySelector('picture, .icon, img');
      if (isIconCell && !icon.children.length) icon.append(...cell.childNodes);
      else body.append(...cell.childNodes);
    });

    if (!icon.children.length) {
      const first = body.firstElementChild;
      if (first && !first.textContent.trim() && first.querySelector('picture, .icon, img')) {
        icon.append(first);
      }
    }

    if (icon.children.length) li.append(icon);
    if (body.textContent.trim() || body.children.length) li.append(body);
    if (li.children.length) ul.append(li);
  });

  ul.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '200' }]));
  });
  block.replaceChildren(ul);
}
