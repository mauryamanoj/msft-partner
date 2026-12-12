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

  // tools/importer/import-blog-article.js
  var import_blog_article_exports = {};
  __export(import_blog_article_exports, {
    default: () => import_blog_article_default
  });

  // tools/importer/parsers/hero-split-article.js
  var clean = (text) => (text || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
  function link(document, a, text) {
    const out = document.createElement("a");
    out.href = a.getAttribute("href");
    out.textContent = text || clean(a.textContent);
    return out;
  }
  function parse(element, { document }) {
    const cells = [];
    const img = element.querySelector("img.img-article") || element.querySelector(".article-image img");
    if (img && img.getAttribute("src")) {
      const out = document.createElement("img");
      out.src = img.getAttribute("src");
      out.alt = clean(img.getAttribute("alt"));
      cells.push([out]);
    }
    const text = [];
    const items = [...element.querySelectorAll(".blog-author-container .container-item p.item")];
    const categoryItem = items.find((p) => p.querySelector('a[href*="/blog/category/"]'));
    const plainItems = items.filter((p) => p !== categoryItem && !p.querySelector("a")).map((p) => clean(p.textContent)).filter(Boolean);
    const parts = [];
    if (categoryItem) parts.push(link(document, categoryItem.querySelector('a[href*="/blog/category/"]')));
    plainItems.forEach((t) => parts.push(t));
    if (parts.length) {
      const eyebrow = document.createElement("p");
      parts.forEach((part, i) => {
        if (i > 0) eyebrow.append(" \u2022 ");
        eyebrow.append(part);
      });
      text.push(eyebrow);
    }
    const title = element.querySelector("h1.blog-title") || element.querySelector("h1");
    if (title) {
      const h1 = document.createElement("h1");
      h1.textContent = clean(title.textContent);
      text.push(h1);
    }
    const nameEl = element.querySelector(".blog-author-title");
    const roleEl = element.querySelector(".blog-author-desc");
    if (nameEl) {
      const by = document.createElement("p");
      by.append("By ");
      const nameLink = nameEl.closest("a[href]");
      if (nameLink) by.append(link(document, nameLink, clean(nameEl.textContent)));
      else by.append(clean(nameEl.textContent));
      const role = roleEl ? clean(roleEl.textContent) : "";
      if (role) by.append(`, ${role}`);
      text.push(by);
    }
    cells.push([text]);
    const block = WebImporter.Blocks.createBlock(document, { name: "Hero Split (article)", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/article-sidebar.js
  var clean2 = (text) => (text || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
  function parse2(element, { document }) {
    const cells = [["Share", ""]];
    const topic = element.querySelector(".article-topic a[href]");
    if (topic) {
      const a = document.createElement("a");
      a.href = topic.getAttribute("href");
      a.textContent = clean2(topic.textContent);
      cells.push(["Topic", a]);
    }
    const ul = document.createElement("ul");
    element.querySelectorAll(".article-author-container h5.article-related-title").forEach((h5) => {
      const item = h5.closest(".article-author-container > div") || h5.parentElement;
      const source = h5.closest("a[href]");
      const li = document.createElement("li");
      if (source) {
        const a = document.createElement("a");
        a.href = source.getAttribute("href");
        a.textContent = clean2(h5.textContent);
        li.append(a);
      } else {
        li.append(clean2(h5.textContent));
      }
      const meta = item && item.querySelector(".container-item p.item");
      const metaText = meta ? clean2(meta.textContent) : "";
      if (metaText) li.append(` ${metaText}`);
      ul.append(li);
    });
    if (ul.children.length) cells.push(["Related blogs", ul]);
    const block = WebImporter.Blocks.createBlock(document, { name: "Article Sidebar", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns-author.js
  var clean3 = (text) => (text || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
  function parse3(element, { document }) {
    const imageCell = [];
    const img = element.querySelector("img.img-author") || element.querySelector("img");
    if (img && img.getAttribute("src")) {
      const out = document.createElement("img");
      out.src = img.getAttribute("src");
      out.alt = clean3(img.getAttribute("alt"));
      imageCell.push(out);
    }
    const textCell = [];
    const eyebrow = document.createElement("p");
    eyebrow.textContent = "About the author";
    textCell.push(eyebrow);
    const nameEl = element.querySelector(".blog-author-title");
    const name = nameEl ? clean3(nameEl.textContent) : "";
    if (name) {
      const h2 = document.createElement("h2");
      h2.textContent = name;
      textCell.push(h2);
    }
    const roleEl = element.querySelector(".blog-author-desc");
    const role = roleEl ? clean3(roleEl.textContent) : "";
    if (role) {
      const p = document.createElement("p");
      p.textContent = role;
      textCell.push(p);
    }
    const pageLink = nameEl && nameEl.closest("a[href]") || element.querySelector('a[href*="/blog/author/"]');
    if (pageLink && name) {
      const p = document.createElement("p");
      const strong = document.createElement("strong");
      const a = document.createElement("a");
      a.href = pageLink.getAttribute("href");
      a.textContent = `Read more by ${name}`;
      strong.append(a);
      p.append(strong);
      textCell.push(p);
    }
    const block = WebImporter.Blocks.createBlock(document, { name: "Columns (author)", cells: [[imageCell, textCell]] });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-carousel.js
  var clean4 = (text) => (text || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
  function parse4(element, { document }) {
    const cells = [];
    element.querySelectorAll(".series-item-container").forEach((card) => {
      const imageCell = [];
      const img = card.querySelector("img.series-img") || card.querySelector("img");
      if (img && img.getAttribute("src")) {
        const out = document.createElement("img");
        out.src = img.getAttribute("src");
        out.alt = clean4(img.getAttribute("alt"));
        imageCell.push(out);
      }
      const body = [];
      const titleEl = card.querySelector(".series-item-title");
      const titleLink = titleEl && titleEl.closest("a[href]") || card.querySelector('a[href*="/blog/article/"]');
      const href = titleLink ? titleLink.getAttribute("href") : null;
      const date = [...card.querySelectorAll(".container-item p.item")].find((p) => !p.querySelector("a"));
      const readTime = card.querySelector(".container-item-c p.item");
      const meta = [date, readTime].map((p) => p ? clean4(p.textContent) : "").filter(Boolean).join(" \u2022 ");
      if (meta) {
        const p = document.createElement("p");
        p.textContent = meta;
        body.push(p);
      }
      if (titleEl) {
        const h3 = document.createElement("h3");
        const title = clean4(titleEl.textContent);
        if (href) {
          const a = document.createElement("a");
          a.href = href;
          a.textContent = title;
          h3.append(a);
        } else {
          h3.textContent = title;
        }
        body.push(h3);
      }
      const author = card.querySelector('.container-item a[href*="/blog/author/"]');
      if (author && clean4(author.textContent)) {
        const p = document.createElement("p");
        p.textContent = `By ${clean4(author.textContent)}`;
        body.push(p);
      }
      if (href) {
        const p = document.createElement("p");
        const a = document.createElement("a");
        a.href = href;
        a.textContent = "Read more";
        p.append(a);
        body.push(p);
      }
      if (imageCell.length || body.length) cells.push([imageCell, body]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "Cards (carousel)", cells });
    element.replaceWith(block);
  }

  // tools/importer/transformers/msft-partner-blog-article.js
  var SOCIAL_ICONS = [
    [/facebook\.com/i, "facebook"],
    [/(twitter\.com|x\.com)/i, "x"],
    [/linkedin\.com/i, "linkedin"],
    [/youtube\.com/i, "youtube"],
    [/instagram\.com/i, "instagram"]
  ];
  var clean5 = (text) => (text || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
  function el(document, tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => {
      if (k === "class") node.className = v;
      else if (k === "text") node.textContent = v;
      else node.setAttribute(k, v);
    });
    children.forEach((c) => c && node.append(c));
    return node;
  }
  function buildBreadcrumb(document, root) {
    const nav = root.querySelector("nav.breadcrumb-wrapper");
    if (!nav) return null;
    const items = [...nav.querySelectorAll("ol.breadcrumb > li.breadcrumb-item")];
    const list = items.length ? items : [...nav.querySelectorAll("li.breadcrumb-item")];
    const ul = document.createElement("ul");
    list.forEach((li) => {
      const a = li.querySelector("a[href]");
      if (a) {
        let segments = [];
        try {
          segments = new URL(a.href, "https://partner.microsoft.com").pathname.split("/").filter(Boolean);
        } catch (e) {
        }
        if (segments.length <= 1) return;
        ul.append(el(document, "li", {}, [el(document, "a", { href: a.getAttribute("href"), text: clean5(a.textContent) })]));
      } else {
        const text = clean5(li.textContent);
        if (text) ul.append(el(document, "li", { text }));
      }
    });
    return ul.children.length ? ul : null;
  }
  function buildSocialList(document, root) {
    const blade = root.querySelector(".social-blade");
    if (!blade) return null;
    const links = [...blade.querySelectorAll("#social-follow a[href], .socialblade-follow-us a[href], .social-follow-us a[href]")];
    const seen = /* @__PURE__ */ new Set();
    const ul = document.createElement("ul");
    links.forEach((a) => {
      const href = a.getAttribute("href");
      if (!href || seen.has(href)) return;
      const icon = SOCIAL_ICONS.find(([re]) => re.test(href));
      if (!icon) return;
      seen.add(href);
      ul.append(el(document, "li", {}, [el(document, "a", { href, text: `:${icon[1]}:` })]));
    });
    return ul.children.length ? ul : null;
  }
  function isEmptyNode(node) {
    if (node.querySelector && node.querySelector("img, picture, iframe, video, table")) return false;
    return clean5(node.textContent) === "";
  }
  function youtubeLink(document, iframe) {
    const src = (iframe.getAttribute("src") || "").trim();
    if (!src) return null;
    let href = src;
    const m = src.match(/youtube(?:-nocookie)?\.com\/embed\/([\w-]+)/i);
    if (m) href = `https://www.youtube.com/watch?v=${m[1]}`;
    return el(document, "p", {}, [el(document, "a", { href, text: href })]);
  }
  function extractBody(document, container) {
    container.querySelectorAll("iframe").forEach((iframe) => {
      const p = youtubeLink(document, iframe);
      const holder = iframe.parentElement && iframe.parentElement !== container && iframe.parentElement.children.length === 1 ? iframe.parentElement : iframe;
      if (p) holder.replaceWith(p);
      else holder.remove();
    });
    const textNodes = (node) => {
      const walker = document.createTreeWalker(
        node,
        4
        /* SHOW_TEXT */
      );
      const list = [];
      while (walker.nextNode()) list.push(walker.currentNode);
      return list;
    };
    container.querySelectorAll("a, strong, em, b, i, span, sup").forEach((inline) => {
      if (!clean5(inline.textContent)) return;
      const texts = textNodes(inline).filter((t) => t.textContent.length);
      const first = texts[0];
      const last = texts[texts.length - 1];
      if (first && /^\s/.test(first.textContent)) {
        first.textContent = first.textContent.replace(/^\s+/, "");
        inline.before(document.createTextNode(" "));
      }
      if (last && /\s$/.test(last.textContent)) {
        last.textContent = last.textContent.replace(/\s+$/, "");
        inline.after(document.createTextNode(" "));
      }
    });
    container.normalize();
    container.querySelectorAll("[style]").forEach((n) => n.removeAttribute("style"));
    container.querySelectorAll("h1 strong, h2 strong, h3 strong, h4 strong, h5 strong, h6 strong, h1 b, h2 b, h3 b, h4 b, h5 b, h6 b").forEach((s) => s.replaceWith(...s.childNodes));
    const nodes = [];
    [...container.childNodes].forEach((node) => {
      if (node.nodeType === 3) {
        if (clean5(node.textContent)) nodes.push(el(document, "p", { text: clean5(node.textContent) }));
        return;
      }
      if (node.nodeType !== 1) return;
      if (isEmptyNode(node)) return;
      if (node.tagName === "DIV") {
        [...node.childNodes].forEach((c) => {
          if (c.nodeType === 1 && !isEmptyNode(c)) nodes.push(c);
          else if (c.nodeType === 3 && clean5(c.textContent)) nodes.push(el(document, "p", { text: clean5(c.textContent) }));
        });
        return;
      }
      nodes.push(node);
    });
    return nodes;
  }
  function transform(hookName, element, payload) {
    if (hookName === "afterTransform") {
      element.querySelectorAll(".blog-article-section.article span").forEach((span) => {
        if (span.className || span.children.length || span.textContent.length === 0 || clean5(span.textContent)) return;
        span.replaceWith(element.ownerDocument.createTextNode(" "));
      });
      element.querySelectorAll(".blog-article-section.article").forEach((s) => s.normalize());
      return;
    }
    if (hookName !== "beforeTransform") return;
    const article = element.querySelector(".container-article");
    if (!article) return;
    const document = element.ownerDocument || payload.document;
    const mainContent = article.parentElement;
    const section = (name, children) => el(document, "div", { class: `blog-article-section ${name}` }, children);
    const breadcrumb = buildBreadcrumb(document, element);
    const social = buildSocialList(document, element);
    const hero = article.querySelector(".article-container");
    const desc = article.querySelector("p.blog-desc");
    const descText = desc ? clean5(desc.textContent) : "";
    if (desc) desc.remove();
    const authorBox = article.querySelector(".blog-author-container");
    const authorClone = authorBox ? authorBox.cloneNode(true) : null;
    const categoryLink = article.querySelector('.blog-author-container .container-item a[href*="/blog/category/"]');
    const sidebar = article.querySelector(".article-content-right");
    if (sidebar && categoryLink) {
      sidebar.append(el(document, "p", { class: "article-topic" }, [
        el(document, "a", { href: categoryLink.getAttribute("href"), text: clean5(categoryLink.textContent) })
      ]));
    }
    const bodyContainer = article.querySelector(".article-content-container");
    const bodyNodes = bodyContainer ? extractBody(document, bodyContainer) : [];
    const series = article.querySelector(".series-list-items");
    let relatedTitle = "";
    if (series) {
      const title = series.querySelector(".list-title");
      relatedTitle = title ? clean5(title.textContent) : "";
      series.querySelectorAll(":scope > hr").forEach((n) => n.remove());
      if (title) (title.closest(".series-list-items > div") || title).remove();
    }
    const sections = [];
    if (breadcrumb) sections.push(section("breadcrumb", [breadcrumb]));
    if (hero) sections.push(section("hero", [hero]));
    sections.push(section("article", [
      sidebar,
      descText ? el(document, "h2", { text: descText }) : null,
      ...bodyNodes
    ]));
    if (authorClone) {
      sections.push(section("author", [el(document, "div", { class: "blog-article-author" }, [authorClone])]));
    }
    if (series) {
      sections.push(section("related", [
        el(document, "p", { text: "Keep reading" }),
        relatedTitle ? el(document, "h2", { text: relatedTitle }) : null,
        series
      ]));
    }
    if (social) {
      sections.push(section("social", [el(document, "p", { text: "Connect with us on social" }), social]));
    }
    sections.forEach((s) => mainContent.insertBefore(s, article));
    article.remove();
    WebImporter.DOMUtils.remove(element, [
      "nav.breadcrumb-wrapper",
      ".subnav-bar-blog",
      "#mainform > div > .flex-notification-body",
      ".social-blade"
    ]);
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
      element.querySelectorAll("[data-spy], [data-target], [onclick]").forEach((el2) => {
        el2.removeAttribute("data-spy");
        el2.removeAttribute("data-target");
        el2.removeAttribute("onclick");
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
        const el2 = root.querySelector(sel);
        if (el2) return el2;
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
        const { section, el: el2 } = resolved[i];
        if (!el2 || !el2.parentNode) continue;
        if (i === firstIdx && !section.style) continue;
        const hr = document.createElement("hr");
        if (section.style) hr.setAttribute(MARKER, section.id);
        if (i === firstIdx) hr.setAttribute("data-excat-first-section", "true");
        el2.parentNode.insertBefore(hr, el2);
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

  // tools/importer/import-blog-article.js
  var PAGE_TEMPLATE = {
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
    [["template", PAGE_TEMPLATE.name], ["nav", `${base}/nav`], ["footer", `${base}/footer`]].forEach(([key, value]) => {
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
    "hero-split-article": parse,
    "article-sidebar": parse2,
    "columns-author": parse3,
    "cards-carousel": parse4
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
  var import_blog_article_default = {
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
  return __toCommonJS(import_blog_article_exports);
})();
