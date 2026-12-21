(function () {
  "use strict";

  const registry = Array.isArray(window.KONTINENTE_REGISTRY) ? window.KONTINENTE_REGISTRY : [];
  const loaderScript = document.currentScript;
  let root = document.querySelector("[data-kontinent-root], [data-page-type='kingdom']");

  start();

  function start() {
    const requestedId = readRequestedId();
    const explicit = ['kontinent', 'reich', 'kingdom', 'id'].some(key => new URLSearchParams(window.location.search).get(key));
    const entry = findEntry(requestedId) || (explicit ? null : findDefaultEntry());

    if (!entry) {
      withRoot(() => renderMissingState(requestedId));
      return;
    }

    const docId = normalizeId(entry.docId || entry.id);
    window.KONTINENTE_CONFIG = {
      ...(window.KONTINENTE_CONFIG || {}),
      registryEntry: entry,
      docId,
      dataPath: entry.data || "",
    };

    document.title = `${entry.name || "Kontinent"} - Aleria`;
    withRoot(() => applyEntryShell(entry, docId));
    loadDataScript(entry);
  }

  function readRequestedId() {
    const params = new URLSearchParams(window.location.search);
    const fallbackId = getRoot()?.dataset.defaultId || loaderScript?.dataset.defaultId || "";
    const explicitId = normalizeId(
      params.get("kontinent")
      || params.get("reich")
      || params.get("kingdom")
      || params.get("id")
    );
    if (explicitId) return explicitId;

    const hashId = normalizeId(window.location.hash.slice(1));
    if (findEntry(hashId)) return hashId;

    return normalizeId(fallbackId);
  }

  function findEntry(id) {
    if (!id) return null;
    return registry.find((entry) => {
      const aliases = [entry.id, entry.slug, ...(entry.aliases || [])].map(normalizeId);
      return aliases.includes(id);
    }) || null;
  }

  function findDefaultEntry() {
    return registry.find((entry) => entry.id === "koenigreich-vorlage") || registry[0] || null;
  }

  function loadDataScript(entry) {
    if (!entry.data) {
      notifyDataReady(null);
      return;
    }

    window.KONTINENTE_DATA = null;
    window.ORT_DATA = null;
    if (entry.dataType === "module") {
      import(resolveFeaturePath(entry.data)).then(({ default: data }) => {
        publishData(entry, data);
      }).catch((error) => {
        console.warn(`Kontinentdaten konnten nicht geladen werden: ${entry.data}`, error);
        notifyDataReady(null);
      });
      return;
    }

    const script = document.createElement("script");
    script.src = resolveFeaturePath(entry.data);
    script.defer = true;
    script.dataset.kontinenteDataScript = entry.id || "";
    script.onload = () => publishData(entry, window.KONTINENTE_DATA || null);
    script.onerror = () => {
      console.warn(`Kontinentdaten konnten nicht geladen werden: ${entry.data}`);
      notifyDataReady(null);
    };
    document.head.appendChild(script);
  }

  async function publishData(entry, data) {
    try {
      const { projectHouseDirectories } = await import(new URL('../../../shared/world-directory/house-projection.mjs?v=20261112b', loaderScript.src));
      data = projectHouseDirectories(data, entry.id, 'territories');
    } catch (error) { console.warn('Hausregister konnte nicht ergänzt werden.', error); }
    window.KONTINENTE_DATA = data;
    window.ORT_DATA = data;
    notifyDataReady(data);
  }

  function notifyDataReady(data) {
    window.dispatchEvent(new CustomEvent("aleria:kontinente:data-ready", {
      detail: {
        config: window.KONTINENTE_CONFIG,
        data,
      },
    }));
  }

  function applyEntryShell(entry, docId) {
    if (document.body?.classList.contains('continent-atlas')) {
      void import('../../../shared/handbook/navigation/page-navigation.mjs');
    }
    const targetRoot = getRoot();
    if (!targetRoot) return;

    targetRoot.dataset.kontinentId = docId;
    targetRoot.dataset.kontinentName = entry.name || docId;
    targetRoot.dataset.kontinentType = entry.type || "";

    targetRoot.querySelectorAll("[data-kontinent-title]").forEach((title) => {
      title.textContent = entry.name || docId;
    });
  }

  function withRoot(callback) {
    const targetRoot = getRoot();
    if (targetRoot) {
      callback(targetRoot);
      return;
    }

    document.addEventListener("DOMContentLoaded", () => {
      const readyRoot = getRoot();
      if (readyRoot) callback(readyRoot);
    }, { once: true });
  }

  function getRoot() {
    if (!root) root = document.querySelector("[data-kontinent-root], [data-page-type='kingdom']");
    return root;
  }

  function resolveFeaturePath(path) {
    if (/^(https?:)?\/\//i.test(path) || path.startsWith("/")) return path;
    const baseUrl = loaderScript?.src ? new URL("../../", loaderScript.src) : new URL("./", window.location.href);
    return new URL(path.replace(/^\.?\//, ""), baseUrl).toString();
  }

  function renderMissingState(requestedId) {
    const targetRoot = getRoot();
    if (!targetRoot) return;

    const message = requestedId
      ? `Kein Kontinent- oder Reichseintrag mit der ID "${escapeHtml(requestedId)}" gefunden.`
      : "Keine Kontinent-ID angegeben.";
    targetRoot.innerHTML = `
      <main class="kingdom-error">
        <h1>Eintrag nicht gefunden</h1>
        <p>${message}</p>
        <section class="kingdom-error-card">
          <h2>Verfügbare Einträge</h2>
          ${registry.map(renderRegistryLink).join("") || "<p>Keine Kontinente registriert.</p>"}
        </section>
      </main>
    `;
  }

  function renderRegistryLink(entry) {
    const hierarchy = (entry.hierarchy || []).map((item) => item.name).filter(Boolean).join(" / ");
    const page = entry.page || "_template/KoenigreichTemplate.html";
    const href = `${resolveFeaturePath(page)}?kontinent=${encodeURIComponent(entry.id)}`;
    return `
      <article class="kingdom-registry-entry">
        <h3><a href="${escapeHtml(href)}">${escapeHtml(entry.name || entry.id)}</a></h3>
        <p>${escapeHtml(hierarchy || "-")}</p>
      </article>
    `;
  }

  function normalizeId(value) {
    return String(value || "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[char]));
  }
})();
