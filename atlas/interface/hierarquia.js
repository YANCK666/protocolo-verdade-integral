
/* ===================================================
   ATLAS — RevG8.4.1
   Hierarquia funcional das representações
   =================================================== */

(() => {
  "use strict";

  const $ = id => document.getElementById(id);

  const layer = name =>
    document.querySelector(
      `#layerControls [data-layer="${name}"]`
    );

  const checked = control =>
    control ? control.checked : true;

  const registry = new Map();

  let host;
  let pending = false;

  /* Registro das relações hierárquicas.
     Nenhum estado individual é apagado. */

  function register(id, config) {
    registry.set(id, {
      parent: null,
      control: null,
      selectors: [],
      ...config
    });
  }

  function effective(id, visited = new Set()) {
    const item = registry.get(id);

    if (!item) return true;
    if (visited.has(id)) return false;

    visited.add(id);

    const own = item.control
      ? checked(item.control())
      : true;

    const parent = item.parent
      ? effective(item.parent, visited)
      : true;

    return own && parent;
  }

  function synchronize() {
    pending = false;

    if (!host) return;

    for (const [id] of registry) {
      const attribute = "data-hierarchy-" + id;
      const value = effective(id) ? "on" : "off";

      if (host.getAttribute(attribute) !== value) {
        host.setAttribute(attribute, value);
      }
    }
  }

  function schedule() {
    if (pending) return;

    pending = true;
    requestAnimationFrame(synchronize);
  }

  /* A hierarquia é aplicada por CSS.
     Os eventos originais permanecem intactos. */

  function buildStyle() {
    const style = document.createElement("style");

    style.id = "atlas-hierarchy-style";

    const rules = [];

    for (const [id, item] of registry) {
      for (const selector of item.selectors) {
        rules.push(`
          #mapwrap[data-hierarchy-${id}="off"]
          ${selector} {
            display: none !important;
          }
        `);
      }
    }

    style.textContent = rules.join("\n");

    document.head.append(style);
  }

  function init() {
    host = $("mapwrap");

    if (!host || window.atlasHierarchy) return;

    /* ==========================================
       SUPERFÍCIE
       ========================================== */

    register("territorio", {
      control: () => layer("borders"),

      selectors: [
        "#landGroup",
        "#atlasTerritoryVisual",
        "#stateBorders",
        "#stateLabels",
        "#searchHighlight",
        "#rgNight",

        "#v3-landGroup",
        "#v3-atlasTerritoryVisual",
        "#v3-stateBorders",
        "#v3-stateLabels",
        "#v3-searchHighlight",
        "#v3-rgNight"
      ]
    });

    register("divisas", {
      parent: "territorio",
      control: () => $("stateToggle"),

      selectors: [
        "#stateBorders",
        "#v3-stateBorders"
      ]
    });

    register("nomes-estaduais", {
      parent: "territorio",
      control: () => $("stateNameToggle"),

      selectors: [
        "#stateLabels",
        "#v3-stateLabels"
      ]
    });

    /* ==========================================
       CÉU ESTELAR
       ========================================== */

    register("estrelas", {
      control: () => layer("stars"),

      selectors: [
        "#stars",
        "#starLabels",
        "#constellations",
        "#constellationBounds",
        "#zodiacNames",
        "#zodiacArt",

        "#v3-stars",
        "#v3-starLabels",
        "#v3-constellations",
        "#v3-constellationBounds",
        "#v3-zodiacNames",
        "#v3-zodiacArt"
      ]
    });

    register("pontos-estelares", {
      parent: "estrelas",
      control: () => $("atlasStarDots"),

      selectors: [
        "#stars",
        "#v3-stars"
      ]
    });

    register("nomes-estelares", {
      parent: "estrelas",
      control: () => $("starNames"),

      selectors: [
        "#starLabels",
        "#v3-starLabels"
      ]
    });

    register("limites-celestes", {
      parent: "estrelas",
      control: () => $("zBounds"),

      selectors: [
        "#constellationBounds",
        "#v3-constellationBounds"
      ]
    });

    register("tracados-celestes", {
      parent: "estrelas",
      control: () => $("zLines"),

      selectors: [
        "#constellations",
        "#v3-constellations"
      ]
    });

    register("nomes-constelacoes", {
      parent: "estrelas",
      control: () => $("zNames"),

      selectors: [
        "#zodiacNames",
        "#v3-zodiacNames"
      ]
    });

    register("arte-zodiacal", {
      parent: "estrelas",
      control: () => $("zArt"),

      selectors: [
        "#zodiacArt",
        "#v3-zodiacArt"
      ]
    });

    /* ==========================================
       ATMOSFERA
       A iluminação solar continua independente.
       ========================================== */

    register("atmosfera", {
      control: () => layer("dark"),

      selectors: [
        "#nightShadow",
        "#rgNight",
        "#v3-nightShadow",
        "#v3-rgNight"
      ]
    });

    register("luzes-urbanas", {
      parent: "atmosfera",
      control: () => $("rgUrban"),

      selectors: [
        "#rgNight",
        "#v3-rgNight"
      ]
    });

    buildStyle();

    document.addEventListener("change", schedule);
    document.addEventListener("input", schedule);
    document.addEventListener(
      "fullscreenchange", schedule
    );

    /* Sincroniza também mudanças programáticas
       feitas pelos controles originais. */

    setInterval(synchronize, 250);

    synchronize();

    window.atlasHierarchy = {
      version: "8.4.1",
      registry,
      effective,
      synchronize
    };

    console.info(
      "ATLAS RevG8.4.1 — Hierarquia carregada."
    );
  }

  if (document.readyState === "complete") {
    init();
  } else {
    window.addEventListener(
      "load", init, { once: true }
    );
  }
})();
