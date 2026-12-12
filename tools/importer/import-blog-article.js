/* eslint-disable */
/* global WebImporter */

import heroSplitArticleParser from './parsers/hero-split-article.js';
import articleSidebarParser from './parsers/article-sidebar.js';
import columnsAuthorParser from './parsers/columns-author.js';
import cardsCarouselParser from './parsers/cards-carousel.js';
import blogArticleTransformer from './transformers/msft-partner-blog-article.js';
import cleanupTransformer from './transformers/msft-partner-cleanup.js';
import sectionsTransformer from './transformers/msft-partner-sections.js';

const PAGE_TEMPLATE = {
  "name": "blog-article",
  "urls": [
    "https://partner.microsoft.com/en-us/blog/article/copilot-blog-dec-2026"
  ],
  "representativeUrl": "https://partner.microsoft.com/en-us/blog/article/copilot-blog-dec-2026",
  "description": "Partner blog article: breadcrumb, split article hero (featured image, category/date/read time, title, byline), article sidebar (share, topic, related blogs) with article body, about-the-author columns, more-from-category cards carousel, follow-us social links",
  "blocks": [
    {
      "name": "hero-split-article",
      "instances": [
        ".container-article > .article-container",
        ".blog-article-section.hero > .article-container"
      ]
    },
    {
      "name": "article-sidebar",
      "instances": [
        ".article-main-content > .article-content-right",
        ".blog-article-section.article > .article-content-right"
      ]
    },
    {
      "name": "columns-author",
      "instances": [
        ".blog-article-section.author > .blog-article-author"
      ]
    },
    {
      "name": "cards-carousel",
      "instances": [
        ".series-list-container > .series-list-items",
        ".blog-article-section.related > .series-list-items"
      ]
    }
  ],
  "urlPattern": "/*/blog/article/*",
  "sections": [
    {
      "id": "ba1",
      "name": "Breadcrumb",
      "selector": [
        "#main-content > .blog-article-section.breadcrumb"
      ],
      "style": "breadcrumb",
      "blocks": [],
      "defaultContent": [
        "nav.breadcrumb-wrapper ol.breadcrumb"
      ]
    },
    {
      "id": "ba2",
      "name": "Article hero",
      "selector": [
        "#main-content > .blog-article-section.hero"
      ],
      "style": null,
      "blocks": [
        "hero-split-article"
      ],
      "defaultContent": []
    },
    {
      "id": "ba3",
      "name": "Article body",
      "selector": [
        "#main-content > .blog-article-section.article"
      ],
      "style": "article",
      "blocks": [
        "article-sidebar"
      ],
      "defaultContent": [
        "p.blog-desc",
        ".article-content-container"
      ]
    },
    {
      "id": "ba4",
      "name": "About the author",
      "selector": [
        "#main-content > .blog-article-section.author"
      ],
      "style": null,
      "blocks": [
        "columns-author"
      ],
      "defaultContent": []
    },
    {
      "id": "ba5",
      "name": "More from category",
      "selector": [
        "#main-content > .blog-article-section.related"
      ],
      "style": "related",
      "blocks": [
        "cards-carousel"
      ],
      "defaultContent": [
        ".series-list-items h4.list-title"
      ]
    },
    {
      "id": "ba6",
      "name": "Social follow",
      "selector": [
        "#main-content > .blog-article-section.social"
      ],
      "style": "social",
      "blocks": [],
      "defaultContent": [
        ".social-blade #social-follow"
      ]
    }
  ]
};

// All pages of this template are placed under the /partner folder,
// e.g. https://partner.microsoft.com/en-us/blog/article/x -> /partner/en-us/blog/article/x
const PATH_PREFIX = '/partner';

// Adds the page template, and the locale folder's own header and footer, e.g. /partner/en-us/nav and /partner/en-us/footer.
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
  [['template', PAGE_TEMPLATE.name], ['nav', `${base}/nav`], ['footer', `${base}/footer`]].forEach(([key, value]) => {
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
  'hero-split-article': heroSplitArticleParser,
  'article-sidebar': articleSidebarParser,
  'columns-author': columnsAuthorParser,
  'cards-carousel': cardsCarouselParser,
};
// Late transformers change the DOM (section <hr> markers, shared fragments), so their beforeTransform
// runs after block discovery.
const sectionTransformers = [sectionsTransformer];
const fragmentTransformers = [];
const lateTransformers = [...sectionTransformers, ...fragmentTransformers];
// Page corrections (msft-partner-page-corrections.js, when it exists) run last.
const correctionTransformers = [];
// The blog article transformer runs before cleanup: it reads the breadcrumb, the follow-us links and the
// video iframe that cleanup removes, and restructures #main-content into one wrapper per section.
const transformers = [blogArticleTransformer, cleanupTransformer, ...lateTransformers, ...correctionTransformers];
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
