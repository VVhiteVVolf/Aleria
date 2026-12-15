(function () {
  "use strict";

  const registry = Array.isArray(window.ORTE_REGISTRY) ? window.ORTE_REGISTRY : [];
  const loaderScript = document.currentScript;
  let root = document.querySelector("[data-orte-static-template], [data-orte-root]");

  start();

  function start() {
    const { id: requestedId, explicit } = readPlaceRequest();
    const entry = findEntry(requestedId) || (explicit ? null : findDefaultEntry());

    if (!entry) {
      withRoot(() => renderMissingState(requestedId));
      return;
    }

    const docId = normalizeId(entry.docId || entry.id);
    window.ORTE_CONFIG = {
      ...(window.ORTE_CONFIG || {}),
      registryEntry: entry,
      docId,
      dataPath: entry.data || ""
    };
    document.title = `${entry.name || "Ort"} - Aleria`;
    withRoot(() => applyEntryShell(entry, docId));
    loadDataScript(entry);
  }

  function readPlaceRequest() {
    const params = new URLSearchParams(window.location.search);
    const fallbackId = getRoot()?.dataset.defaultId || "";
    const explicitId = params.get("id") || params.get("ort");
    const hashId = normalizeId(window.location.hash.slice(1));
    return { id: normalizeId(explicitId || (findEntry(hashId) ? hashId : fallbackId)), explicit: Boolean(explicitId) };
  }

  function findEntry(id) {
    if (!id) return null;
    return registry.find((entry) => {
      const aliases = [entry.id, entry.slug, ...(entry.aliases || [])].map(normalizeId);
      return aliases.includes(id);
    }) || null;
  }

  function findDefaultEntry() {
    return registry.find((entry) => entry.id === "grossstadt-vorlage") || registry[0] || null;
  }

  function loadDataScript(entry) {
    if (!entry.data) return;
    window.ORT_DATA = null;
    const script = document.createElement("script");
    script.src = resolveOrtePath(entry.data);
    script.defer = true;
    script.dataset.orteDataScript = entry.id || "";
    script.onload = async () => {
      try {
        const { projectHouseDirectories } = await import(new URL('../../../shared/world-directory/house-projection.mjs?v=20261112b', loaderScript.src));
        window.ORT_DATA = projectHouseDirectories(window.ORT_DATA, entry.id, 'places');
      } catch (error) { console.warn('Hausregister konnte nicht ergänzt werden.', error); }
      document.dispatchEvent(new CustomEvent("aleria:orte:data-ready", {
        detail: {
          entry,
          data: window.ORT_DATA || null,
        },
      }));
    };
    script.onerror = () => {
      console.warn(`Ortsdaten konnten nicht geladen werden: ${entry.data}`);
      withRoot(() => renderErrorState(entry, new Error('Die Ortsdaten sind nicht erreichbar.')));
    };
    document.head.appendChild(script);
  }

  function applyEntryShell(entry, docId) {
    const targetRoot = getRoot();
    if (!targetRoot) return;

    targetRoot.dataset.orteId = docId;
    targetRoot.dataset.orteName = entry.name || docId;
    targetRoot.dataset.orteType = entry.type || "";

    if (entry.status === "template") return;

    const primaryTitle = targetRoot.querySelector(".grossstadt-template-frame .pt-s-0004");
    if (primaryTitle) {
      primaryTitle.textContent = entry.name || docId;
    }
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
    if (!root) {
      root = document.querySelector("[data-orte-static-template], [data-orte-root]");
    }
    return root;
  }

  function resolveOrtePath(path) {
    if (/^(https?:)?\/\//i.test(path) || path.startsWith("/")) return path;
    return new URL(path.replace(/^\.?\//, ""), new URL('../../', loaderScript.src)).href;
  }

  function renderMissingState(requestedId) {
    const targetRoot = getRoot();
    if (!targetRoot) return;

    const message = requestedId
      ? `Kein Ort mit der ID "${escapeHtml(requestedId)}" gefunden.`
      : "Keine Orts-ID angegeben.";
    targetRoot.innerHTML = `
      <section class="place-error">
        <h1>Ort nicht gefunden</h1>
        <p>${message}</p>
        <section class="place-card">
          <h2>Verfügbare Orte</h2>
          ${registry.map(renderRegistryLink).join("") || "<p>Keine Orte registriert.</p>"}
        </section>
      </section>
    `;
  }

  function renderErrorState(entry, error) {
    const targetRoot = getRoot();
    if (!targetRoot) return;

    targetRoot.dispatchEvent(new CustomEvent("aleria:orte:load-error"));
    targetRoot.innerHTML = `
      <section class="place-error" role="alert">
        <h1>${escapeHtml(entry.name || "Ort")}</h1>
        <p>Dieser Ort ist registriert, aber die Daten konnten nicht geladen werden.</p>
        <section class="place-card">
          <h2>Fehler</h2>
          <p>${escapeHtml(error.message || "Unbekannter Ladefehler")}</p>
        </section>
      </section>
    `;
  }

  function renderRegistryLink(entry) {
    const template = entry.type === "zunft" ? "zunft" : "grossstadt";
    const hierarchy = (entry.hierarchy || []).map((item) => item.name).filter(Boolean).join(" / ");
    return `
      <article class="place-registry-entry">
        <h3><a href="/Orte/${template}.html?id=${encodeURIComponent(entry.id)}">${escapeHtml(entry.name || entry.id)}</a></h3>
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
      "'": "&#39;"
    }[char]));
  }
})();
