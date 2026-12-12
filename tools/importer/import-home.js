/* eslint-disable */
/* global WebImporter */

import columnsAlertParser from './parsers/columns-alert.js';
import heroSplitParser from './parsers/hero-split.js';
import cardsPromoParser from './parsers/cards-promo.js';
import cardsTitleBarParser from './parsers/cards-title-bar.js';
import cardsIconParser from './parsers/cards-icon.js';
import tabsVerticalParser from './parsers/tabs-vertical.js';
import cleanupTransformer from './transformers/msft-partner-cleanup.js';
import sectionsTransformer from './transformers/msft-partner-sections.js';

const PAGE_TEMPLATE = {
  "name": "home",
  "urls": [
    "https://partner.microsoft.com/en-us/"
  ],
  "representativeUrl": "https://partner.microsoft.com/en-us/",
  "description": "Microsoft AI Cloud Partner Program homepage: alerts, split hero, promo cards, partnership cards, enrollment steps, vertical benefits tabs, CTA bands",
  "blocks": [
    {
      "name": "columns-alert",
      "instances": [
        ".flex-notification-body .flex-alert"
      ]
    },
    {
      "name": "hero-split",
      "instances": [
        ".flex-hero-v2.has-image"
      ]
    },
    {
      "name": "cards-promo",
      "instances": [
        "div.flex-container.no-theme > .flex-cards-tweak"
      ]
    },
    {
      "name": "cards-title-bar",
      "instances": [
        ".flex-card-container.flex-card-feature"
      ]
    },
    {
      "name": "cards-icon",
      "instances": [
        "div.flex-container.ultra-bg-trans-txt-black > .flex-cards-tweak:has(> .feed-unit-container)"
      ]
    },
    {
      "name": "tabs-vertical",
      "instances": [
        ".flex-content-switcher-container"
      ]
    }
  ],
  "urlPattern": "/*",
  "sections": [
    {
      "id": "rc4",
      "name": "Ignite promo alert",
      "selector": [
        "#mainform > div > .flex-notification-body.ultra",
        "#mainform > div:nth-of-type(1) > div.flex-notification-body.ultra"
      ],
      "style": "light-grey",
      "blocks": [
        "columns-alert"
      ],
      "defaultContent": []
    },
    {
      "id": "rc5",
      "name": "Benefits notification",
      "selector": [
        "#main-content > div.flex-notification-body:nth-of-type(1)"
      ],
      "style": "light-grey",
      "blocks": [
        "columns-alert"
      ],
      "defaultContent": []
    },
    {
      "id": "rc6",
      "name": "Build solutions notification",
      "selector": [
        "#main-content > div.flex-notification-body:nth-of-type(2)"
      ],
      "style": "light-grey",
      "blocks": [
        "columns-alert"
      ],
      "defaultContent": []
    },
    {
      "id": "rc7",
      "name": "Hero",
      "selector": [
        "#main-content > div.ultra:has(> .flex-hero-v2.has-image)",
        "#main-content > div.ultra:nth-of-type(3)"
      ],
      "style": null,
      "blocks": [
        "hero-split"
      ],
      "defaultContent": []
    },
    {
      "id": "rc8",
      "name": "Feature promo cards",
      "selector": [
        "#main-content > div.flex-container.no-theme",
        "#main-content > div.ultra.flex-container.no-theme.no-col"
      ],
      "style": null,
      "blocks": [
        "cards-promo"
      ],
      "defaultContent": []
    },
    {
      "id": "rc9",
      "name": "AI market stat band",
      "selector": [
        "#main-content > div.ultra:has(> .flex-hero.bg-neutral-gray)",
        "#main-content > div.ultra:nth-of-type(5)"
      ],
      "style": "light-grey, centered",
      "blocks": [],
      "defaultContent": [
        ".flex-hero.bg-neutral-gray .reading-panel .ultra-header",
        ".flex-hero.bg-neutral-gray .reading-panel .hb1",
        ".flex-hero.bg-neutral-gray .reading-panel .ultra-cta-panel"
      ]
    },
    {
      "id": "rc10",
      "name": "Paths for partnership intro",
      "selector": [
        "#main-content > div.ultra:nth-of-type(6)"
      ],
      "style": "centered",
      "blocks": [],
      "defaultContent": [
        ".reading-panel .ultra-header",
        ".reading-panel .hb1"
      ]
    },
    {
      "id": "rc11",
      "name": "Paths for partnership cards",
      "selector": [
        "#main-content > div.ultra:has(> .flex-card-container)",
        "#main-content > div.ultra:nth-of-type(7)"
      ],
      "style": null,
      "blocks": [
        "cards-title-bar"
      ],
      "defaultContent": []
    },
    {
      "id": "rc12",
      "name": "Get started intro",
      "selector": [
        "#main-content > div.ultra:nth-of-type(8)"
      ],
      "style": "centered",
      "blocks": [],
      "defaultContent": [
        ".reading-panel .ultra-header",
        ".reading-panel .hb1"
      ]
    },
    {
      "id": "rc13",
      "name": "Enrollment steps",
      "selector": [
        "#main-content > div.flex-container.ultra-bg-trans-txt-black:has(.feed-unit-container)",
        "#main-content > div.ultra.flex-container.ultra-bg-trans-txt-black.no-col.clearfix:nth-of-type(9)"
      ],
      "style": null,
      "blocks": [
        "cards-icon"
      ],
      "defaultContent": []
    },
    {
      "id": "rc15",
      "name": "Program benefits heading",
      "selector": [
        "#main-content > div.ultra:nth-of-type(11)"
      ],
      "style": "centered",
      "blocks": [],
      "defaultContent": [
        ".reading-panel .ultra-header"
      ]
    },
    {
      "id": "rc16",
      "name": "Benefits content switcher",
      "selector": [
        "#main-content > div.flex-container.ultra-bg-trans-txt-black:has(.flex-content-switcher-container)",
        "#main-content > div.ultra.flex-container.ultra-bg-trans-txt-black.no-col.clearfix:nth-of-type(12)"
      ],
      "style": "dark-blue, split",
      "blocks": [
        "tabs-vertical"
      ],
      "defaultContent": [
        ".flex-content-switcher-nav:not(.tabs-section) .nav-header",
        ".flex-content-switcher-nav:not(.tabs-section) .nav-content"
      ]
    },
    {
      "id": "rc18",
      "name": "Become a partner CTA",
      "selector": [
        "#main-content > div.ultra:nth-of-type(14)"
      ],
      "style": "centered",
      "blocks": [],
      "defaultContent": [
        ".reading-panel .ultra-header",
        ".reading-panel .hb1",
        ".reading-panel .ultra-cta-panel"
      ]
    }
  ]
};

// All pages of this template are placed under the /partner folder,
// e.g. https://partner.microsoft.com/en-us/ -> /partner/en-us
const PATH_PREFIX = '/partner';

// Each locale folder has its own header and footer, e.g. /partner/en-us/nav and /partner/en-us/footer.
function addLocaleNavFooterMetadata(main, document, originalURL) {
  const locale = new URL(originalURL).pathname.split('/').filter(Boolean)[0];
  if (!locale) return;
  const base = `${PATH_PREFIX}/${locale}`;
  let table = [...main.querySelectorAll('table')].find((t) => /^\s*metadata\s*$/i.test(t.querySelector('tr')?.textContent || ''));
  if (!table) {
    table = WebImporter.Blocks.createBlock(document, { name: 'Metadata', cells: {} });
    main.append(table);
  }
  const tbody = table.querySelector('tbody') || table;
  [['nav', `${base}/nav`], ['footer', `${base}/footer`]].forEach(([key, value]) => {
    const tr = document.createElement('tr');
    [key, value].forEach((text) => {
      const td = document.createElement('td');
      td.textContent = text;
      tr.append(td);
    });
    tbody.append(tr);
  });
}

const parsers = {
  'columns-alert': columnsAlertParser,
  'hero-split': heroSplitParser,
  'cards-promo': cardsPromoParser,
  'cards-title-bar': cardsTitleBarParser,
  'cards-icon': cardsIconParser,
  'tabs-vertical': tabsVerticalParser,
};
// Late transformers change the DOM (section <hr> markers, shared fragments), so their beforeTransform
// runs after block discovery.
const sectionTransformers = [sectionsTransformer];
const fragmentTransformers = [];
const lateTransformers = [...sectionTransformers, ...fragmentTransformers];
// Page corrections (msft-partner-page-corrections.js, when it exists) run last.
const correctionTransformers = [];
const transformers = [cleanupTransformer, ...lateTransformers, ...correctionTransformers];
const earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
// Catalog selectors (pageInstances, pageCleanup) count the <script> and <hr> elements the importer
// removes before transform, so a catalog template finds its targets in preprocess.
const CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));

function executeTransformers(hookName, element, payload, list = transformers) {
  const enhancedPayload = { ...payload, template: payload.params?.targets?.template || PAGE_TEMPLATE };
  list.forEach((fn) => {
    try { fn(hookName, element, enhancedPayload); }
    catch (e) { console.error(`Transformer failed at ${hookName}:`, e); }
  });
}

function findBlocksOnPage(document, template, url) {
  const pageBlocks = [];
  const pageKey = (u) => {
    try { const { origin, pathname } = new URL(u); return `${origin}${pathname.replace(/\/$/, '')}`; }
    catch { return u; }
  };
  const key = pageKey(url);
  const claim = (blockDef, selector) => {
    let matches = [];
    try { matches = document.querySelectorAll(selector); } catch { return; }
    matches.forEach((element) => {
      if (pageBlocks.some((b) => b.element === element || b.element.contains(element) || element.contains(b.element))) return;
      pageBlocks.push({ name: blockDef.name, selector, element });
    });
  };
  template.blocks.forEach((blockDef) => {
    const entry = Object.entries(blockDef.pageInstances || {}).find(([u]) => pageKey(u) === key);
    (entry ? entry[1] : []).forEach((selector) => claim(blockDef, selector));
  });
  template.blocks.forEach((blockDef) => (blockDef.instances || []).forEach((selector) => claim(blockDef, selector)));
  return pageBlocks;
}

// Runs the early transformers, then marks each block and section target with an attribute: the
// importer re-creates the body before transform, so only attributes survive, not element references.
function markPageTargets(payload) {
  const { document, params } = payload;
  executeTransformers('beforeTransform', document.body, payload, earlyTransformers);
  const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
    element.setAttribute('data-excat-block', String(i));
    return { name, selector };
  });
  const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
    const target = (section.selector || []).map((s) => { try { return document.querySelector(s); } catch { return null; } }).find(Boolean);
    if (!target) return section;
    target.setAttribute('data-excat-section', String(i));
    return { ...section, selector: [`[data-excat-section="${i}"]`] };
  });
  params.targets = { blocks, template: { ...PAGE_TEMPLATE, sections } };
}

export default {
  preprocess: (payload) => {
    if (CATALOG) markPageTargets(payload);
  },
  transform: (payload) => {
    const { document, url, params } = payload;
    const main = document.body;
    params.fragments = [];

    if (!params.targets) markPageTargets(payload);
    const pageBlocks = params.targets.blocks
      .map((block, i) => ({ ...block, element: document.querySelector(`[data-excat-block="${i}"]`) }))
      .filter((block) => block.element);
    executeTransformers('beforeTransform', main, { ...payload, pageBlocks }, lateTransformers);

    pageBlocks.forEach((block) => {
      if (!main.contains(block.element)) return;
      const parser = parsers[block.name];
      if (!parser) return;
      try { parser(block.element, { document, url, params }); }
      catch (e) { console.error(`Failed to parse ${block.name} (${block.selector}):`, e); }
    });

    executeTransformers('afterTransform', main, payload);

    main.appendChild(document.createElement('hr'));
    WebImporter.rules.createMetadata(main, document);
    addLocaleNavFooterMetadata(main, document, params.originalURL);
    WebImporter.rules.transformBackgroundImages(main, document);
    WebImporter.rules.adjustImageUrls(main, url, params.originalURL);

    // A fragment's nodes left `main` before afterTransform: finalize it the same way, without the
    // page-only section breaks and metadata.
    params.fragments.forEach(({ element }) => {
      executeTransformers('afterTransform', element, payload, earlyTransformers);
      WebImporter.rules.transformBackgroundImages(element, document);
      WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
    });

    const rawPath = new URL(params.originalURL).pathname
      .replace(/\/$/, '')
      .replace(/\.html?$/, '');
    const path = WebImporter.FileUtils.sanitizePath(`${PATH_PREFIX}${rawPath === '' ? '/index' : rawPath}`);

    return [{
      element: main,
      path,
      report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) },
    }, ...params.fragments];
  },
};
