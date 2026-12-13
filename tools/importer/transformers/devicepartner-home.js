/* eslint-disable */
/* global WebImporter */

/**
 * Page transformer for the Device Partner Center home page (template "devicepartner-home").
 *
 * Acts only on devicepartner.microsoft.com URLs. Runs BEFORE the shared cleanup transformer.
 *
 * beforeTransform:
 *   - tags each notice alert wrapper (.flex-notification-body) with its colour, so the template's
 *     section selectors and the columns-alert-notice parser don't depend on sibling positions:
 *     .dp-alert-default (grey, alert-info), .dp-alert-warning (yellow), .dp-alert-error (pink)
 *   - removes the hidden mobile duplicate of the two-column article (.flex-article-lower)
 *   - removes the empty section header used as a horizontal divider (modelled as the next
 *     section's `divider-top` style)
 *   - "Get started" banner: rich-text div -> <p>, secondary CTA -> <p><em><a></a></em></p>
 *   - "Preview all ..." section header: h3 -> h2
 *   - drops the loading spinner background image (it would become a stray <img> at the page end)
 */
const clean = (text) => (text || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();

function isDevicePartner(payload) {
  const url = (payload && payload.params && payload.params.originalURL) || (payload && payload.url) || '';
  try {
    return /(^|\.)devicepartner\.microsoft\.com$/i.test(new URL(url).hostname);
  } catch (e) {
    return false;
  }
}

export default function transform(hookName, element, payload) {
  if (hookName !== 'beforeTransform' || !isDevicePartner(payload)) return;
  const document = element.ownerDocument || payload.document;

  // loading spinner (computed background image the importer inlines, later turned into an <img>)
  element.querySelectorAll('[style*="loading.gif"]').forEach((el) => el.style.removeProperty('background-image'));
  element.querySelectorAll('img[src*="loading.gif"]').forEach((img) => (img.closest('picture') || img).remove());

  // notice alerts: tag wrapper by colour
  element.querySelectorAll('.flex-notification-body').forEach((wrapper) => {
    const alert = wrapper.querySelector('.flex-alert');
    if (!alert) return;
    let colour = 'error';
    if (alert.classList.contains('alert-warning')) colour = 'warning';
    else if (alert.classList.contains('alert-info')) colour = 'default';
    wrapper.classList.add(`dp-alert-${colour}`);
  });

  // hidden mobile duplicate of the two-column article
  element.querySelectorAll('#main-content > .flex-article.flex-article-lower').forEach((el) => el.remove());

  // empty section headers (horizontal divider only)
  element.querySelectorAll('#main-content > div.ultra').forEach((blade) => {
    const header = blade.querySelector(':scope > .section-header');
    if (header && !clean(blade.textContent) && !blade.querySelector('img, a[href]')) blade.remove();
  });

  // "Get started" banner
  element.querySelectorAll('.flex-banner-container .flex-banner-content').forEach((content) => {
    content.querySelectorAll('.hb1, .rich-text').forEach((div) => {
      if (div.tagName === 'P' || !clean(div.textContent)) return;
      const hasBlocks = div.querySelector('p, ul, ol, h1, h2, h3, h4, h5, h6');
      if (hasBlocks) return;
      const p = document.createElement('p');
      p.innerHTML = div.innerHTML.trim();
      div.replaceWith(p);
    });
    content.querySelectorAll('.flex-banner-cta-container a[href]').forEach((a) => {
      const link = document.createElement('a');
      link.href = a.getAttribute('href');
      link.textContent = clean(a.textContent);
      if (!link.textContent) return;
      const p = document.createElement('p');
      if (a.matches('.cta-x-primary, .cta-newdesign-primary')) {
        const strong = document.createElement('strong');
        strong.append(link);
        p.append(strong);
      } else {
        const em = document.createElement('em');
        em.append(link);
        p.append(em);
      }
      a.replaceWith(p);
    });
  });

  // section header headings -> h2
  element.querySelectorAll('#main-content > div.ultra > .section-header .ultra-header h3').forEach((h3) => {
    const h2 = document.createElement('h2');
    h2.textContent = clean(h3.textContent);
    h3.replaceWith(h2);
  });
}
