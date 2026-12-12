/**
 * columns-alert: dismissible alert. One row, two cells: message | CTA.
 * Authors may omit the CTA cell or add extra rows; extra rows are appended to the message.
 */
export default function decorate(block) {
  const rows = [...block.children];
  const firstRow = rows[0];
  if (!firstRow) return;

  const cells = [...firstRow.children];
  const message = document.createElement('div');
  message.className = 'columns-alert-message';
  const cta = document.createElement('div');
  cta.className = 'columns-alert-cta';

  if (cells.length > 1) {
    cells.slice(0, -1).forEach((cell) => message.append(...cell.childNodes));
    cta.append(...cells[cells.length - 1].childNodes);
  } else if (cells[0]) {
    message.append(...cells[0].childNodes);
  }
  rows.slice(1).forEach((row) => [...row.children]
    .forEach((cell) => message.append(...cell.childNodes)));

  // Icon: a leading picture/icon in the message becomes the alert icon.
  const icon = document.createElement('div');
  icon.className = 'columns-alert-icon';
  icon.setAttribute('aria-hidden', 'true');
  const firstEl = message.firstElementChild;
  const authoredIcon = firstEl && (firstEl.matches('picture, .icon')
    ? firstEl
    : (firstEl.children.length === 1 && !firstEl.textContent.trim()
      && firstEl.querySelector('picture, .icon')));
  if (authoredIcon) {
    icon.append(authoredIcon);
    if (firstEl !== authoredIcon && !firstEl.children.length) firstEl.remove();
  }

  const content = document.createElement('div');
  content.className = 'columns-alert-content';
  content.append(icon, message);
  if (cta.textContent.trim() || cta.querySelector('a, picture')) content.append(cta);

  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'columns-alert-close';
  close.setAttribute('aria-label', 'Close');
  close.addEventListener('click', () => {
    const wrapper = block.closest('.columns-alert-wrapper') || block;
    wrapper.hidden = true;
    // the light-grey section paints the alert panel; hide it when the alert was its only content
    const section = wrapper.closest('.section');
    if (section && ![...section.children].some((child) => !child.hidden)) section.hidden = true;
  });

  block.setAttribute('role', 'status');
  block.replaceChildren(content, close);
}
