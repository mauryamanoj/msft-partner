/* eslint-disable */
/* global WebImporter */

import columnsAlertNoticeParser from './parsers/columns-alert-notice.js';
import heroSplitParser from './parsers/hero-split.js';
import columnsTwocolParser from './parsers/columns-twocol.js';
import cardsIconLargeParser from './parsers/cards-icon-large.js';
import cardsResourcesParser from './parsers/cards-resources.js';
import devicePartnerHomeTransformer from './transformers/devicepartner-home.js';
import cleanupTransformer from './transformers/msft-partner-cleanup.js';
import sectionsTransformer from './transformers/msft-partner-sections.js';

const PAGE_TEMPLATE = {
  "name": "devicepartner-home",
  "urls": [
    "https://devicepartner.microsoft.com/en-US/"
  ],
  "representativeUrl": "https://devicepartner.microsoft.com/en-US/",
  "description": "Device Partner Center homepage: three notice alerts (default, error, warning), split hero, two-column registration article, large illustrated cards, bordered get-started banner, resource carousel",
  "blocks": [
    {
      "name": "columns-alert-notice",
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
      "name": "columns-twocol",
      "instances": [
        "#main-content > .flex-article.flex-article-twocol"
      ]
    },
    {
      "name": "cards-icon-large",
      "instances": [
        "div.flex-container.no-theme > .flex-cards-tweak:has(> .feed-unit-container)"
      ]
    },
    {
      "name": "cards-resources",
      "instances": [
        ".onecard-gallery-x"
      ]
    }
  ],
  "urlPattern": "/*",
  "sections": [
    {
      "id": "dp1",
      "name": "Scheduled maintenance notice",
      "selector": [
        ".flex-notification-body.dp-alert-default",
        ".flex-notification-body:has(> .flex-notification-container > .flex-alert.alert-info)"
      ],
      "style": "light-grey",
      "blocks": [
        "columns-alert-notice"
      ],
      "defaultContent": []
    },
    {
      "id": "dp2",
      "name": "MSA logins retired notice",
      "selector": [
        ".flex-notification-body.dp-alert-error"
      ],
      "style": null,
      "blocks": [
        "columns-alert-notice"
      ],
      "defaultContent": []
    },
    {
      "id": "dp3",
      "name": "Registration required notice",
      "selector": [
        ".flex-notification-body.dp-alert-warning",
        ".flex-notification-body:has(> .flex-notification-container > .flex-alert.alert-warning)"
      ],
      "style": null,
      "blocks": [
        "columns-alert-notice"
      ],
      "defaultContent": []
    },
    {
      "id": "dp4",
      "name": "Hero",
      "selector": [
        "#main-content > div.ultra:has(> .flex-hero-v2.has-image)",
        "#main-content > div.ultra:nth-of-type(1)"
      ],
      "style": null,
      "blocks": [
        "hero-split"
      ],
      "defaultContent": []
    },
    {
      "id": "dp5",
      "name": "Register for full access",
      "selector": [
        "#main-content > div.flex-article.flex-article-twocol"
      ],
      "style": "divider-top",
      "blocks": [
        "columns-twocol"
      ],
      "defaultContent": []
    },
    {
      "id": "dp6",
      "name": "Resource area cards",
      "selector": [
        "#main-content > div.flex-container.no-theme:has(.feed-unit-container)",
        "#main-content > div.ultra.flex-container.no-theme.no-col"
      ],
      "style": null,
      "blocks": [
        "cards-icon-large"
      ],
      "defaultContent": []
    },
    {
      "id": "dp7",
      "name": "Get started banner",
      "selector": [
        "#main-content > div.ultra:has(> .flex-banner-container)"
      ],
      "style": "bordered, centered",
      "blocks": [],
      "defaultContent": [
        ".flex-banner-content h2",
        ".flex-banner-content .hb1",
        ".flex-banner-content .flex-banner-cta-container"
      ]
    },
    {
      "id": "dp8",
      "name": "Preview resources",
      "selector": [
        "#main-content > div.ultra:has(> .section-header h2)",
        "#main-content > div.ultra:has(> .section-header)"
      ],
      "style": "heading-rule",
      "blocks": [
        "cards-resources"
      ],
      "defaultContent": [
        ".section-header .ultra-header h2"
      ]
    }
  ]
};

// All pages of this template are placed under the /devicepartner folder,
// e.g. https://devicepartner.microsoft.com/en-US/ -> /devicepartner/en-us
const PATH_PREFIX = '/devicepartner';

// Each locale folder has its own header and footer, e.g. /devicepartner/en-us/nav and /devicepartner/en-us/footer.
// The locale is lowercased to match the (lowercased) page path: en-US -> en-us.
function addLocaleNavFooterMetadata(main, document, originalURL) {
  const locale = (new URL(originalURL).pathname.split('/').filter(Boolean)[0] || '').toLowerCase();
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
  'columns-alert-notice': columnsAlertNoticeParser,
  'hero-split': heroSplitParser,
  'columns-twocol': columnsTwocolParser,
  'cards-icon-large': cardsIconLargeParser,
  'cards-resources': cardsResourcesParser,
};
// Late transformers change the DOM (section <hr> markers, shared fragments), so their beforeTransform
// runs after block discovery.
const sectionTransformers = [sectionsTransformer];
const fragmentTransformers = [];
const lateTransformers = [...sectionTransformers, ...fragmentTransformers];
// Page corrections (devicepartner-page-corrections.js, when it exists) run last.
const correctionTransformers = [];
// The Device Partner home transformer runs before cleanup: it tags the notice alerts by colour, removes the
// hidden duplicate article and the empty divider header, and prepares the banner CTA and section heading.
const transformers = [devicePartnerHomeTransformer, cleanupTransformer, ...lateTransformers, ...correctionTransformers];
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
