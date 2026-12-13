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

  // tools/importer/import-devicepartner-home.js
  var import_devicepartner_home_exports = {};
  __export(import_devicepartner_home_exports, {
    default: () => import_devicepartner_home_default
  });

  // tools/importer/parsers/columns-alert-notice.js
  var INLINE_ATTRS = ["href", "title"];
  function cleanNode(node) {
    node.querySelectorAll("*").forEach((el) => {
      [...el.attributes].forEach((attr) => {
        if (!(el.tagName === "A" && INLINE_ATTRS.includes(attr.name))) el.removeAttribute(attr.name);
      });
    });
    node.querySelectorAll("strong, b, em, i, span").forEach((el) => {
      if (!el.textContent.trim() && !el.querySelector("img, a")) el.remove();
    });
  }
  function blockName(alert) {
    if (alert.classList.contains("alert-warning")) return "Columns Alert (warning)";
    if (alert.classList.contains("alert-info")) return "Columns Alert";
    return "Columns Alert (error)";
  }
  function parse(element, { document }) {
    const alert = element.matches(".flex-alert") ? element : element.querySelector(".flex-alert") || element;
    const body = alert.querySelector(".body-copy, .text-body");
    const messageCell = [];
    if (body) {
      const source = body.cloneNode(true);
      source.querySelectorAll("a.close, .icon").forEach((el) => el.remove());
      cleanNode(source);
      let current = null;
      [...source.childNodes].forEach((node) => {
        const isBlock = node.nodeType === 1 && /^(P|H[1-6]|UL|OL|DIV)$/.test(node.tagName);
        if (isBlock) {
          current = null;
          if (!node.textContent.trim()) return;
          if (node.tagName === "DIV") {
            const p = document.createElement("p");
            p.innerHTML = node.innerHTML.trim();
            messageCell.push(p);
          } else {
            messageCell.push(node);
          }
          return;
        }
        if (node.nodeType === 3 && !node.textContent.trim() && !current) return;
        if (!current) {
          current = document.createElement("p");
          messageCell.push(current);
        }
        current.append(node);
      });
      messageCell.forEach((p) => {
        if (p.firstChild && p.firstChild.nodeType === 3) p.firstChild.textContent = p.firstChild.textContent.replace(/^\s+/, "");
        if (p.lastChild && p.lastChild.nodeType === 3) p.lastChild.textContent = p.lastChild.textContent.replace(/\s+$/, "");
      });
    }
    const cells = [[messageCell]];
    const block = WebImporter.Blocks.createBlock(document, { name: blockName(alert), cells });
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

  // tools/importer/parsers/columns-twocol.js
  var clean = (text) => (text || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
  function ctaParagraph(document, a) {
    const link = document.createElement("a");
    link.href = a.getAttribute("href");
    link.textContent = clean((a.querySelector(".cta-text-span") || a).textContent);
    if (a.getAttribute("title")) link.title = a.getAttribute("title");
    const p = document.createElement("p");
    if (a.matches(".cta-x-primary, .cta-newdesign-primary, .button")) {
      const strong = document.createElement("strong");
      strong.append(link);
      p.append(strong);
    } else if (a.matches(".cta-x-secondary, .cta-newdesign-secondary")) {
      const em = document.createElement("em");
      em.append(link);
      p.append(em);
    } else {
      p.append(link);
    }
    return link.textContent ? p : null;
  }
  function columnContent(document, column) {
    const out = [];
    if (!column) return out;
    [...column.children].forEach((child) => {
      if (/^H[1-4]$/.test(child.tagName)) {
        const h = document.createElement(child.classList.contains("flex-article-header") ? "h2" : child.tagName.toLowerCase());
        h.textContent = clean(child.textContent);
        if (h.textContent) out.push(h);
      } else if (/^H[5-6]$/.test(child.tagName)) {
        const text = clean(child.textContent);
        if (!text) return;
        const p = document.createElement("p");
        const strong = document.createElement("strong");
        strong.textContent = text;
        p.append(strong);
        out.push(p);
      } else if (child.tagName === "A" && child.getAttribute("href")) {
        const p = ctaParagraph(document, child);
        if (p) out.push(p);
      } else if (clean(child.textContent)) {
        const blocks = [...child.querySelectorAll(":scope > p, :scope > ul, :scope > ol, :scope > h3, :scope > h4")];
        if (blocks.length) out.push(...blocks);
        else {
          const p = document.createElement("p");
          p.innerHTML = child.innerHTML.trim();
          out.push(p);
        }
        child.querySelectorAll(":scope > a[href]").forEach((a) => {
          const p = ctaParagraph(document, a);
          if (p) out.push(p);
        });
      }
    });
    return out;
  }
  function parse3(element, { document }) {
    const left = element.querySelector(":scope > .left-flex-article") || element.children[0];
    const right = element.querySelector(":scope > .right-flex-article") || element.children[1];
    const cells = [[columnContent(document, left), columnContent(document, right)]];
    const block = WebImporter.Blocks.createBlock(document, { name: "Columns", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-icon.js
  function parse4(element, { document }) {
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

  // tools/importer/parsers/cards-icon-large.js
  function parse5(element, context) {
    const parent = element.parentNode;
    const next = element.nextSibling;
    parse4(element, context);
    const block = next ? next.previousSibling : parent && parent.lastChild;
    const nameCell = block && block.querySelector && block.querySelector("tr > th, tr > td");
    if (nameCell) nameCell.textContent = "Cards Icon (large)";
  }

  // tools/importer/parsers/cards-resources.js
  var clean2 = (text) => (text || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
  function parse6(element, { document }) {
    const cells = [];
    const seen = /* @__PURE__ */ new Set();
    element.querySelectorAll(".one-card-x").forEach((card) => {
      const titleLink = card.querySelector("h1 a[href], h2 a[href], h3 a[href], h4 a[href], h5 a[href], a.headline-hoverable-target[href]");
      const heading = card.querySelector("h1, h2, h3, h4, h5") || titleLink;
      const title = clean2(heading ? heading.textContent : "");
      const href = titleLink ? titleLink.getAttribute("href") : null;
      const key = card.getAttribute("data-itemid") || href || title;
      if (!title || seen.has(key)) return;
      seen.add(key);
      const imageCell = [];
      const img = card.querySelector(".media-x img") || card.querySelector("img");
      if (img && img.getAttribute("src")) {
        const out = document.createElement("img");
        out.src = img.getAttribute("src");
        out.alt = clean2(img.getAttribute("alt"));
        imageCell.push(out);
      }
      const body = [];
      const info = card.querySelector(".thumbnail-info-x");
      if (info && clean2(info.textContent)) {
        const p = document.createElement("p");
        p.textContent = clean2(info.textContent);
        body.push(p);
      }
      const h3 = document.createElement("h3");
      if (href) {
        const a = document.createElement("a");
        a.href = href;
        a.textContent = title;
        h3.append(a);
      } else {
        h3.textContent = title;
      }
      body.push(h3);
      const desc = card.querySelector(".card-block-x > p, .card-block-x p");
      if (desc && clean2(desc.textContent)) {
        const p = document.createElement("p");
        p.textContent = clean2(desc.textContent);
        body.push(p);
      }
      const date = card.querySelector(".timestamp-x");
      if (date && clean2(date.textContent)) {
        const p = document.createElement("p");
        p.textContent = clean2(date.textContent);
        body.push(p);
      }
      cells.push([imageCell, body]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "Cards (carousel, resources)", cells });
    element.replaceWith(block);
  }

  // tools/importer/transformers/devicepartner-home.js
  var clean3 = (text) => (text || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
  function isDevicePartner(payload) {
    const url = payload && payload.params && payload.params.originalURL || payload && payload.url || "";
    try {
      return /(^|\.)devicepartner\.microsoft\.com$/i.test(new URL(url).hostname);
    } catch (e) {
      return false;
    }
  }
  function transform(hookName, element, payload) {
    if (hookName !== "beforeTransform" || !isDevicePartner(payload)) return;
    const document = element.ownerDocument || payload.document;
    element.querySelectorAll('[style*="loading.gif"]').forEach((el) => el.style.removeProperty("background-image"));
    element.querySelectorAll('img[src*="loading.gif"]').forEach((img) => (img.closest("picture") || img).remove());
    element.querySelectorAll(".flex-notification-body").forEach((wrapper) => {
      const alert = wrapper.querySelector(".flex-alert");
      if (!alert) return;
      let colour = "error";
      if (alert.classList.contains("alert-warning")) colour = "warning";
      else if (alert.classList.contains("alert-info")) colour = "default";
      wrapper.classList.add(`dp-alert-${colour}`);
    });
    element.querySelectorAll("#main-content > .flex-article.flex-article-lower").forEach((el) => el.remove());
    element.querySelectorAll("#main-content > div.ultra").forEach((blade) => {
      const header = blade.querySelector(":scope > .section-header");
      if (header && !clean3(blade.textContent) && !blade.querySelector("img, a[href]")) blade.remove();
    });
    element.querySelectorAll(".flex-banner-container .flex-banner-content").forEach((content) => {
      content.querySelectorAll(".hb1, .rich-text").forEach((div) => {
        if (div.tagName === "P" || !clean3(div.textContent)) return;
        const hasBlocks = div.querySelector("p, ul, ol, h1, h2, h3, h4, h5, h6");
        if (hasBlocks) return;
        const p = document.createElement("p");
        p.innerHTML = div.innerHTML.trim();
        div.replaceWith(p);
      });
      content.querySelectorAll(".flex-banner-cta-container a[href]").forEach((a) => {
        const link = document.createElement("a");
        link.href = a.getAttribute("href");
        link.textContent = clean3(a.textContent);
        if (!link.textContent) return;
        const p = document.createElement("p");
        if (a.matches(".cta-x-primary, .cta-newdesign-primary")) {
          const strong = document.createElement("strong");
          strong.append(link);
          p.append(strong);
        } else {
          const em = document.createElement("em");
          em.append(link);
          p.append(em);
        }
        a.replaceWith(p);
      });
    });
    element.querySelectorAll("#main-content > div.ultra > .section-header .ultra-header h3").forEach((h3) => {
      const h2 = document.createElement("h2");
      h2.textContent = clean3(h3.textContent);
      h3.replaceWith(h2);
    });
  }

  // tools/importer/transformers/msft-partner-cleanup.js
  function transform2(hookName, element, payload) {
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
  function transform3(hookName, element, payload) {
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

  // tools/importer/import-devicepartner-home.js
  var PAGE_TEMPLATE = {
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
  var PATH_PREFIX = "/devicepartner";
  function addLocaleNavFooterMetadata(main, document, originalURL) {
    const locale = (new URL(originalURL).pathname.split("/").filter(Boolean)[0] || "").toLowerCase();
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
    "columns-alert-notice": parse,
    "hero-split": parse2,
    "columns-twocol": parse3,
    "cards-icon-large": parse5,
    "cards-resources": parse6
  };
  var sectionTransformers = [transform3];
  var fragmentTransformers = [];
  var lateTransformers = [...sectionTransformers, ...fragmentTransformers];
  var correctionTransformers = [];
  var transformers = [transform, transform2, ...lateTransformers, ...correctionTransformers];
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
  var import_devicepartner_home_default = {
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
  return __toCommonJS(import_devicepartner_home_exports);
})();
