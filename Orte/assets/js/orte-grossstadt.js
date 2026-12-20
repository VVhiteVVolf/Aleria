(function () {
  "use strict";

  const page = document.querySelector("[data-orte-static-template]");
  if (!page) return;

  initHeadingAnchors();
  initTextSpacing();
  initPlaceDataBinding();
  // The loader may replace the whole template with the register at DOMContentLoaded.
  if (document.readyState === "complete") initTemplateToc();
  else document.addEventListener("DOMContentLoaded", initTemplateToc, { once: true });
  initBackTopButton();

  function initPlaceDataBinding() {
    document.addEventListener("aleria:orte:data-ready", (event) => {
      applyPlaceData(event.detail?.data || window.ORT_DATA);
    });

    if (window.ORT_DATA) {
      applyPlaceData(window.ORT_DATA);
    }
  }

  function applyPlaceData(data) {
    if (!data?.name) return;

    const catalogEntry = window.ALERIA_CELTIGERNS_PLACES?.find(data.meta?.id || data.name);
    const parentage = data.parentage || {};
    const placeType = data.meta?.type || catalogEntry?.placeType || window.ORTE_CONFIG?.registryEntry?.type || "Ort";
    const governingDomainName = catalogEntry?.domain?.name
      || parentage.domain
      || parentage.lordship
      || parentage.barony
      || parentage.region
      || "Celtigerns Wacht";
    const geographicRegionName = parentage.region
      || parentage.domain
      || parentage.barony
      || governingDomainName;
    const structure = data.structure || {};
    const features = data.features || {};
    const presentation = data.presentation || {};

    page.dataset.orteName = data.name;
    page.dataset.orteType = placeType;

    const primaryTitle = page.querySelector(".grossstadt-template-frame .pt-s-0004");
    if (primaryTitle) primaryTitle.textContent = data.name;

    const infoboxTitle = page.querySelector(".pt-s-0024 .pt-s-0025 b");
    if (infoboxTitle) infoboxTitle.textContent = governingDomainName;

    setMotto(presentation.motto, presentation.mottoSource);

    setStructureValues({
      land: parentage.kingdom || "Cenyr",
      provinz: parentage.county || "Celtigerns Wacht",
      region: geographicRegionName,
      name: data.name,
      "vorherrschender adel": parentage.liege || "...",
      region2: placeType,
      herrschaft: governingDomainName,
      lehnsherr: parentage.liege || "...",
      ...structure,
    });

    const hasDistricts = typeof features.districts === "boolean"
      ? features.districts
      : supportsDistricts(placeType, catalogEntry);
    setFeatureVisibility("districts", hasDistricts);
    setPersonalitiesVisibility(placeType, data.personalities);
    setBuiltEnvironmentHeading(hasDistricts);
    setFeatureVisibility("notice-board", features.noticeBoard !== false);
    renderContextNavigation(data, catalogEntry);
  }

  function setPersonalitiesVisibility(placeType, groups) {
    const showSection = !normalizeLabel(placeType).endsWith("stadt");
    setFeatureVisibility("personalities", showSection);

    // The exported example rows are placeholders, not residents of the place.
    const table = page.querySelector("[data-orte-personalities]");
    const note = page.querySelector("[data-orte-personalities-empty]");
    if (!table || !note) return;
    const empty = showSection && !groups?.length;
    table.hidden = empty;
    note.hidden = !empty;
    note.textContent = empty ? "Für diesen Ort sind noch keine Persönlichkeiten eingetragen." : "";
  }

  function setBuiltEnvironmentHeading(isCity) {
    const heading = page.querySelector('[data-orte-section="built-environment"] h2');
    if (!heading) return;

    heading.textContent = isCity ? "Stadtbild & Architektur" : "Ortsbild & Bauweise";
  }

  function setMotto(motto, source) {
    const lines = page.querySelectorAll(".grossstadt-template-frame > thead .pt-s-0005");
    const quoteLine = lines[0];
    const sourceLine = lines[1];
    if (!quoteLine || !sourceLine) return;

    quoteLine.hidden = motto === "";
    quoteLine.textContent = motto && motto !== "…" ? `„${motto}“` : "…";
    sourceLine.textContent = source ? `– ${source}` : "";
    sourceLine.hidden = !source;
  }

  function supportsDistricts(placeType, catalogEntry) {
    const normalizedType = normalizeLabel(placeType);
    return catalogEntry?.featured === true
      || normalizedType === "großstadt"
      || normalizedType === "grossstadt";
  }

  function setFeatureVisibility(featureName, visible) {
    page.querySelectorAll(`[data-orte-feature="${featureName}"]`).forEach((element) => {
      element.hidden = !visible;
    });
  }

  function setStructureValues(values) {
    const table = page.querySelector(".pt-s-0024");
    if (!table) return;

    let regionIndex = 0;
    Array.from(table.rows).forEach((row) => {
      if (row.cells.length < 2) return;
      const label = normalizeLabel(row.cells[0].textContent);
      if (!label) return;

      let key = label;
      if (label === "region") {
        regionIndex += 1;
        key = regionIndex > 1 ? "region2" : "region";
      }

      const value = values[key];
      if (!value) return;
      row.cells[1].textContent = value;
    });
  }

  function renderContextNavigation(data, catalogEntry) {
    const documentContainer = page.querySelector(".place-document");
    if (!documentContainer) return;

    const navigation = data.navigation || {};
    const parentHref = navigation.parentHref || catalogEntry?.parentHref || "";
    const parentLabel = navigation.parentLabel || catalogEntry?.domain?.name || "Celtigerns Wacht";
    let nav = documentContainer.querySelector(".place-context-nav");

    if (!nav) {
      nav = document.createElement("nav");
      nav.className = "place-context-nav";
      nav.setAttribute("aria-label", "Brotkrumen-Navigation");
      documentContainer.prepend(nav);
    }

    nav.replaceChildren();
    if (parentHref) {
      const parentLink = document.createElement("a");
      parentLink.href = parentHref;
      parentLink.textContent = parentLabel;
      nav.append(parentLink);
    } else {
      nav.append(document.createTextNode(parentLabel));
    }

    const separator = document.createElement("span");
    separator.setAttribute("aria-hidden", "true");
    separator.textContent = "›";
    const current = document.createElement("span");
    current.setAttribute("aria-current", "page");
    current.textContent = data.name;
    nav.append(separator, current);
  }

  function normalizeLabel(value) {
    return String(value || "")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  function initHeadingAnchors() {
    const usedIds = new Set();

    page.querySelectorAll("h2").forEach((heading) => {
      if (!heading.id) {
        heading.id = uniqueId(slugify(heading.textContent), usedIds);
      } else {
        usedIds.add(heading.id);
      }
    });
  }

  function initBackTopButton() {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "place-back-top";
    button.setAttribute("aria-label", "Zum Seitenanfang");
    button.textContent = "↑";
    document.body.appendChild(button);

    button.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    const toggleButton = () => {
      button.classList.toggle("is-visible", window.scrollY > 500);
    };

    window.addEventListener("scroll", toggleButton, { passive: true });
    toggleButton();
  }

  function initTextSpacing() {
    page.querySelectorAll("p").forEach((paragraph) => {
      const text = paragraph.textContent.replace(/\u00a0/g, "").trim();
      const hasMedia = paragraph.querySelector("img, table, iframe, video, audio, .orte-image-slot, [data-orte-image-key]");
      if (!text && !hasMedia) {
        paragraph.classList.add("place-spacer");
      }
    });
  }

  function createChapterLink(heading) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = `#${heading.id}`;
    link.dataset.tocLink = heading.id;
    link.textContent = heading.textContent.trim();
    item.append(link);
    return item;
  }

  function initTemplateToc() {
    const documentContainer = page.querySelector(".place-document");
    const headings = page.querySelectorAll(".grossstadt-template-frame h2");
    if (!documentContainer || !headings.length || document.getElementById("place-template-toc")) return;

    const nav = document.createElement("nav");
    nav.className = "place-template-toc is-collapsed";
    nav.setAttribute("aria-label", "Inhaltsangabe");
    nav.id = "place-template-toc";
    const title = document.createElement("h2");
    title.textContent = "Inhalt";
    const list = document.createElement("ol");
    nav.append(title, list);

    // Data can arrive before or after DOMContentLoaded. Derive both the links
    // and scroll tracking from the visible chapters once the features are set.
    let chapters = [];
    function refreshChapters() {
      chapters = Array.from(headings).filter((heading) => !heading.closest("[hidden]"));
      list.replaceChildren(...chapters.map(createChapterLink));
      updateActiveLink();
    }

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "place-template-toc-toggle";
    toggle.setAttribute("aria-controls", "place-template-toc");
    toggle.setAttribute("aria-expanded", "false");
    toggle.textContent = "Inhalt";

    document.body.appendChild(toggle);
    document.body.appendChild(nav);

    let dismissal;
    function setOpen(open) {
      dismissal?.abort();
      nav.classList.toggle("is-collapsed", !open);
      toggle.setAttribute("aria-expanded", String(open));
      if (!open) return;
      dismissal = new AbortController();
      document.addEventListener("click", (event) => {
        if (!nav.contains(event.target) && !toggle.contains(event.target)) setOpen(false);
      }, { signal: dismissal.signal });
      document.addEventListener("keydown", (event) => {
        if (event.key !== "Escape" || event.defaultPrevented) return;
        setOpen(false);
        toggle.focus();
      }, { signal: dismissal.signal });
    }

    toggle.addEventListener("click", () => {
      setOpen(nav.classList.contains("is-collapsed"));
    });

    nav.addEventListener("click", (event) => {
      const link = event.target.closest("[data-toc-link]");
      if (!link) return;
      const target = document.getElementById(link.dataset.tocLink);
      if (!target) return;
      event.preventDefault();
      setOpen(false);
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
      history.replaceState(null, "", `#${target.id}`);
    });

    const updateActiveLink = throttle(() => {
      const current = chapters.filter((heading) => heading.getBoundingClientRect().top < 140).at(-1) || chapters[0];
      nav.querySelectorAll("[data-toc-link]").forEach((link) => {
        link.classList.toggle("is-active", current && link.dataset.tocLink === current.id);
      });
    }, 120);

    document.addEventListener("aleria:orte:data-ready", refreshChapters);
    window.addEventListener("scroll", updateActiveLink, { passive: true });
    page.addEventListener("aleria:orte:load-error", () => {
      dismissal?.abort();
      document.removeEventListener("aleria:orte:data-ready", refreshChapters);
      window.removeEventListener("scroll", updateActiveLink);
      toggle.remove();
      nav.remove();
    }, { once: true });
    refreshChapters();
  }

  function uniqueId(base, usedIds) {
    const fallback = base || "abschnitt";
    let id = fallback;
    let index = 2;

    while (usedIds.has(id) || document.getElementById(id)) {
      id = `${fallback}-${index}`;
      index += 1;
    }

    usedIds.add(id);
    return id;
  }

  function slugify(value) {
    return String(value || "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/&[a-z0-9#]+;/gi, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  function throttle(fn, delay) {
    let timer = 0;
    return () => {
      if (timer) return;
      timer = window.setTimeout(() => {
        timer = 0;
        fn();
      }, delay);
    };
  }
})();
