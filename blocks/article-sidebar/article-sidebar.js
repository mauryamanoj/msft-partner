const SHARE_TARGETS = [
  ['linkedin', 'LinkedIn', (url) => `https://www.linkedin.com/shareArticle?mini=true&url=${url}`],
  ['x', 'X', (url) => `https://twitter.com/share?url=${url}`],
  ['facebook', 'Facebook', (url) => `https://www.facebook.com/sharer/sharer.php?u=${url}`],
];

function buildShareLinks() {
  const canonical = document.querySelector('link[rel="canonical"]');
  const url = encodeURIComponent(canonical ? canonical.href : window.location.href);
  const ul = document.createElement('ul');
  ul.className = 'article-sidebar-share';
  SHARE_TARGETS.forEach(([icon, name, href]) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = href(url);
    a.target = '_blank';
    a.rel = 'noopener';
    a.setAttribute('aria-label', `Share on ${name}`);
    const img = document.createElement('img');
    img.src = `${window.hlx?.codeBasePath || ''}/icons/${icon}.svg`;
    img.alt = '';
    img.width = 20;
    img.height = 20;
    a.append(img);
    li.append(a);
    ul.append(li);
  });
  return ul;
}

/**
 * article-sidebar: rows of [label | content].
 * Empty content: share links for the current page. Links only: tags. List: compact link list.
 */
export default function decorate(block) {
  [...block.children].forEach((row) => {
    const [labelCell, contentCell] = row.children;
    // A row left completely empty by an author (no label, no content) is dropped,
    // so it isn't mistaken for the share row.
    if (!row.textContent.trim() && !row.querySelector('img')) {
      row.remove();
      return;
    }
    row.className = 'article-sidebar-group';
    if (labelCell) labelCell.className = 'article-sidebar-label';
    if (!contentCell) return;
    contentCell.className = 'article-sidebar-content';

    if (!contentCell.textContent.trim() && !contentCell.querySelector('img')) {
      contentCell.replaceChildren(buildShareLinks());
      return;
    }

    const list = contentCell.querySelector('ul, ol');
    if (list) {
      list.classList.add('article-sidebar-list');
      list.querySelectorAll('li').forEach((li) => {
        const meta = [...li.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE);
        const text = meta.map((n) => n.textContent).join('').trim();
        if (!text) return;
        meta.forEach((n) => n.remove());
        const span = document.createElement('span');
        span.className = 'article-sidebar-meta';
        span.textContent = text;
        li.append(span);
      });
      return;
    }

    const links = [...contentCell.querySelectorAll('a')];
    const linkText = links.map((a) => a.textContent).join('').replace(/\s/g, '');
    if (links.length && linkText === contentCell.textContent.replace(/\s/g, '')) {
      links.forEach((a) => a.classList.add('article-sidebar-tag'));
    }
  });
}
