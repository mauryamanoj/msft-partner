import { readBlockConfig, toClassName, toCamelCase } from '../../scripts/aem.js';

/**
 * Applies authored section metadata to the parent section and removes the table.
 * `style` values (comma-separated) become section classes; other keys become data attributes.
 * @param {Element} block The section-metadata block element
 */
export default function decorate(block) {
  const section = block.closest('.section');
  const config = readBlockConfig(block);

  if (section) {
    Object.entries(config).forEach(([key, value]) => {
      const text = Array.isArray(value) ? value.join(',') : String(value);
      if (key === 'style') {
        text.split(',')
          .map((style) => toClassName(style.trim()))
          .filter(Boolean)
          .forEach((style) => section.classList.add(style));
      } else {
        section.dataset[toCamelCase(key)] = text;
      }
    });
    section.classList.remove('section-metadata-container');
  }

  const wrapper = block.parentElement;
  if (wrapper && wrapper.classList.contains('section-metadata-wrapper')) {
    wrapper.remove();
  } else {
    block.remove();
  }
}
