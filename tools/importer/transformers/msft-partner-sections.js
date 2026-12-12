/* eslint-disable */
/* global WebImporter */

/**
 * Section transformer for partner.microsoft.com.
 *
 * beforeTransform: resolve each template section (selectors tried in order),
 * walk in reverse and insert an <hr> before every non-first section while the
 * parser targets still exist. Styled sections get a temporary marker on their
 * <hr>; a styled first section gets a temporary marked <hr> as well.
 *
 * afterTransform: walk in reverse again and append a Section Metadata block
 * at the end of each styled section (just before the next section break, or
 * at the end of the document for the last section). Then remove markers and
 * the first section's temporary <hr>.
 */
const MARKER = 'data-excat-section-id';

function findSectionElement(root, section) {
  const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
  for (const sel of selectors) {
    if (!sel) continue;
    try {
      const el = root.querySelector(sel);
      if (el) return el;
    } catch (e) {
      // invalid selector in this environment; try the next one
    }
  }
  return null;
}

export default function transform(hookName, element, payload) {
  const template = payload && payload.template;
  const sections = (template && template.sections) || [];
  if (sections.length < 2) return;
  const document = element.ownerDocument || payload.document;

  if (hookName === 'beforeTransform') {
    // resolve all targets first so DOM edits don't affect later lookups
    const resolved = sections.map((section) => ({
      section,
      el: findSectionElement(element, section),
    }));
    const firstIdx = resolved.findIndex((r) => r.el);

    for (let i = resolved.length - 1; i >= 0; i -= 1) {
      const { section, el } = resolved[i];
      if (!el || !el.parentNode) continue;
      if (i === firstIdx && !section.style) continue;
      const hr = document.createElement('hr');
      if (section.style) hr.setAttribute(MARKER, section.id);
      if (i === firstIdx) hr.setAttribute('data-excat-first-section', 'true');
      el.parentNode.insertBefore(hr, el);
    }
  }

  if (hookName === 'afterTransform') {
    const allHrs = () => [...element.querySelectorAll('hr')];

    for (let i = sections.length - 1; i >= 0; i -= 1) {
      const section = sections[i];
      if (!section.style) continue;
      const marker = element.querySelector(`hr[${MARKER}="${section.id}"]`);
      if (!marker) continue;

      // the section ends right before the next <hr> after its marker
      const hrs = allHrs();
      const next = hrs.find(
        (hr) => hr !== marker
          && (marker.compareDocumentPosition(hr) & 4 /* FOLLOWING */),
      );
      const meta = WebImporter.Blocks.createBlock(document, {
        name: 'Section Metadata',
        cells: { style: section.style },
      });
      if (next && next.parentNode) {
        next.parentNode.insertBefore(meta, next);
      } else {
        // last section: append after the marker's container content
        const container = marker.parentNode;
        container.appendChild(meta);
      }
    }

    element.querySelectorAll(`hr[${MARKER}]`).forEach((hr) => hr.removeAttribute(MARKER));
    element.querySelectorAll('hr[data-excat-first-section]').forEach((hr) => hr.remove());
  }
}
