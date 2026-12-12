import { createOptimizedPicture } from '../../scripts/aem.js';

const ARROW = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';

/**
 * carousel: one scroll-snap row of cards with previous/next buttons.
 * Body paragraphs before the heading are meta; a link-only paragraph after it is the CTA.
 */
function decorateCarousel(block, ul) {
  ul.classList.add('cards-carousel-track');
  ul.id = ul.id || `cards-carousel-${Math.random().toString(36).slice(2, 8)}`;

  ul.querySelectorAll('.cards-card-body').forEach((body) => {
    let beforeHeading = !!body.querySelector(':scope > :is(h2, h3, h4, h5, h6)');
    [...body.children].forEach((el) => {
      if (/^H[2-6]$/.test(el.tagName)) beforeHeading = false;
      if (el.tagName !== 'P') return;
      const link = el.querySelector('a');
      if (beforeHeading) el.classList.add('cards-card-meta');
      else if (link && el.textContent.trim() === link.textContent.trim()) el.classList.add('cards-card-cta');
    });
  });

  const nav = document.createElement('div');
  nav.className = 'cards-carousel-nav';
  const buttons = ['Previous', 'Next'].map((label, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `cards-carousel-${i ? 'next' : 'prev'}`;
    button.setAttribute('aria-label', label);
    button.setAttribute('aria-controls', ul.id);
    button.innerHTML = ARROW;
    button.addEventListener('click', () => {
      const card = ul.querySelector('li');
      const gap = parseFloat(getComputedStyle(ul).columnGap) || 0;
      const step = card ? card.offsetWidth + gap : ul.clientWidth;
      ul.scrollBy({ left: i ? step : -step, behavior: 'smooth' });
    });
    nav.append(button);
    return button;
  });

  const update = () => {
    const [prev, next] = buttons;
    prev.disabled = ul.scrollLeft <= 1;
    next.disabled = ul.scrollLeft + ul.clientWidth >= ul.scrollWidth - 1;
  };
  ul.addEventListener('scroll', update, { passive: true });
  // also covers the section becoming visible after it loads
  new ResizeObserver(update).observe(ul);
  block.append(nav);
}

export default function decorate(block) {
  /* change to ul, li */
  const ul = document.createElement('ul');
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((div) => {
      if (div.children.length === 1 && div.querySelector('picture')) div.className = 'cards-card-image';
      else div.className = 'cards-card-body';
    });
    ul.append(li);
  });
  ul.querySelectorAll('picture > img').forEach((img) => img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }])));
  block.replaceChildren(ul);
  if (block.classList.contains('carousel')) decorateCarousel(block, ul);
}
