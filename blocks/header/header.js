import { getMetadata } from '../../scripts/aem.js';

// media query match that indicates desktop width
const isDesktop = window.matchMedia('(width >= 900px)');

const RECENT_KEY = 'nav-recent-searches';
const RECENT_MAX = 5;
// free space (px) the top-level list must leave before the tools; matches the
// source header's overflow points (all items at 1920px, "More" at 1440px)
const OVERFLOW_RESERVE = 60;

/**
 * Builds the list of URLs to try for the nav fragment.
 * The site path comes from the `nav` metadata (default `/nav`). A leading
 * `/content` is stripped so the same metadata works for local preview
 * (`aem up --html-folder content`, pages under `/content/...`) and DA/EDS.
 * @returns {string[]} candidate fragment URLs, most specific first
 */
function getNavCandidates() {
  const navMeta = getMetadata('nav') || '/nav';
  let sitePath = new URL(navMeta, window.location).pathname
    .replace(/\.plain\.html$/, '')
    .replace(/\.html$/, '')
    .replace(/\/$/, '');
  if (sitePath === '/content' || sitePath.startsWith('/content/')) {
    sitePath = sitePath.slice('/content'.length);
  }
  if (!sitePath) sitePath = '/nav';
  const candidates = [];
  if (window.location.pathname.startsWith('/content/')) {
    candidates.push(`/content${sitePath}.plain.html`);
  }
  candidates.push(`${sitePath}.plain.html`);
  return candidates;
}

/**
 * Resolves relative media URLs in the fragment against the fragment's own URL,
 * so `images/x.png` in /partner/en-us/nav.plain.html does not resolve against
 * the page URL.
 * @param {Element} root fragment root
 * @param {string} baseUrl absolute URL of the fetched fragment
 */
function resolveRelativeMedia(root, baseUrl) {
  const isRelative = (url) => url && !/^(?:[a-z][a-z0-9+.-]*:|\/|#)/i.test(url.trim());
  root.querySelectorAll('img[src]').forEach((img) => {
    const src = img.getAttribute('src');
    if (isRelative(src)) img.setAttribute('src', new URL(src, baseUrl).href);
  });
  root.querySelectorAll('source[srcset], img[srcset]').forEach((el) => {
    const srcset = el.getAttribute('srcset')
      .split(',')
      .map((part) => {
        const [url, ...descriptor] = part.trim().split(/\s+/);
        const resolved = isRelative(url) ? new URL(url, baseUrl).href : url;
        return [resolved, ...descriptor].join(' ');
      })
      .join(', ');
    el.setAttribute('srcset', srcset);
  });
}

/**
 * Fetches the nav fragment and returns its sections.
 * @returns {Promise<Element|null>} element holding the fragment sections
 */
async function loadNavFragment() {
  const candidates = getNavCandidates();
  for (let i = 0; i < candidates.length; i += 1) {
    // eslint-disable-next-line no-await-in-loop
    const resp = await fetch(candidates[i]);
    if (resp.ok) {
      // a template keeps images from loading before their URLs are fixed
      const template = document.createElement('template');
      // eslint-disable-next-line no-await-in-loop
      template.innerHTML = await resp.text();
      const root = document.createElement('div');
      root.append(template.content);
      resolveRelativeMedia(root, new URL(resp.url || candidates[i], window.location).href);
      return root;
    }
  }
  return null;
}

function createButton(className, label) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  const text = document.createElement('span');
  text.className = 'nav-label';
  text.textContent = label;
  button.append(text);
  return button;
}

function addCaret(el) {
  const caret = document.createElement('span');
  caret.className = 'nav-caret';
  caret.setAttribute('aria-hidden', 'true');
  el.append(caret);
}

/**
 * Returns the label element of a list item: its first anchor or text node.
 * @param {Element} li list item
 * @returns {{ text: string, link: HTMLAnchorElement|null }}
 */
function getItemLabel(li) {
  const link = li.querySelector(':scope > a, :scope > p > a');
  if (link) return { text: link.textContent.trim(), link };
  const textNodes = [...li.childNodes]
    .filter((n) => n.nodeType === Node.TEXT_NODE || n.tagName === 'P' || n.tagName === 'STRONG');
  return { text: textNodes.map((n) => n.textContent).join(' ').trim(), link: null };
}

function isPlaceholderHref(link) {
  if (!link) return true;
  const href = link.getAttribute('href') || '';
  return href === '' || href === '#' || /^javascript/i.test(href);
}

/* ---------- dropdown state ---------- */

function closeFlyouts(scope) {
  scope.querySelectorAll('.nav-flyout-trigger[aria-expanded="true"]').forEach((t) => {
    t.setAttribute('aria-expanded', 'false');
  });
}

function closeAllDropdowns(nav, except = null) {
  nav.querySelectorAll('.nav-trigger[aria-expanded="true"]').forEach((trigger) => {
    if (trigger === except) return;
    trigger.setAttribute('aria-expanded', 'false');
    trigger.closest('.nav-drop').classList.remove('is-open');
    closeFlyouts(trigger.closest('.nav-drop'));
  });
}

/**
 * Positions an open dropdown panel inside the nav (desktop only).
 * Wide panels are centred in the header container; narrow panels sit under
 * their trigger and are shifted left when they would overflow.
 */
function positionPanel(nav, item, panel) {
  if (!isDesktop.matches) {
    panel.style.left = '';
    return;
  }
  const navRect = nav.getBoundingClientRect();
  const itemRect = item.getBoundingClientRect();
  const width = panel.offsetWidth;
  const offsetParent = panel.offsetParent || nav;
  const parentLeft = offsetParent.getBoundingClientRect().left;
  // wide panels centre on the header container (the full-width bar, max 1600px)
  const bar = (nav.parentElement || nav).getBoundingClientRect();
  const centre = bar.left + bar.width / 2;
  let left;
  if (width > navRect.width / 2) {
    left = centre - width / 2;
  } else {
    left = Math.min(itemRect.left, navRect.right - width);
  }
  panel.style.left = `${Math.max(left, bar.left) - parentLeft}px`;
}

function toggleDropdown(nav, trigger, force = null) {
  const item = trigger.closest('.nav-drop');
  const panel = item.querySelector(':scope > .nav-dropdown');
  const expanded = force !== null ? !force : trigger.getAttribute('aria-expanded') === 'true';
  if (isDesktop.matches) closeAllDropdowns(nav, trigger);
  trigger.setAttribute('aria-expanded', expanded ? 'false' : 'true');
  item.classList.toggle('is-open', !expanded);
  if (expanded) {
    closeFlyouts(item);
  } else if (panel) {
    positionPanel(nav, item, panel);
  }
}

/**
 * Group headings are accordion toggles on mobile only; on desktop they are
 * static column headings (no button role / expanded state).
 * @param {Element} nav the nav element
 */
function syncGroupToggles(nav) {
  nav.querySelectorAll('.nav-group-toggle').forEach((heading) => {
    if (isDesktop.matches) {
      heading.removeAttribute('role');
      heading.removeAttribute('aria-expanded');
      heading.setAttribute('tabindex', '-1');
    } else {
      heading.setAttribute('role', 'button');
      heading.setAttribute('aria-expanded', 'false');
      heading.removeAttribute('tabindex');
    }
  });
}

/* ---------- builders ---------- */

/**
 * Decorates a dropdown sub list: column groups (heading + links) or a plain list.
 * @param {Element} list the nested <ul>
 */
function decoratePanel(list) {
  list.classList.add('nav-dropdown');
  const items = [...list.children];
  const hasGroups = items.some((li) => li.querySelector(':scope > ul'));
  list.classList.add(hasGroups ? 'nav-dropdown-columns' : 'nav-dropdown-list');
  if (hasGroups) list.style.setProperty('--nav-cols', items.length);
  items.forEach((li) => {
    const sub = li.querySelector(':scope > ul');
    if (sub) {
      li.classList.add('nav-group');
      const { text, link } = getItemLabel(li);
      const heading = link || document.createElement('a');
      if (!link) {
        heading.textContent = text;
        [...li.childNodes].forEach((n) => { if (n !== sub) n.remove(); });
        li.prepend(heading);
      }
      heading.classList.add('nav-group-heading');
      if (isPlaceholderHref(heading)) {
        heading.setAttribute('href', '#');
        heading.classList.add('nav-group-toggle');
        heading.addEventListener('click', (e) => {
          e.preventDefault();
          // group headings only toggle on mobile (accordion); static on desktop
          if (isDesktop.matches) return;
          const open = heading.getAttribute('aria-expanded') === 'true';
          heading.setAttribute('aria-expanded', open ? 'false' : 'true');
        });
      }
      sub.classList.add('nav-group-links');
    } else {
      li.classList.add('nav-dropdown-item');
    }
  });
}

/**
 * Turns a top-level list item into a dropdown (button + panel) or a plain link.
 * @param {Element} nav the nav element
 * @param {Element} li top-level list item
 */
function decorateTopItem(nav, li) {
  li.classList.add('nav-item');
  const sub = li.querySelector(':scope > ul');
  const { text, link } = getItemLabel(li);
  if (sub) {
    li.classList.add('nav-drop');
    const trigger = createButton('nav-trigger', text);
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-haspopup', 'true');
    addCaret(trigger);
    [...li.childNodes].forEach((n) => { if (n !== sub) n.remove(); });
    li.prepend(trigger);
    decoratePanel(sub);
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleDropdown(nav, trigger);
    });
  } else if (link) {
    link.classList.add('nav-link');
    const label = document.createElement('span');
    label.className = 'nav-label';
    label.textContent = link.textContent.trim();
    link.replaceChildren(label);
  }
}

/**
 * Builds the overflow ("More") item: a dropdown holding a copy of every
 * top-level item; the copies are shown only for items that do not fit.
 * @param {Element} nav the nav element
 * @param {Element} list the top-level list
 * @param {string} label overflow label from the fragment
 * @param {Element[]} rawItems undecorated copies of the top-level items
 */
function buildOverflow(nav, list, label, rawItems) {
  const more = document.createElement('li');
  more.className = 'nav-item nav-drop nav-more';
  more.hidden = true;
  const trigger = createButton('nav-trigger', label);
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-haspopup', 'true');
  addCaret(trigger);
  const panel = document.createElement('ul');
  panel.className = 'nav-dropdown nav-dropdown-more';
  rawItems.forEach((li, i) => {
    const copy = document.createElement('li');
    copy.className = 'nav-more-item';
    copy.dataset.index = i;
    copy.hidden = true;
    const { text, link } = getItemLabel(li);
    const sub = li.querySelector(':scope > ul');
    if (sub) {
      const flyTrigger = document.createElement('a');
      flyTrigger.href = '#';
      flyTrigger.className = 'nav-flyout-trigger';
      flyTrigger.setAttribute('role', 'button');
      flyTrigger.setAttribute('aria-expanded', 'false');
      flyTrigger.textContent = text;
      addCaret(flyTrigger);
      const flyout = sub;
      flyout.className = 'nav-flyout';
      flyout.querySelectorAll(':scope > li').forEach((groupLi) => {
        const groupList = groupLi.querySelector(':scope > ul');
        if (!groupList) return;
        groupLi.className = 'nav-group';
        groupList.className = 'nav-flyout-sub';
        const heading = groupLi.querySelector(':scope > a');
        if (heading) {
          heading.classList.add('nav-group-heading');
          if (isPlaceholderHref(heading)) {
            heading.setAttribute('role', 'presentation');
            heading.addEventListener('click', (e) => e.preventDefault());
          }
        }
      });
      flyTrigger.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const open = flyTrigger.getAttribute('aria-expanded') === 'true';
        closeFlyouts(panel);
        flyTrigger.setAttribute('aria-expanded', open ? 'false' : 'true');
      });
      copy.append(flyTrigger, flyout);
    } else if (link) {
      link.className = 'nav-more-link';
      copy.append(link);
    }
    panel.append(copy);
  });
  more.append(trigger, panel);
  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleDropdown(nav, trigger);
  });
  list.append(more);
}

/**
 * Priority+ layout: on desktop, top-level items that do not fit are hidden
 * and listed in the overflow dropdown instead.
 * @param {Element} nav the nav element
 */
function layoutOverflow(nav) {
  const sections = nav.querySelector('.nav-sections');
  const list = sections && sections.querySelector('.nav-list');
  if (!list) return;
  const more = list.querySelector(':scope > .nav-more');
  const items = [...list.querySelectorAll(':scope > .nav-item:not(.nav-more)')];
  const copies = more ? [...more.querySelectorAll('.nav-more-item')] : [];
  items.forEach((item) => { item.hidden = false; });
  copies.forEach((copy) => { copy.hidden = true; });
  if (more) more.hidden = true;
  if (!isDesktop.matches || !more || nav.classList.contains('search-open')) return;

  const available = sections.clientWidth - OVERFLOW_RESERVE;
  if (list.scrollWidth <= available) return;
  more.hidden = false;
  for (let i = items.length - 1; i >= 0 && list.scrollWidth > available; i -= 1) {
    items[i].hidden = true;
    if (copies[i]) copies[i].hidden = false;
  }
}

/* ---------- search ---------- */

function getRecentSearches() {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function saveRecentSearch(term) {
  const recent = [term, ...getRecentSearches().filter((t) => t !== term)].slice(0, RECENT_MAX);
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(recent));
  } catch (e) {
    // storage unavailable: recent searches are optional
  }
}

/**
 * Builds the inline search bar from the fragment's search section.
 * Paragraph order: placeholder, cancel label, recent label, clear label,
 * suggested label; followed by the suggested links list.
 * @param {Element} nav the nav element
 * @param {Element} trigger the search trigger button
 * @param {Element} section the search section from the fragment
 * @param {string} resultsUrl search results URL prefix
 */
function buildSearch(nav, trigger, section, resultsUrl) {
  const texts = [...section.querySelectorAll(':scope > p')].map((p) => p.textContent.trim());
  const [placeholder = '', cancelLabel = '', recentLabel = '', clearLabel = '', suggestedLabel = ''] = texts;
  const suggestedList = section.querySelector(':scope > ul');
  const label = trigger.textContent.trim();

  const bar = document.createElement('div');
  bar.className = 'nav-search';
  bar.hidden = true;

  const form = document.createElement('form');
  form.className = 'nav-search-form';
  form.setAttribute('role', 'search');
  const input = document.createElement('input');
  input.type = 'search';
  input.className = 'nav-search-input';
  input.name = 'q';
  input.placeholder = placeholder;
  input.title = placeholder;
  input.autocomplete = 'off';
  input.setAttribute('aria-label', label);
  const submit = document.createElement('button');
  submit.type = 'submit';
  submit.className = 'nav-search-submit';
  submit.setAttribute('aria-label', label);
  const cancel = document.createElement('button');
  cancel.type = 'button';
  cancel.className = 'nav-search-cancel';
  cancel.textContent = cancelLabel;

  const suggestions = document.createElement('div');
  suggestions.className = 'nav-search-suggestions';
  suggestions.hidden = true;

  const recent = document.createElement('div');
  recent.className = 'nav-search-recent';
  const recentHead = document.createElement('div');
  recentHead.className = 'nav-search-label';
  recentHead.textContent = recentLabel;
  const clear = document.createElement('button');
  clear.type = 'button';
  clear.className = 'nav-search-clear';
  clear.textContent = clearLabel;
  const recentList = document.createElement('ul');
  recent.append(clear, recentHead, recentList);

  const suggested = document.createElement('div');
  suggested.className = 'nav-search-suggested';
  const suggestedHead = document.createElement('div');
  suggestedHead.className = 'nav-search-label';
  suggestedHead.textContent = suggestedLabel;
  suggested.append(suggestedHead);
  if (suggestedList) suggested.append(suggestedList);
  // fragments without suggested links (label or list) get no suggested group
  suggested.hidden = !suggestedList && !suggestedLabel;

  const renderRecent = () => {
    const terms = getRecentSearches();
    recent.hidden = terms.length === 0;
    recentList.replaceChildren(...terms.map((term) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = `${resultsUrl}${encodeURIComponent(term)}`;
      a.textContent = term;
      li.append(a);
      return li;
    }));
  };

  suggestions.append(recent, suggested);
  form.append(input, submit, suggestions);
  bar.append(form, cancel);

  const close = () => {
    bar.hidden = true;
    suggestions.hidden = true;
    nav.classList.remove('search-open');
    trigger.setAttribute('aria-expanded', 'false');
    layoutOverflow(nav);
  };
  const open = () => {
    closeAllDropdowns(nav);
    nav.classList.add('search-open');
    bar.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    input.focus({ preventScroll: true });
  };

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    if (bar.hidden) open(); else close();
  });
  cancel.addEventListener('click', close);
  // the panel only opens when it has recent terms or suggested links to show
  const showSuggestions = () => {
    renderRecent();
    suggestions.hidden = recent.hidden && suggested.hidden;
  };
  input.addEventListener('focus', showSuggestions);
  clear.addEventListener('click', () => {
    try { localStorage.removeItem(RECENT_KEY); } catch (e) { /* ignore */ }
    showSuggestions();
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const term = input.value.trim();
    if (!term) {
      input.focus({ preventScroll: true });
      return;
    }
    saveRecentSearch(term);
    window.location.href = `${resultsUrl}${encodeURIComponent(term)}`;
  });
  bar.addEventListener('keydown', (e) => {
    if (e.code === 'Escape') {
      close();
      trigger.focus();
    }
  });
  document.addEventListener('click', (e) => {
    if (!bar.hidden && !bar.contains(e.target) && !trigger.contains(e.target)) {
      suggestions.hidden = true;
    }
  });
  return bar;
}

/* ---------- mobile menu ---------- */

function toggleMenu(nav, forceExpanded = null) {
  const expanded = forceExpanded !== null ? !forceExpanded : nav.getAttribute('aria-expanded') === 'true';
  const button = nav.querySelector('.nav-hamburger button');
  if (isDesktop.matches) {
    nav.setAttribute('aria-expanded', 'false');
    document.body.style.overflowY = '';
  } else {
    nav.setAttribute('aria-expanded', expanded ? 'false' : 'true');
    document.body.style.overflowY = expanded ? '' : 'hidden';
  }
  if (button) button.setAttribute('aria-label', expanded || isDesktop.matches ? 'Open navigation' : 'Close navigation');
}

/**
 * loads and decorates the header, mainly the nav
 * @param {Element} block The header block element
 */
export default async function decorate(block) {
  const fragment = await loadNavFragment();
  block.textContent = '';
  if (!fragment) return;

  const [brandSection, sectionsSection, toolsSection, searchSection] = [...fragment.children]
    .filter((el) => el.tagName === 'DIV');

  const nav = document.createElement('nav');
  nav.id = 'nav';
  nav.setAttribute('aria-label', 'Main');

  // brand: logo link(s) (desktop first, optional mobile variant) + site wordmark
  const brand = document.createElement('div');
  brand.className = 'nav-brand';
  if (brandSection) {
    const links = [...brandSection.querySelectorAll('a')];
    const logoLinks = links.filter((a) => a.querySelector('img, picture'));
    logoLinks.forEach((a, i) => {
      a.classList.add('nav-logo', i === 0 ? 'nav-logo-desktop' : 'nav-logo-mobile');
      brand.append(a);
    });
    links.filter((a) => !logoLinks.includes(a)).forEach((a) => {
      a.classList.add('nav-wordmark');
      const text = document.createElement('span');
      text.className = 'nav-wordmark-text';
      text.textContent = a.textContent.trim();
      a.replaceChildren(text);
      brand.append(a);
    });
  }

  // sections: top-level list + optional overflow label paragraph
  const sections = document.createElement('div');
  sections.className = 'nav-sections';
  const list = sectionsSection && sectionsSection.querySelector(':scope > ul');
  if (list) {
    list.className = 'nav-list';
    const rawItems = [...list.children].map((li) => li.cloneNode(true));
    [...list.children].forEach((li) => decorateTopItem(nav, li));
    sections.append(list);
    const overflowLabel = sectionsSection.querySelector(':scope > p');
    if (overflowLabel && overflowLabel.textContent.trim()) {
      buildOverflow(nav, list, overflowLabel.textContent.trim(), rawItems);
    }
  }

  // tools: utility links; a link whose text matches the search section becomes the search trigger
  const tools = document.createElement('div');
  tools.className = 'nav-tools';
  let searchBar = null;
  if (toolsSection) {
    const toolLinks = [...toolsSection.querySelectorAll('a')];
    toolLinks.forEach((a, i) => {
      const isSearch = searchSection && /search/i.test(a.getAttribute('href') || '') && !searchBar;
      if (isSearch) {
        const trigger = createButton('nav-search-trigger', a.textContent.trim());
        trigger.dataset.tooltip = a.textContent.trim().toLowerCase();
        trigger.setAttribute('aria-expanded', 'false');
        const icon = document.createElement('span');
        icon.className = 'nav-search-icon';
        icon.setAttribute('aria-hidden', 'true');
        trigger.append(icon);
        tools.append(trigger);
        searchBar = buildSearch(nav, trigger, searchSection, a.href);
      } else {
        a.classList.add('nav-tool-link');
        if (i === toolLinks.length - 1) a.classList.add('nav-tool-last');
        const label = document.createElement('span');
        label.className = 'nav-label';
        label.textContent = a.textContent.trim();
        a.replaceChildren(label);
        tools.append(a);
      }
    });
  }

  // hamburger for mobile
  const hamburger = document.createElement('div');
  hamburger.className = 'nav-hamburger';
  hamburger.innerHTML = `<button type="button" aria-controls="nav" aria-label="Open navigation">
      <span class="nav-hamburger-icon"></span>
    </button>`;
  hamburger.addEventListener('click', () => toggleMenu(nav));

  nav.append(hamburger, brand, sections, tools);
  if (searchBar) nav.append(searchBar);

  // close dropdowns on outside click / Escape
  document.addEventListener('click', (e) => {
    if (!nav.contains(e.target) || !e.target.closest('.nav-drop')) closeAllDropdowns(nav);
  });
  window.addEventListener('keydown', (e) => {
    if (e.code !== 'Escape') return;
    const open = nav.querySelector('.nav-trigger[aria-expanded="true"]');
    if (open) {
      closeAllDropdowns(nav);
      open.focus();
    } else if (!isDesktop.matches && nav.getAttribute('aria-expanded') === 'true') {
      toggleMenu(nav, false);
      nav.querySelector('.nav-hamburger button').focus();
    }
  });
  nav.addEventListener('focusout', (e) => {
    const leftNav = e.relatedTarget && !nav.contains(e.relatedTarget);
    if (isDesktop.matches && leftNav) closeAllDropdowns(nav);
  });

  const navWrapper = document.createElement('div');
  navWrapper.className = 'nav-wrapper';
  navWrapper.append(nav);
  block.append(navWrapper);

  // layout: overflow on desktop, reset state when crossing the breakpoint
  syncGroupToggles(nav);
  toggleMenu(nav, false);
  const relayout = () => {
    const open = nav.querySelector('.nav-trigger[aria-expanded="true"]');
    layoutOverflow(nav);
    if (open && open.offsetParent) {
      const item = open.closest('.nav-drop');
      positionPanel(nav, item, item.querySelector(':scope > .nav-dropdown'));
    } else if (open) {
      closeAllDropdowns(nav);
    }
  };
  isDesktop.addEventListener('change', () => {
    closeAllDropdowns(nav);
    syncGroupToggles(nav);
    toggleMenu(nav, false);
    relayout();
  });
  if (window.ResizeObserver) {
    // header.css may apply after decoration; re-measure whenever the bar or
    // the space available to the top-level list changes size
    const observer = new ResizeObserver(() => relayout());
    [nav, sections, tools].forEach((el) => observer.observe(el));
  } else {
    window.addEventListener('resize', relayout);
  }
  relayout();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
}
