/* eslint-disable */
/* global WebImporter */
/**
 * Parser: columns-author -> block "Columns (author)" (class: columns author)
 * Source: div.blog-article-author (copy of .blog-author-container made by
 * msft-partner-blog-article.js)
 * Model (columns convention: one row, two columns):
 *   cell 1: author headshot (img.img-author)
 *   cell 2: <p>About the author</p> <h2>{name}</h2> <p>{role}</p>
 *           <p><strong><a href="{author page}">Read more by {name}</a></strong></p>
 */
const clean = (text) => (text || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();

export default function parse(element, { document }) {
  const imageCell = [];
  const img = element.querySelector('img.img-author') || element.querySelector('img');
  if (img && img.getAttribute('src')) {
    const out = document.createElement('img');
    out.src = img.getAttribute('src');
    out.alt = clean(img.getAttribute('alt'));
    imageCell.push(out);
  }

  const textCell = [];
  const eyebrow = document.createElement('p');
  eyebrow.textContent = 'About the author';
  textCell.push(eyebrow);

  const nameEl = element.querySelector('.blog-author-title');
  const name = nameEl ? clean(nameEl.textContent) : '';
  if (name) {
    const h2 = document.createElement('h2');
    h2.textContent = name;
    textCell.push(h2);
  }
  const roleEl = element.querySelector('.blog-author-desc');
  const role = roleEl ? clean(roleEl.textContent) : '';
  if (role) {
    const p = document.createElement('p');
    p.textContent = role;
    textCell.push(p);
  }
  const pageLink = (nameEl && nameEl.closest('a[href]')) || element.querySelector('a[href*="/blog/author/"]');
  if (pageLink && name) {
    const p = document.createElement('p');
    const strong = document.createElement('strong');
    const a = document.createElement('a');
    a.href = pageLink.getAttribute('href');
    a.textContent = `Read more by ${name}`;
    strong.append(a);
    p.append(strong);
    textCell.push(p);
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'Columns (author)', cells: [[imageCell, textCell]] });
  element.replaceWith(block);
}
