/**
 * cards-title-bar: text-only cards. One row per card; all cells are merged into one card.
 * The first heading becomes the title bar; a trailing link-only paragraph becomes the card link,
 * and the whole card is made clickable through it.
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-title-bar-list';
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-title-bar-card';
    const body = document.createElement('div');
    body.className = 'cards-title-bar-card-body';
    [...row.children].forEach((cell) => body.append(...cell.childNodes));
    if (!body.textContent.trim()) return;

    const heading = body.querySelector('h1, h2, h3, h4, h5, h6');
    if (heading) {
      const bar = document.createElement('div');
      bar.className = 'cards-title-bar-card-title';
      bar.append(heading);
      li.append(bar);
    }

    const paragraphs = [...body.querySelectorAll(':scope > p')];
    const last = paragraphs[paragraphs.length - 1];
    const linkOnly = last && last.querySelectorAll('a').length === 1
      && last.textContent.trim() === last.querySelector('a').textContent.trim();
    li.append(body);
    if (linkOnly) {
      const footer = document.createElement('div');
      footer.className = 'cards-title-bar-card-link';
      footer.append(last);
      li.append(footer);
      const link = footer.querySelector('a');
      li.classList.add('cards-title-bar-clickable');
      li.addEventListener('click', (e) => {
        if (e.target.closest('a')) return;
        if (window.getSelection && String(window.getSelection())) return;
        link.click();
      });
    }
    ul.append(li);
  });
  block.replaceChildren(ul);
}
