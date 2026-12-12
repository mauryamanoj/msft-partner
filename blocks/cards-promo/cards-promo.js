import { createOptimizedPicture } from '../../scripts/aem.js';

/**
 * cards-promo: one row per card. Cells: image (optional: desktop + mobile pictures) | body.
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-promo-card';
    const cells = [...row.children];
    const imageCell = cells.find((c) => c.querySelector('picture') && !c.textContent.trim());
    const body = document.createElement('div');
    body.className = 'cards-promo-card-body';
    cells.filter((c) => c !== imageCell).forEach((c) => body.append(...c.childNodes));

    if (imageCell) {
      imageCell.className = 'cards-promo-card-image';
      const pics = [...imageCell.querySelectorAll('picture')];
      if (pics.length > 1) {
        pics[0].classList.add('cards-promo-desktop');
        pics[1].classList.add('cards-promo-mobile');
      }
      imageCell.replaceChildren(...pics.slice(0, 2));
      li.append(imageCell);
    }
    if (body.textContent.trim() || body.children.length) li.append(body);
    if (li.children.length) ul.append(li);
  });

  ul.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const pic = img.closest('picture');
    const optimized = createOptimizedPicture(img.src, img.alt, false, [
      { media: '(min-width: 600px)', width: '900' },
      { width: '750' },
    ]);
    optimized.className = pic.className;
    pic.replaceWith(optimized);
  });
  block.replaceChildren(ul);
}
