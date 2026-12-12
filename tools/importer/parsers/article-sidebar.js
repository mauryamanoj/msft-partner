/* eslint-disable */
/* global WebImporter */
/**
 * Parser: article-sidebar -> block "Article Sidebar" (class: article-sidebar)
 * Source: .article-content-right (related blogs column); the topic link is added
 * to it as p.article-topic by msft-partner-blog-article.js.
 * Model: rows of [label | content]
 *   Share         | (empty: share links are generated from the page URL)
 *   Topic         | category link
 *   Related blogs | <ul> of <li><a href>Title</a> Author • N min</li>
 * The decorative "Related Blogs" image and the "Share article" widget are dropped.
 */
const clean = (text) => (text || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();

export default function parse(element, { document }) {
  const cells = [['Share', '']];

  const topic = element.querySelector('.article-topic a[href]');
  if (topic) {
    const a = document.createElement('a');
    a.href = topic.getAttribute('href');
    a.textContent = clean(topic.textContent);
    cells.push(['Topic', a]);
  }

  const ul = document.createElement('ul');
  element.querySelectorAll('.article-author-container h5.article-related-title').forEach((h5) => {
    const item = h5.closest('.article-author-container > div') || h5.parentElement;
    const source = h5.closest('a[href]');
    const li = document.createElement('li');
    if (source) {
      const a = document.createElement('a');
      a.href = source.getAttribute('href');
      a.textContent = clean(h5.textContent);
      li.append(a);
    } else {
      li.append(clean(h5.textContent));
    }
    const meta = item && item.querySelector('.container-item p.item');
    const metaText = meta ? clean(meta.textContent) : '';
    if (metaText) li.append(` ${metaText}`);
    ul.append(li);
  });
  if (ul.children.length) cells.push(['Related blogs', ul]);

  const block = WebImporter.Blocks.createBlock(document, { name: 'Article Sidebar', cells });
  element.replaceWith(block);
}
