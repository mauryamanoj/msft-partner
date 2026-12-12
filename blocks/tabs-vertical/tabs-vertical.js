let instance = 0;

/**
 * tabs-vertical: one row per tab. Cells: tab label | tab panel content.
 * Rows without content in the second cell still create a tab with an empty panel;
 * rows with no label are skipped.
 */
export default function decorate(block) {
  instance += 1;
  const id = `tabs-vertical-${instance}`;
  const tablist = document.createElement('div');
  tablist.className = 'tabs-vertical-list';
  tablist.setAttribute('role', 'tablist');
  tablist.setAttribute('aria-orientation', 'vertical');
  const panels = document.createElement('div');
  panels.className = 'tabs-vertical-panels';

  const tabs = [];
  [...block.children].forEach((row) => {
    const [labelCell, ...rest] = [...row.children];
    const label = labelCell ? labelCell.textContent.trim() : '';
    if (!label) return;
    const i = tabs.length;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tabs-vertical-tab';
    button.id = `${id}-tab-${i}`;
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-controls', `${id}-panel-${i}`);
    button.textContent = label;

    const panel = document.createElement('div');
    panel.className = 'tabs-vertical-panel';
    panel.id = `${id}-panel-${i}`;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', button.id);
    panel.tabIndex = 0;
    rest.forEach((cell) => panel.append(...cell.childNodes));

    tablist.append(button);
    panels.append(panel);
    tabs.push({ button, panel });
  });

  const select = (index, focus = false) => {
    tabs.forEach(({ button, panel }, i) => {
      const active = i === index;
      button.setAttribute('aria-selected', String(active));
      button.tabIndex = active ? 0 : -1;
      panel.hidden = !active;
    });
    if (focus) tabs[index].button.focus();
  };

  tabs.forEach(({ button }, i) => {
    button.addEventListener('click', () => select(i));
    button.addEventListener('keydown', (e) => {
      const keys = {
        ArrowDown: (i + 1) % tabs.length,
        ArrowRight: (i + 1) % tabs.length,
        ArrowUp: (i - 1 + tabs.length) % tabs.length,
        ArrowLeft: (i - 1 + tabs.length) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      };
      if (e.key in keys) {
        e.preventDefault();
        select(keys[e.key], true);
      }
    });
  });

  block.replaceChildren(tablist, panels);
  if (tabs.length) select(0);
}
