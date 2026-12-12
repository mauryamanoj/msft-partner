import { createOptimizedPicture } from '../../scripts/aem.js';

function optimize(container) {
  container.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, true, [
      { media: '(min-width: 900px)', width: '1200' },
      { width: '750' },
    ]));
  });
}

/**
 * hero-split: text and CTAs beside an image.
 * Rows: image row (one or two pictures: desktop, then optional mobile) and text row.
 * Row order is not enforced: the row containing pictures and no heading is the media row.
 */
export default function decorate(block) {
  const rows = [...block.children];
  const media = document.createElement('div');
  media.className = 'hero-split-media';
  const content = document.createElement('div');
  content.className = 'hero-split-content';

  rows.forEach((row) => {
    const isMedia = row.querySelector('picture') && !row.querySelector('h1, h2, h3, h4, h5, h6');
    [...row.children].forEach((cell) => {
      if (isMedia) {
        media.append(...cell.querySelectorAll('picture'));
      } else {
        content.append(...cell.childNodes);
      }
    });
  });

  // Pictures mixed into the text cell (authors sometimes put the image there).
  if (!media.children.length) {
    content.querySelectorAll('picture').forEach((pic) => {
      const parent = pic.parentElement;
      media.append(pic);
      if (parent && parent !== content && !parent.textContent.trim() && !parent.children.length) {
        parent.remove();
      }
    });
  }

  [...media.querySelectorAll('picture')].slice(2).forEach((pic) => pic.remove());

  content.querySelectorAll('p').forEach((p) => {
    if (!p.textContent.trim() && !p.children.length) p.remove();
  });

  // Intro (lead) paragraph: the first text paragraph without links.
  const lead = [...content.querySelectorAll('p')].find((p) => !p.querySelector('a, picture'));
  if (lead) lead.classList.add('hero-split-lead');

  // optimize() replaces <picture> elements, so tag desktop/mobile afterwards.
  optimize(media);
  const pictures = [...media.querySelectorAll('picture')];
  if (pictures.length > 1) {
    pictures[0].classList.add('hero-split-desktop');
    pictures[1].classList.add('hero-split-mobile');
  }
  block.replaceChildren(content);
  if (media.children.length) {
    block.append(media);
    block.classList.add('hero-split-has-media');
  }
}
