/* eslint-disable */
var CustomImportScript = (() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // tools/importer/import-home.js
  var import_home_exports = {};
  __export(import_home_exports, {
    default: () => import_home_default
  });

  // tools/importer/parsers/columns-alert.js
  function parse(element, { document }) {
    const body = element.querySelector(".body-copy, .text-body");
    const messageCell = [];
    if (body) {
      const heading = body.querySelector("h1, h2, h3, h4, h5, h6");
      if (heading) messageCell.push(heading);
      body.querySelectorAll("p").forEach((p) => {
        if (p.textContent.trim()) messageCell.push(p);
      });
    }
    const ctaCell = [];
    const ctaLinks = [...element.querySelectorAll(".cta-block a[href], a.cta-link[href], a.cta-x[href]")].filter((a, i, arr) => !a.classList.contains("close") && arr.indexOf(a) === i);
    ctaLinks.forEach((a) => {
      const link = document.createElement("a");
      link.href = a.getAttribute("href");
      link.textContent = a.textContent.trim();
      const p = document.createElement("p");
      if (a.classList.contains("cta-x-primary") || a.classList.contains("button")) {
        const strong = document.createElement("strong");
        strong.append(link);
        p.append(strong);
      } else {
        p.append(link);
      }
      ctaCell.push(p);
    });
    const cells = [[messageCell, ctaCell]];
    const block = WebImporter.Blocks.createBlock(document, { name: "columns-alert", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/hero-split.js
  function cloneImage(document, img) {
    const out = document.createElement("img");
    out.src = img.getAttribute("src");
    out.alt = img.getAttribute("alt") || "";
    return out;
  }
  function makeLink(document, a) {
    const link = document.createElement("a");
    link.href = a.getAttribute("href");
    const textEl = a.querySelector(".cta-text-span");
    link.textContent = (textEl || a).textContent.trim();
    if (a.getAttribute("title")) link.title = a.getAttribute("title");
    return link;
  }
  function parse2(element, { document }) {
    const mediaCell = [];
    const panel = element.querySelector(".image-panel") || element;
    const desktop = panel.querySelector("img.desktop-image");
    const mobile = panel.querySelector("img.mobile-image");
    const fallback = panel.querySelector("img");
    const primaryImg = desktop || mobile || fallback;
    if (primaryImg && primaryImg.getAttribute("src")) mediaCell.push(cloneImage(document, primaryImg));
    if (desktop && mobile && mobile.getAttribute("src") && mobile.getAttribute("src") !== desktop.getAttribute("src")) {
      mediaCell.push(cloneImage(document, mobile));
    }
    const textCell = [];
    const reading = element.querySelector(".reading-panel") || element;
    const heading = reading.querySelector("h1, h2, h3");
    if (heading) {
      const h1 = document.createElement("h1");
      h1.textContent = heading.textContent.trim();
      textCell.push(h1);
    }
    reading.querySelectorAll(":scope > .hb1, :scope > .bc2, :scope > p").forEach((el) => {
      const text = el.textContent.replace(/\s+/g, " ").trim();
      if (!text) return;
      const p = document.createElement("p");
      p.textContent = text;
      textCell.push(p);
    });
    const ctaPanel = reading.querySelector(".ultra-cta-panel");
    if (ctaPanel) {
      ctaPanel.querySelectorAll("a[href]").forEach((a) => {
        const link = makeLink(document, a);
        if (!link.textContent) return;
        const p = document.createElement("p");
        const isPrimary = a.closest(".primary-cta") || a.classList.contains("cta-x-primary");
        if (isPrimary) {
          const strong = document.createElement("strong");
          strong.append(link);
          p.append(strong);
        } else if (a.closest(".secondary-cta") || a.classList.contains("cta-x-secondary")) {
          const em = document.createElement("em");
          em.append(link);
          p.append(em);
        } else {
          p.append(link);
        }
        textCell.push(p);
      });
    }
    const cells = [];
    if (mediaCell.length) cells.push([mediaCell]);
    cells.push([textCell]);
    const block = WebImporter.Blocks.createBlock(document, { name: "hero-split", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-promo.js
  function cloneImage2(document, img, altFallback) {
    const out = document.createElement("img");
    out.src = img.getAttribute("src");
    out.alt = img.getAttribute("alt") || altFallback || "";
    return out;
  }
  function parse3(element, { document }) {
    const cells = [];
    const cards = [...element.querySelectorAll(".feed-unit-container")];
    cards.forEach((card) => {
      const imageCell = [];
      const panel = card.querySelector(".image-panel");
      if (panel) {
        const desktop = panel.querySelector("img.desktop-image") || panel.querySelector("img.tablet-image") || panel.querySelector("img");
        const mobile = panel.querySelector("img.mobile-image");
        const alt = desktop && desktop.getAttribute("alt") || mobile && mobile.getAttribute("alt") || "";
        if (desktop && desktop.getAttribute("src")) imageCell.push(cloneImage2(document, desktop, alt));
        if (mobile && mobile !== desktop && mobile.getAttribute("src") && (!desktop || mobile.getAttribute("src") !== desktop.getAttribute("src"))) {
          imageCell.push(cloneImage2(document, mobile, alt));
        }
      }
      const bodyCell = [];
      const reading = card.querySelector(".reading-panel") || card;
      const heading = reading.querySelector("h1, h2, h3, h4, h5, h6");
      if (heading) {
        const h = document.createElement(heading.tagName.toLowerCase());
        h.textContent = heading.textContent.trim();
        bodyCell.push(h);
      }
      reading.querySelectorAll(".bc1:not(li), .bc2:not(li), p").forEach((el) => {
        if (el.closest("ul, ol")) return;
        const text = el.textContent.replace(/\s+/g, " ").trim();
        if (!text) return;
        const p = document.createElement("p");
        p.textContent = text;
        bodyCell.push(p);
      });
      reading.querySelectorAll("ul a[href], ol a[href]").forEach((a) => {
        const link = document.createElement("a");
        link.href = a.getAttribute("href");
        link.textContent = a.textContent.trim();
        if (a.getAttribute("title")) link.title = a.getAttribute("title");
        const p = document.createElement("p");
        p.append(link);
        bodyCell.push(p);
      });
      if (imageCell.length || bodyCell.length) cells.push([imageCell, bodyCell]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-promo", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-title-bar.js
  function parse4(element, { document }) {
    const cells = [];
    const cards = [...element.querySelectorAll(".flex-card")];
    cards.forEach((card) => {
      const content = [];
      const titleEl = card.querySelector(".flex-card-title");
      const heading = titleEl && titleEl.querySelector("h1, h2, h3, h4, h5, h6") || card.querySelector("h1, h2, h3, h4, h5, h6");
      const titleText = heading && heading.textContent.trim() || titleEl && (titleEl.getAttribute("title") || titleEl.textContent.trim());
      if (titleText) {
        const h = document.createElement(heading ? heading.tagName.toLowerCase() : "h5");
        h.textContent = titleText;
        content.push(h);
      }
      card.querySelectorAll(".content-panel .body-copy, .content-panel p").forEach((el) => {
        const text = el.textContent.replace(/\s+/g, " ").trim();
        if (!text) return;
        const p = document.createElement("p");
        p.textContent = text;
        content.push(p);
      });
      const cta = card.querySelector(".cta-panel a[href]");
      if (cta && cta.textContent.trim()) {
        const link = document.createElement("a");
        link.href = cta.getAttribute("href");
        link.textContent = cta.textContent.trim();
        const p = document.createElement("p");
        p.append(link);
        content.push(p);
      }
      if (content.length) cells.push([content]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-title-bar", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-icon.js
  function parse5(element, { document }) {
    const cells = [];
    const cards = [...element.querySelectorAll(".feed-unit-container")];
    cards.forEach((card) => {
      const iconCell = [];
      const panel = card.querySelector(".image-panel");
      if (panel) {
        const img = panel.querySelector("img.desktop-image") || panel.querySelector("img.tablet-image") || panel.querySelector("img");
        if (img && img.getAttribute("src")) {
          const alt = [...panel.querySelectorAll("img")].map((i) => i.getAttribute("alt")).find((a) => a && a.trim()) || "";
          const out = document.createElement("img");
          out.src = img.getAttribute("src");
          out.alt = alt;
          iconCell.push(out);
        }
      }
      const bodyCell = [];
      const reading = card.querySelector(".reading-panel") || card;
      const headingLink = reading.querySelector("a[href] h1, a[href] h2, a[href] h3, a[href] h4, a[href] h5, a[href] h6");
      const cardAnchor = headingLink && headingLink.closest("a[href]") || reading.querySelector("ul a[href]") || card.querySelector(".ultra-cta-panel a[href]") || card.querySelector("a[href]");
      const cardHref = cardAnchor ? cardAnchor.getAttribute("href") : null;
      const heading = reading.querySelector("h1, h2, h3, h4, h5, h6");
      if (heading) {
        const h = document.createElement(heading.tagName.toLowerCase());
        const text = heading.textContent.trim();
        if (cardHref) {
          const a = document.createElement("a");
          a.href = cardHref;
          a.textContent = text;
          h.append(a);
        } else {
          h.textContent = text;
        }
        bodyCell.push(h);
      }
      reading.querySelectorAll(".bc1, .bc2, p").forEach((el) => {
        if (el.closest("ul, ol")) return;
        const text = el.textContent.replace(/\s+/g, " ").trim();
        if (!text) return;
        const p = document.createElement("p");
        p.textContent = text;
        bodyCell.push(p);
      });
      reading.querySelectorAll("ul a[href], ol a[href]").forEach((a) => {
        const text = a.textContent.trim();
        if (!text) return;
        const link = document.createElement("a");
        link.href = a.getAttribute("href");
        link.textContent = text;
        const p = document.createElement("p");
        p.append(link);
        bodyCell.push(p);
      });
      if (iconCell.length || bodyCell.length) cells.push([iconCell, bodyCell]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-icon", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/tabs-vertical.js
  function parse6(element, { document }) {
    const nav = element.querySelector(".flex-content-switcher-nav:not(.tabs-section)") || element.querySelector(".flex-content-switcher-nav");
    const intro = [];
    if (nav) {
      const navHeading = nav.querySelector(".nav-header");
      if (navHeading && navHeading.textContent.trim()) {
        const h2 = document.createElement("h2");
        h2.textContent = navHeading.textContent.trim();
        intro.push(h2);
      }
      const navContent = nav.querySelector(".nav-content");
      if (navContent && navContent.textContent.trim()) {
        const p = document.createElement("p");
        p.textContent = navContent.textContent.trim();
        intro.push(p);
      }
    }
    const panels = [...element.querySelectorAll(".flex-content-switcher-panel .tab-pane, .tab-content > .tab-pane")].filter((p, i, arr) => arr.indexOf(p) === i);
    const tabLinks = nav ? [...nav.querySelectorAll(".flex-content-switcher-navlist a.tab-link, .flex-content-switcher-navlist li > a")].filter((a, i, arr) => arr.indexOf(a) === i) : [];
    const cells = [];
    panels.forEach((pane, index) => {
      const paneId = pane.getAttribute("id");
      const link = tabLinks.find((a) => paneId && a.getAttribute("href") === `#${paneId}`) || tabLinks[index];
      const label = link ? link.textContent.replace(/\s+/g, " ").trim() : "";
      const content = [];
      const root = pane.querySelector(".ultra") || pane;
      const heading = root.querySelector("h1, h2, h3, h4, h5, h6");
      if (heading) {
        const h = document.createElement("h2");
        h.textContent = heading.textContent.trim();
        content.push(h);
      }
      const body = root.querySelector(".body-copy");
      if (body) {
        [...body.children].forEach((child) => {
          if (child.textContent.trim()) content.push(child);
        });
      }
      root.querySelectorAll(":scope > a[href]").forEach((a) => {
        const text = a.textContent.trim();
        if (!text) return;
        const cta = document.createElement("a");
        cta.href = a.getAttribute("href");
        cta.textContent = text;
        const p = document.createElement("p");
        if (a.classList.contains("button") || a.classList.contains("cta-x-primary")) {
          const strong = document.createElement("strong");
          strong.append(cta);
          p.append(strong);
        } else {
          p.append(cta);
        }
        content.push(p);
      });
      if (label || content.length) cells.push([label, content]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "tabs-vertical", cells });
    if (intro.length) element.before(...intro);
    element.replaceWith(block);
  }

  // tools/importer/transformers/msft-partner-cleanup.js
  function transform(hookName, element, payload) {
    if (hookName === "beforeTransform") {
      WebImporter.DOMUtils.remove(element, [
        // global header + skip link + cookie banner (inside #mainform > div:nth-of-type(1))
        "#cookie-banner",
        "#skiptocontent",
        "div.navbar.universal-header-v3",
        "div.navbar-header",
        // global footer
        "#mainform > div:nth-child(3)",
        // non-authorable alert controls
        ".flex-notification-body a.close",
        "h6.alert-title",
        // tabs: duplicated (mobile/desktop) nav list + heading/intro
        ".flex-content-switcher-container > .flex-content-switcher-nav.tabs-section",
        // stylesheet links
        "link",
        "script",
        "style",
        "noscript",
        "iframe"
      ]);
    }
    if (hookName === "afterTransform") {
      WebImporter.DOMUtils.remove(element, [
        "#main-content > div.social-blade",
        ".social-blade",
        // empty spacer divs only (section containers rc13/rc16 also carry .clearfix)
        "#main-content > div.clearfix:not(.ultra):not(.flex-container)",
        "link",
        "input",
        "script",
        "style",
        "noscript"
      ]);
      element.querySelectorAll('img[src*="/images/video/loading.gif"]').forEach((img) => {
        const wrapper = img.closest("picture") || img;
        wrapper.remove();
      });
      element.querySelectorAll(".ultra-cta-panel a").forEach((a) => {
        if (a.closest("table") || a.closest("strong, em")) return;
        let wrapperTag = null;
        if (a.closest(".primary-cta") || a.matches(".cta-newdesign-primary, .cta-x-primary")) wrapperTag = "strong";
        else if (a.closest(".secondary-cta") || a.matches(".cta-newdesign-secondary, .cta-x-secondary")) wrapperTag = "em";
        if (!wrapperTag) return;
        const wrapper = element.ownerDocument.createElement(wrapperTag);
        a.replaceWith(wrapper);
        wrapper.append(a);
      });
      element.querySelectorAll("span").forEach((span) => {
        if (!span.className && span.children.length === 0 && !span.textContent.trim()) {
          span.remove();
        }
      });
      element.querySelectorAll("[data-spy], [data-target], [onclick]").forEach((el) => {
        el.removeAttribute("data-spy");
        el.removeAttribute("data-target");
        el.removeAttribute("onclick");
      });
    }
  }

  // tools/importer/transformers/msft-partner-sections.js
  var MARKER = "data-excat-section-id";
  function findSectionElement(root, section) {
    const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
    for (const sel of selectors) {
      if (!sel) continue;
      try {
        const el = root.querySelector(sel);
        if (el) return el;
      } catch (e) {
      }
    }
    return null;
  }
  function transform2(hookName, element, payload) {
    const template = payload && payload.template;
    const sections = template && template.sections || [];
    if (sections.length < 2) return;
    const document = element.ownerDocument || payload.document;
    if (hookName === "beforeTransform") {
      const resolved = sections.map((section) => ({
        section,
        el: findSectionElement(element, section)
      }));
      const firstIdx = resolved.findIndex((r) => r.el);
      for (let i = resolved.length - 1; i >= 0; i -= 1) {
        const { section, el } = resolved[i];
        if (!el || !el.parentNode) continue;
        if (i === firstIdx && !section.style) continue;
        const hr = document.createElement("hr");
        if (section.style) hr.setAttribute(MARKER, section.id);
        if (i === firstIdx) hr.setAttribute("data-excat-first-section", "true");
        el.parentNode.insertBefore(hr, el);
      }
    }
    if (hookName === "afterTransform") {
      const allHrs = () => [...element.querySelectorAll("hr")];
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const section = sections[i];
        if (!section.style) continue;
        const marker = element.querySelector(`hr[${MARKER}="${section.id}"]`);
        if (!marker) continue;
        const hrs = allHrs();
        const next = hrs.find(
          (hr) => hr !== marker && marker.compareDocumentPosition(hr) & 4
        );
        const meta = WebImporter.Blocks.createBlock(document, {
          name: "Section Metadata",
          cells: { style: section.style }
        });
        if (next && next.parentNode) {
          next.parentNode.insertBefore(meta, next);
        } else {
          const container = marker.parentNode;
          container.appendChild(meta);
        }
      }
      element.querySelectorAll(`hr[${MARKER}]`).forEach((hr) => hr.removeAttribute(MARKER));
      element.querySelectorAll("hr[data-excat-first-section]").forEach((hr) => hr.remove());
    }
  }

  // tools/importer/import-home.js
  var PAGE_TEMPLATE = {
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
  var PATH_PREFIX = "/partner";
  function addLocaleNavFooterMetadata(main, document, originalURL) {
    const locale = new URL(originalURL).pathname.split("/").filter(Boolean)[0];
    if (!locale) return;
    const base = `${PATH_PREFIX}/${locale}`;
    let table = [...main.querySelectorAll("table")].find((t) => {
      var _a;
      return /^\s*metadata\s*$/i.test(((_a = t.querySelector("tr")) == null ? void 0 : _a.textContent) || "");
    });
    if (!table) {
      table = WebImporter.Blocks.createBlock(document, { name: "Metadata", cells: {} });
      main.append(table);
    }
    const tbody = table.querySelector("tbody") || table;
    [["nav", `${base}/nav`], ["footer", `${base}/footer`]].forEach(([key, value]) => {
      const tr = document.createElement("tr");
      [key, value].forEach((text) => {
        const td = document.createElement("td");
        td.textContent = text;
        tr.append(td);
      });
      tbody.append(tr);
    });
  }
  var parsers = {
    "columns-alert": parse,
    "hero-split": parse2,
    "cards-promo": parse3,
    "cards-title-bar": parse4,
    "cards-icon": parse5,
    "tabs-vertical": parse6
  };
  var sectionTransformers = [transform2];
  var fragmentTransformers = [];
  var lateTransformers = [...sectionTransformers, ...fragmentTransformers];
  var correctionTransformers = [];
  var transformers = [transform, ...lateTransformers, ...correctionTransformers];
  var earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
  var CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));
  function executeTransformers(hookName, element, payload, list = transformers) {
    var _a, _b;
    const enhancedPayload = __spreadProps(__spreadValues({}, payload), { template: ((_b = (_a = payload.params) == null ? void 0 : _a.targets) == null ? void 0 : _b.template) || PAGE_TEMPLATE });
    list.forEach((fn) => {
      try {
        fn(hookName, element, enhancedPayload);
      } catch (e) {
        console.error(`Transformer failed at ${hookName}:`, e);
      }
    });
  }
  function findBlocksOnPage(document, template, url) {
    const pageBlocks = [];
    const pageKey = (u) => {
      try {
        const { origin, pathname } = new URL(u);
        return `${origin}${pathname.replace(/\/$/, "")}`;
      } catch (e) {
        return u;
      }
    };
    const key = pageKey(url);
    const claim = (blockDef, selector) => {
      let matches = [];
      try {
        matches = document.querySelectorAll(selector);
      } catch (e) {
        return;
      }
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
  function markPageTargets(payload) {
    const { document, params } = payload;
    executeTransformers("beforeTransform", document.body, payload, earlyTransformers);
    const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
      element.setAttribute("data-excat-block", String(i));
      return { name, selector };
    });
    const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
      const target = (section.selector || []).map((s) => {
        try {
          return document.querySelector(s);
        } catch (e) {
          return null;
        }
      }).find(Boolean);
      if (!target) return section;
      target.setAttribute("data-excat-section", String(i));
      return __spreadProps(__spreadValues({}, section), { selector: [`[data-excat-section="${i}"]`] });
    });
    params.targets = { blocks, template: __spreadProps(__spreadValues({}, PAGE_TEMPLATE), { sections }) };
  }
  var import_home_default = {
    preprocess: (payload) => {
      if (CATALOG) markPageTargets(payload);
    },
    transform: (payload) => {
      const { document, url, params } = payload;
      const main = document.body;
      params.fragments = [];
      if (!params.targets) markPageTargets(payload);
      const pageBlocks = params.targets.blocks.map((block, i) => __spreadProps(__spreadValues({}, block), { element: document.querySelector(`[data-excat-block="${i}"]`) })).filter((block) => block.element);
      executeTransformers("beforeTransform", main, __spreadProps(__spreadValues({}, payload), { pageBlocks }), lateTransformers);
      pageBlocks.forEach((block) => {
        if (!main.contains(block.element)) return;
        const parser = parsers[block.name];
        if (!parser) return;
        try {
          parser(block.element, { document, url, params });
        } catch (e) {
          console.error(`Failed to parse ${block.name} (${block.selector}):`, e);
        }
      });
      executeTransformers("afterTransform", main, payload);
      main.appendChild(document.createElement("hr"));
      WebImporter.rules.createMetadata(main, document);
      addLocaleNavFooterMetadata(main, document, params.originalURL);
      WebImporter.rules.transformBackgroundImages(main, document);
      WebImporter.rules.adjustImageUrls(main, url, params.originalURL);
      params.fragments.forEach(({ element }) => {
        executeTransformers("afterTransform", element, payload, earlyTransformers);
        WebImporter.rules.transformBackgroundImages(element, document);
        WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
      });
      const rawPath = new URL(params.originalURL).pathname.replace(/\/$/, "").replace(/\.html?$/, "");
      const path = WebImporter.FileUtils.sanitizePath(`${PATH_PREFIX}${rawPath === "" ? "/index" : rawPath}`);
      return [{
        element: main,
        path,
        report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) }
      }, ...params.fragments];
    }
  };
  return __toCommonJS(import_home_exports);
})();
