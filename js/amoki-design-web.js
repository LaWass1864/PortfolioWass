/* Pages Amoki (parcours), Design (variables) et Web (un même bouton, trois métiers) */
{
  const $ = (i) => document.getElementById(i),
    K = "#16292e",
    lum = (h) => {
      const c = [1, 3, 5]
        .map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
        .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    },
    ctr = (a, b) => {
      const x = lum(a),
        y = lum(b);
      return Math.floor(((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)) * 10) / 10;
    },
    fr = (n) => n.toLocaleString("fr-FR", { minimumFractionDigits: 1 }) + ":1";
  const pastilles = (id, l, lire, ecrire) => {
    $(id).innerHTML = l
      .map(
        ([n, c]) =>
          `<button type="button" data-c="${c}" aria-label="${n}" title="${n}" style="background:${c}"></button>`,
      )
      .join("");
    const p = () => {
      for (const b of $(id).children) b.setAttribute("aria-pressed", b.dataset.c === lire());
    };
    $(id).onclick = (e) => {
      const c = e.target.dataset.c;
      if (c) {
        ecrire(c);
        p();
      }
    };
    p();
  };
  /* Amoki : parcours */
  const dessin = (f) =>
    `<svg viewBox="0 0 260 170" aria-hidden="true"><rect width="260" height="170" fill="#bee4e7"/><circle cx="205" cy="42" r="22" fill="#f49f51"/><path d="M0 130Q65 88 130 122T260 108V170H0Z" fill="#8fab3a"/><path d="M42 128Q84 60 142 92T214 128Z" fill="#f490b9"/><circle cx="196" cy="100" r="24" fill="#f490b9"/><circle cx="204" cy="94" r="4" fill="${K}"/><path d="M198 108q8 6 14-1" stroke="${K}" stroke-width="3" fill="none" stroke-linecap="round"/>${f ? `<rect width="260" height="170" fill="#16292e88"/><rect x="108" y="78" width="44" height="36" rx="7" fill="#fff"/><path d="M116 78v-9a14 14 0 0 1 28 0v9" stroke="#fff" stroke-width="7" fill="none"/>` : ""}</svg>`;
  const PAS = ["Découvrir", "Demander", "Acheter", "Écouter"],
    TX = [
      "Vous avez six ans, et cette histoire vous fait envie. Elle est verrouillée.",
      "L’enfant ne peut pas acheter seul : l’application passe la main à un adulte.",
      "Le parent voit clairement ce qu’il achète, et peut revenir en arrière.",
      "L’enfant retrouve son histoire, là où il l’avait laissée.",
    ];
  let e = 0;
  const EC = [
    () =>
      `${dessin(1)}<b>Léon le caméléon rose</b><span>Une histoire de 8 minutes</span><button class="p" data-v="1">Débloquer l’histoire</button>`,
    () =>
      `<b>Demande à un adulte</b><span>Pour continuer, combien font 7 + 5 ?</span><div class="ca"><button data-v="non">10</button><button data-v="2">12</button><button data-v="non">15</button></div><span id="am-r"></span><button data-v="0">Retour</button>`,
    () =>
      `${dessin(0)}<b>Débloquer cette histoire</b><span>Un seul achat, à écouter autant de fois que vous voulez.</span><button class="p" data-v="3">Confirmer l’achat</button><button data-v="0">Annuler</button>`,
    () =>
      `${dessin(0)}<b>Léon le caméléon rose</b><span>Lecture en cours</span><div class="ba"><i></i></div><button class="p" data-v="0">Recommencer la démo</button>`,
  ];
  const pas = () => {
    $("am-t").textContent = TX[e];
    $("am-p").innerHTML = PAS.map(
      (p, i) => `<li class="${i <= e ? "ok" : ""} ${i === e ? "ici" : ""}">${p}</li>`,
    ).join("");
    $("am-e").innerHTML = EC[e]();
  };
  $("am-e").onclick = (x) => {
    const v = x.target.dataset.v;
    if (!v) return;
    if (v === "non") {
      $("am-r").textContent = "Ce n’est pas ça, essayez encore.";
      return;
    }
    e = +v;
    pas();
    $("am-e").querySelector("button").focus({ preventScroll: true });
  };
  pas();
  /* Design : variables */
  let p = "#f490b9",
    st = 1;
  const ST = [
    ["Droit", 2],
    ["Doux", 14],
    ["Rond", 26],
  ];
  const sys = () => {
    const u = $("ds-u").style;
    u.setProperty("--p", p);
    u.setProperty("--o", ctr(p, K) >= ctr(p, "#ffffff") ? K : "#fff");
    u.setProperty("--r", ST[st][1] + "px");
    [...$("ds-r").children].forEach((b, i) => b.setAttribute("aria-pressed", i === st));
  };
  $("ds-r").innerHTML = ST.map((s) => `<button type="button">${s[0]}</button>`).join("");
  [...$("ds-r").children].forEach(
    (b, i) =>
      (b.onclick = () => {
        st = i;
        sys();
      }),
  );
  pastilles(
    "ds-c",
    [
      ["Rose flamant", "#f490b9"],
      ["Orange", "#f49f51"],
      ["Turquoise", "#95c7c2"],
      ["Vert", "#8fab3a"],
      ["Bleu nuit", "#17414a"],
    ],
    () => p,
    (c) => {
      p = c;
      sys();
    },
  );
  sys();
  /* Web : un même bouton */
  let s = { f: "#f49f51", t: K, r: 14, m: 28 };
  const bt = () => {
    $("bt-r").value = s.r;
    $("bt-m").value = s.m;
    Object.assign($("bt-d").style, {
      background: s.f,
      color: s.t,
      borderRadius: s.r + "px",
      padding: `16px ${s.m}px`,
    });
    const w = $("bt-d").offsetWidth;
    $("bt-x").textContent = w ? w + " × " + $("bt-d").offsetHeight : "";
    $("bt-c").innerHTML =
      `.bouton {\n  color: <mark>${s.t}</mark>;\n  background: <mark>${s.f}</mark>;\n  padding: 16px <mark>${s.m}px</mark>;\n  border-radius: <mark>${s.r}px</mark>;\n}`;
    const c = ctr(s.f, s.t);
    $("bt-n").textContent = fr(c);
    $("bt-j").style.left = Math.min(100, ((c - 1) / 20) * 100) + "%";
    $("bt-l").textContent =
      c >= 4.5
        ? "Bien lisible : le RGAA demande au moins 4,5:1 pour ce texte."
        : "Sous 4,5:1, une personne malvoyante risque de ne pas lire ce bouton. Que changeriez-vous ?";
  };
  pastilles(
    "bt-f",
    [
      ["Orange", "#f49f51"],
      ["Rose flamant", "#f490b9"],
      ["Turquoise", "#95c7c2"],
      ["Bleu nuit", "#17414a"],
    ],
    () => s.f,
    (c) => {
      s.f = c;
      bt();
    },
  );
  pastilles(
    "bt-t",
    [
      ["Bleu nuit", "#16292e"],
      ["Blanc", "#ffffff"],
    ],
    () => s.t,
    (c) => {
      s.t = c;
      bt();
    },
  );
  $("bt-r").oninput = (x) => {
    s.r = +x.target.value;
    bt();
  };
  $("bt-m").oninput = (x) => {
    s.m = +x.target.value;
    bt();
  };
  bt();
  new ResizeObserver(bt).observe($("bt-d").closest(".vu"));
  document.fonts?.ready.then(bt);
}
