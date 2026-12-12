/* eslint-disable */
/* global WebImporter */

/**
 * Cleanup transformer for partner.microsoft.com.
 *
 * beforeTransform: removes global chrome that sits outside the section
 * selectors (header, cookie banner, footer) and fixes in-block blockers
 * (alert close controls, empty alert titles, duplicated tab nav).
 *
 * Elements inside #main-content that would shift :nth-of-type() section
 * selectors (clearfix spacers, social blade) are removed in afterTransform,
 * after the section transformer has resolved its targets.
 */
export default function transform(hookName, element, payload) {
  if (hookName === 'beforeTransform') {
    WebImporter.DOMUtils.remove(element, [
      // global header + skip link + cookie banner (inside #mainform > div:nth-of-type(1))
      '#cookie-banner',
      '#skiptocontent',
      'div.navbar.universal-header-v3',
      'div.navbar-header',
      // global footer
      '#mainform > div:nth-child(3)',
      // non-authorable alert controls
      '.flex-notification-body a.close',
      'h6.alert-title',
      // tabs: duplicated (mobile/desktop) nav list + heading/intro
      '.flex-content-switcher-container > .flex-content-switcher-nav.tabs-section',
      // stylesheet links
      'link',
      'script',
      'style',
      'noscript',
      'iframe',
    ]);
  }

  if (hookName === 'afterTransform') {
    WebImporter.DOMUtils.remove(element, [
      '#main-content > div.social-blade',
      '.social-blade',
      // empty spacer divs only (section containers rc13/rc16 also carry .clearfix)
      '#main-content > div.clearfix:not(.ultra):not(.flex-container)',
      'link',
      'input',
      'script',
      'style',
      'noscript',
    ]);

    // video loading spinner (not content)
    element.querySelectorAll('img[src*="/images/video/loading.gif"]').forEach((img) => {
      const wrapper = img.closest('picture') || img;
      wrapper.remove();
    });

    // default-content CTAs (blocks are already parsed into tables here):
    // primary -> <strong> (button), secondary -> <em> (secondary button)
    element.querySelectorAll('.ultra-cta-panel a').forEach((a) => {
      if (a.closest('table') || a.closest('strong, em')) return;
      let wrapperTag = null;
      if (a.closest('.primary-cta') || a.matches('.cta-newdesign-primary, .cta-x-primary')) wrapperTag = 'strong';
      else if (a.closest('.secondary-cta') || a.matches('.cta-newdesign-secondary, .cta-x-secondary')) wrapperTag = 'em';
      if (!wrapperTag) return;
      const wrapper = element.ownerDocument.createElement(wrapperTag);
      a.replaceWith(wrapper);
      wrapper.append(a);
    });

    // stray empty spans (no class, no children, whitespace only)
    element.querySelectorAll('span').forEach((span) => {
      if (!span.className && span.children.length === 0 && !span.textContent.trim()) {
        span.remove();
      }
    });

    // tracking / behavior attributes
    element.querySelectorAll('[data-spy], [data-target], [onclick]').forEach((el) => {
      el.removeAttribute('data-spy');
      el.removeAttribute('data-target');
      el.removeAttribute('onclick');
    });
  }
}
