
/* ATLAS — RevG8.3
   Interface hierárquica conectada aos controles originais */

(() => {
  "use strict";

  const $ = id => document.getElementById(id);
  const layer = name =>
    document.querySelector(
      `#layerControls [data-layer="${name}"]`
    );

  const groups = [
    {
      id: "profundezas", icon: "◉", name: "Profundezas",
      sections: [
        ["Estrutura profunda", [
          ["future", "Camadas profundas em desenvolvimento"]
        ]]
      ]
    },
    {
      id: "subsolo", icon: "▱", name: "Subsolo",
      sections: [
        ["Geologia", [
          ["future", "Minerais, aquíferos e tectônica"]
        ]],
        ["Oceanos", [
          ["future", "Batimetria tridimensional"]
        ]]
      ]
    },
    {
      id: "superficie", icon: "◎", name: "Superfície",
      sections: [
        ["Territórios", [
          ["layer", "Países e continentes", "borders"],
          ["control", "Divisões administrativas", "atlasAdmin"],
          ["control", "Área de observação", "atlasScope"],
          ["control", "País", "atlasCountry"],
          ["control", "Estado", "atlasRegion"],
          ["control", "Carregar tudo", "atlasAll"],
          ["control", "Região automática", "atlasAuto"]
        ]],
        ["Bandeiras", [
          ["control", "Exibição de bandeiras", "atlasFlags"],
          ["link", "Créditos", "flags/CREDITOS.html"]
        ]],
        ["Cartografia e relevo", [
          ["layer", "Visualização territorial", "visual"],
          ["control", "Base cartográfica", "atlasBase"],
          ["control", "Opacidade", "atlasOpacity"]
        ]],
        ["Coordenadas", [
          ["layer", "Latitude e longitude", "graticule"],
          ["layer", "Trópicos", "tropics"],
          ["layer", "Fusos horários", "timezones"]
        ]],
        ["Natureza e sociedade", [
          ["future", "Rios, biomas, população e história"]
        ]]
      ]
    },
    {
      id: "atmosfera", icon: "◒", name: "Atmosfera",
      sections: [
        ["Iluminação e representação", [
          ["layer", "Atmosfera", "dark"],
          ["control", "Iluminação solar", "reLight"],
          ["control", "Iluminação urbana", "rgUrban"],
          ["control", "Raios ópticos", "rfRays"],
          ["action", "Representação simples", "shadowSimple"],
          ["action", "Representação técnica", "shadowTechnical"]
        ]],
        ["Troposfera · 0–12 km", [
          ["future", "Nuvens, umidade e precipitação"]
        ], "troposfera"],
        ["Estratosfera · 12–50 km", [
          ["future", "Ozônio e circulação atmosférica"]
        ], "estratosfera"],
        ["Mesosfera · 50–85 km", [
          ["future", "Fenômenos mesosféricos"]
        ], "mesosfera"],
        ["Termosfera · 85–600 km", [
          ["future", "Auroras e ionização"]
        ], "termosfera"],
        ["Exosfera · acima de 600 km", [
          ["future", "Fenômenos exosféricos"]
        ], "exosfera"]
      ]
    },
    {
      id: "ceu", icon: "✦", name: "Céu",
      sections: [
        ["Sol", [
          ["layer", "Exibir Sol", "light"]
        ]],
        ["Lua", [
          ["layer", "Exibir Lua", "moon"]
        ]],
        ["Planetas", [
          ["control", "Exibir planetas", "showPlanets"]
        ]],
        ["Estrelas e constelações", [
          ["layer", "Céu estelar", "stars"]
        ]],
        ["Zodíaco", [
          ["control", "Relógio e símbolos", "rbSigns"],
          ["control", "Casas zodiacais", "rbHouses"],
          ["control", "Aspectos", "rbAspects"],
          ["control", "Referência interpretativa", "rcReading"],
          ["action", "Fixar mapa natal", "rcNatal"],
          ["action", "Limpar mapa natal", "rcClear"],
          ["action", "Máquina do Tempo / Zodíaco", "mapTimeButton"]
        ]]
      ]
    },
    {
      id: "referencia", icon: "✧", name: "Referência",
      sections: [
        ["Estrutura polar", [
          ["action", "Alturas estruturais", "atlasHeightToggle"],
          ["future", "Organização dos eixos estruturais"]
        ]]
      ]
    },
    {
      id: "tempo", icon: "◷", name: "Tempo",
      sections: [
        ["Máquina do Tempo", [
          ["action", "Abrir calendário completo", "mapTimeButton"],
          ["control", "Ano", "inputYear"],
          ["control", "Mês", "inputMonth"],
          ["control", "Dia", "inputDay"],
          ["control", "Hora", "inputExactTime"],
          ["control", "Velocidade temporal", "atlasTimeRate"],
          ["action", "Retroceder", "atlasReverse"],
          ["action", "Pausar", "atlasPause"],
          ["action", "Avançar", "atlasForward"],
          ["action", "Agora", "btnNow"]
        ]]
      ]
    },
    {
      id: "visao", icon: "◈", name: "Visão",
      sections: [
        ["Câmeras", [
          ["action", "Alternar 2D / 3D", "atlas3dToggle"],
          ["action", "Visão estrutural", "rfStructural"],
          ["action", "Primeira pessoa", "rfBack"],
          ["action", "Travar câmera", "cameraLock"],
          ["control", "Velocidade de movimento", "rgSpeed"]
        ]],
        ["Navegação", [
          ["action", "Aproximar", "btnZoomIn"],
          ["action", "Afastar", "btnZoomOut"],
          ["action", "Pesquisar", "mapSearchButton"],
          ["action", "Tela cheia", "btnFullscreen"]
        ]]
      ]
    },
    {
      id: "config", icon: "⚙", name: "Configurações",
      sections: [
        ["Interface", [
          ["local", "Modo compacto", "compact"],
          ["local", "Recolher menu", "close"],
          ["action", "Restaurar", "btnReset"]
        ]]
      ]
    }
  ];

  let root, bar, panel, active = null;
  let mirrors = [];

  function element(tag, cls, content) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (content !== undefined) el.textContent = content;
    return el;
  }

  function original(type, id) {
    return type === "layer" ? layer(id) : $(id);
  }

  function sync() {
    for (const item of mirrors) {
      const source = original(item.type, item.id);
      const target = item.target;

      if (!source || !target.isConnected) continue;

      target.disabled = source.disabled;

      if (source.tagName === "SELECT") {
        const signature = source.innerHTML;

        if (target.dataset.signature !== signature) {
          target.replaceChildren(
            ...Array.from(source.options, o => o.cloneNode(true))
          );
          target.dataset.signature = signature;
        }
      }

      if (document.activeElement === target) continue;

      if (source.type === "checkbox") {
        target.checked = source.checked;
      } else {
        target.value = source.value;
      }
    }
  }

  function makeControl(type, name, id) {
    if (type === "future") {
      return element("div", "a83-future", name);
    }

    if (type === "link") {
      const a = element("a", "a83-action", name);
      a.href = id;
      a.target = "_blank";
      a.rel = "noopener";
      return a;
    }

    if (type === "local") {
      const b = element("button", "a83-action", name);
      b.type = "button";
      b.onclick = () => {
        if (id === "compact") {
          root.classList.toggle("a83-compact");
        } else {
          close();
        }
      };
      return b;
    }

    const source = original(type, id);

    if (!source) {
      return element(
        "div", "a83-future",
        name + " · integração pendente"
      );
    }

    if (type === "action") {
      const b = element("button", "a83-action", name);
      b.type = "button";
      b.onclick = () => {
        const current = original(type, id);
        if (!current || current.disabled) return;
        close();
        current.click();
      };
      return b;
    }

    const row = element("label", "a83-control");
    row.append(element("span", "", name));

    const target = source.cloneNode(true);

    target.removeAttribute("id");
    target.removeAttribute("name");
    target.removeAttribute("hidden");
    target.removeAttribute("class");
    target.removeAttribute("style");
    target.removeAttribute("data-layer");

    for (const attr of Array.from(target.attributes)) {
      if (attr.name.startsWith("on")) {
        target.removeAttribute(attr.name);
      }
    }

    target.disabled = source.disabled;

    const forward = event => {
      const current = original(type, id);
      if (!current || current.disabled) return;

      if (current.type === "checkbox") {
        current.checked = target.checked;
      } else {
        current.value = target.value;
      }

      current.dispatchEvent(
        new Event(event.type, { bubbles: true })
      );

      sync();
    };

    target.addEventListener("input", forward);
    target.addEventListener("change", forward);

    row.append(target);
    mirrors.push({ type, id, target });

    return row;
  }

  function close() {
    active = null;
    panel.hidden = true;
    mirrors = [];

    bar.querySelectorAll(".a83-tab").forEach(b =>
      b.setAttribute("aria-expanded", "false")
    );
  }

  function open(group, button) {
    if (active === group.id) {
      close();
      return;
    }

    close();
    active = group.id;
    panel.replaceChildren();
    panel.dataset.level = group.id;

    const exit = element("button", "a83-close", "×");
    exit.type = "button";
    exit.setAttribute("aria-label", "Fechar menu");
    exit.onclick = close;

    panel.append(
      exit,
      element("h2", "a83-heading", group.name)
    );

    for (const [name, controls, level] of group.sections) {
      const details = element("details");
      details.dataset.level = level || group.id;

      const summary = element("summary", "", name);
      const body = element("div", "a83-controls");

      for (const item of controls) {
        body.append(makeControl(...item));
      }

      details.append(summary, body);
      panel.append(details);
    }

    const first = panel.querySelector("details");
    if (first) first.open = true;

    button.setAttribute("aria-expanded", "true");
    panel.hidden = false;
    sync();
  }

  function init() {
    if ($("atlas83")) return;

    const host = $("atlasScene")?.parentElement;

    if (!host) {
      console.warn("ATLAS83: mapa não localizado.");
      return;
    }

    root = element("nav");
    root.id = "atlas83";
    root.setAttribute("aria-label", "Camadas do Atlas");

    bar = element("div", "a83-bar");
    panel = element("div", "a83-panel");
    panel.hidden = true;

    for (const group of groups) {
      const b = element("button", "a83-tab");
      b.type = "button";
      b.dataset.level = group.id;
      b.title = group.name;
      b.setAttribute("aria-label", group.name);
      b.setAttribute("aria-expanded", "false");

      b.append(
        element("span", "a83-icon", group.icon),
        element("span", "a83-name", group.name)
      );

      b.onclick = () => open(group, b);
      bar.append(b);
    }

    root.append(
      bar,
      element("div", "a83-gradient"),
      panel
    );

    for (const event of [
      "pointerdown", "mousedown", "click",
      "dblclick", "wheel", "touchstart", "keydown"
    ]) {
      root.addEventListener(event, e => {
        if (e.type === "keydown" && e.key === "Escape") {
          close();
        }
        e.stopPropagation();
      });
    }

    host.append(root);

    document.addEventListener("pointerdown", e => {
  if (!root.contains(e.target)) close();
});

    document.addEventListener("change", sync);
    document.addEventListener("input", sync);

    setInterval(() => {
      if (active) sync();
    }, 300);

    window.atlasRevG83 = {
      version: "8.3",
      groups,
      close,
      sync
    };

    console.info("ATLAS RevG8.3: interface carregada.");
  }

  if (document.readyState === "complete") {
    init();
  } else {
    window.addEventListener("load", init, { once: true });
  }
})();

/* ATLAS RevG8.3.1 — Expansão das subcamadas */

(() => {
  "use strict";

  function expandir() {
    const atlas = window.atlasRevG83;
    if (!atlas || atlas.expanded831) return;

    const grupo = id =>
      atlas.groups.find(g => g.id === id);

    function adicionar(id, secao, itens) {
      const g = grupo(id);
      if (!g) return;

      let s = g.sections.find(x => x[0] === secao);

      if (!s) {
        s = [secao, []];
        g.sections.push(s);
      }

      for (const item of itens) {
        if (!s[1].some(x => x[2] === item[2])) {
          s[1].push(item);
        }
      }
    }

    adicionar("ceu", "Estrelas e constelações", [
      ["control", "Estrelas (pontos)", "atlasStarDots"],
      ["control", "Limites celestes", "zBounds"],
      ["control", "Traçados das constelações", "zLines"],
      ["control", "Nomes das constelações", "zNames"],
      ["control", "Símbolos zodiacais", "zArt"],
      ["control", "Nomes das estrelas", "starNames"]
    ]);

    adicionar("ceu", "Planetas", [
      ["control", "Nomes dos planetas", "showPlanetNames"]
    ]);

    adicionar("superficie", "Territórios", [
      ["control", "Fronteiras dos estados", "stateToggle"],
      ["control", "Nomes dos estados", "stateNameToggle"]
    ]);

    adicionar("tempo", "Zodíaco", [
      ["control", "Relógio e símbolos", "rbSigns"],
      ["control", "Casas zodiacais", "rbHouses"],
      ["control", "Aspectos", "rbAspects"],
      ["control", "Referência interpretativa", "rcReading"],
      ["action", "Fixar mapa natal", "rcNatal"],
      ["action", "Limpar mapa natal", "rcClear"]
    ]);

    adicionar("tempo", "Lua", [
      ["layer", "Exibir Lua", "moon"]
    ]);

    adicionar("tempo", "Fusos horários", [
      ["layer", "Exibir fusos", "timezones"]
    ]);

    adicionar("ceu", "Sol", [
      ["control", "Iluminação solar", "reLight"]
    ]);

    adicionar("superficie", "Iluminação", [
      ["control", "Luzes urbanas", "rgUrban"]
    ]);

    atlas.expanded831 = true;
    atlas.close();

    console.info("ATLAS — Subcamadas ampliadas.");
  }

  if (document.readyState === "complete") {
    expandir();
  } else {
    window.addEventListener("load", expandir, {
      once: true
    });
  }
})();

/* ATLAS RevG8.3.2
   Reutilização das janelas originais */

(() => {
  "use strict";

  function iniciar() {
    const root = document.getElementById("atlas83");

    if (!root || root.dataset.native832) return;

    root.dataset.native832 = "true";

    const $ = id => document.getElementById(id);

    function conectar(grupo, botaoOriginal) {
      const tab = root.querySelector(
        `.a83-tab[data-level="${grupo}"]`
      );

      const botao = $(botaoOriginal);

      if (!tab || !botao) return;

      tab.onclick = () => {
        window.atlasRevG83?.close();
        botao.click();
      };
    }

    // Abre a Máquina do Tempo completa.
    conectar("tempo", "mapTimeButton");

    // Mantém o acesso à pesquisa original.
    const pesquisa = $("mapSearchButton");
    const janelaPesquisa = $("universalSearch");

    if (pesquisa && janelaPesquisa) {
      const abrirPesquisa = pesquisa.onclick;

      pesquisa.onclick = function(event) {
        if (!janelaPesquisa.hidden) {
          janelaPesquisa.hidden = true;
          return;
        }

        if (typeof abrirPesquisa === "function") {
          abrirPesquisa.call(this, event);
        }
      };

      const fechar = $("closeAtlasSearch");

      if (fechar) {
        fechar.onclick = () => {
          janelaPesquisa.hidden = true;
        };
      }
    }

    // Aparência das janelas originais.
    const style = document.createElement("style");

    style.textContent = `
      #timeOverlay,
      #universalSearch,
      .atlas-extra-panel {
        background: #1c212a !important;
        color: #dce0e7 !important;
        border: 1px solid #353b45 !important;
        border-radius: 8px !important;
        box-shadow: 0 4px 16px #0004 !important;
        --bg: #11151b;
        --panel: #1c212a;
        --ink: #dce0e7;
        --muted: #939ba8;
        --line: #353b45;
      }

      #timeOverlay:not([hidden]),
      #universalSearch:not([hidden]) {
        resize: both;
        overflow: auto;
        min-width: 230px;
      }

      #timeOverlay button,
      #universalSearch button,
      .atlas-extra-panel button {
        background: #252b35 !important;
        color: #dce0e7 !important;
        border-color: #353b45 !important;
      }

      #timeOverlay input,
      #timeOverlay select,
      #universalSearch input,
      .atlas-extra-panel input,
      .atlas-extra-panel select {
        color-scheme: dark;
        accent-color: #89919d;
      }

      #timeOverlay {
        top: 65px !important;
      }

      #universalSearch {
        top: 65px !important;
      }

      #mapwrap:fullscreen #timeOverlay {
        left: auto !important;
        right: 60px !important;
      }

      #mapwrap:fullscreen #universalSearch {
        left: 12px !important;
        right: auto !important;
      }
    `;

    document.head.append(style);

    console.info(
      "ATLAS RevG8.3.2 — Janelas originais integradas."
    );
  }

  if (document.readyState === "complete") {
    iniciar();
  } else {
    window.addEventListener("load", iniciar, {
      once: true
    });
  }
})();
