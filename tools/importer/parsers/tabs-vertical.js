/* eslint-disable */
/* global WebImporter */
/**
 * Parser: tabs-vertical
 * Source: .flex-content-switcher-container
 * Model: one row per tab, two cells: tab label | tab content (heading, paragraph, list, CTA).
 * The nav heading + intro ("Your growth starts here") are default content placed
 * before the block in the same section (authoring analysis rc16-s1).
 */
export default function parse(element, { document }) {
  // Prefer the desktop nav; the mobile duplicate (.tabs-section) is removed by cleanup.
  const nav = element.querySelector('.flex-content-switcher-nav:not(.tabs-section)')
    || element.querySelector('.flex-content-switcher-nav');

  // Default content before the block: heading + intro
  const intro = [];
  if (nav) {
    const navHeading = nav.querySelector('.nav-header');
    if (navHeading && navHeading.textContent.trim()) {
      const h2 = document.createElement('h2');
      h2.textContent = navHeading.textContent.trim();
      intro.push(h2);
    }
    const navContent = nav.querySelector('.nav-content');
    if (navContent && navContent.textContent.trim()) {
      const p = document.createElement('p');
      p.textContent = navContent.textContent.trim();
      intro.push(p);
    }
  }

  const panels = [...element.querySelectorAll('.flex-content-switcher-panel .tab-pane, .tab-content > .tab-pane')]
    .filter((p, i, arr) => arr.indexOf(p) === i);
  const tabLinks = nav ? [...nav.querySelectorAll('.flex-content-switcher-navlist a.tab-link, .flex-content-switcher-navlist li > a')]
    .filter((a, i, arr) => arr.indexOf(a) === i) : [];

  const cells = [];
  panels.forEach((pane, index) => {
    // Pair label to panel by href target id, fall back to document order
    const paneId = pane.getAttribute('id');
    const link = tabLinks.find((a) => paneId && a.getAttribute('href') === `#${paneId}`) || tabLinks[index];
    const label = link ? link.textContent.replace(/\s+/g, ' ').trim() : '';

    const content = [];
    const root = pane.querySelector('.ultra') || pane;
    const heading = root.querySelector('h1, h2, h3, h4, h5, h6');
    if (heading) {
      const h = document.createElement('h2');
      h.textContent = heading.textContent.trim();
      content.push(h);
    }
    const body = root.querySelector('.body-copy');
    if (body) {
      [...body.children].forEach((child) => {
        if (child.textContent.trim()) content.push(child);
      });
    }
    root.querySelectorAll(':scope > a[href]').forEach((a) => {
      const text = a.textContent.trim();
      if (!text) return;
      const cta = document.createElement('a');
      cta.href = a.getAttribute('href');
      cta.textContent = text;
      const p = document.createElement('p');
      if (a.classList.contains('button') || a.classList.contains('cta-x-primary')) {
        const strong = document.createElement('strong');
        strong.append(cta);
        p.append(strong);
      } else {
        p.append(cta);
      }
      content.push(p);
    });

    if (label || content.length) cells.push([label, content]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'tabs-vertical', cells });
  if (intro.length) element.before(...intro);
  element.replaceWith(block);
}
