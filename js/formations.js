/* Page Formations : contenus et exercice sur les contrastes */
{
  const $ = (i) => document.getElementById(i);
  /* Contenu de la page Formations */
  const touches = (l) =>
    l.map(([t, c, e = "#16292e"]) => `<span class="cap" style="--k:${c};--e:${e}">${t}</span>`).join("");
  $("themes").innerHTML = [
    [
      "UX/UI design",
      "Recherche utilisateur, wireframes, prototypes et tests. Figma avancé, design system, Dev Mode et Figma avec l’IA.",
      [
        ["Fi", "#f490b9"],
        ["Fr", "#95c7c2"],
        ["Bl", "#ffd4e5"],
        ["Ca", "#bee4e7"],
        ["Ph", "#ffd4e5"],
        ["Cc", "#16292e", "#fff"],
      ],
      "Figma, Framer, Blender, Canva, Photopea, CapCut.",
    ],
    [
      "Développement web",
      "Du premier fichier HTML jusqu’au site en ligne, adapté au téléphone comme à l’ordinateur.",
      [
        ["H", "#fff"],
        ["C", "#fff"],
        ["JS", "#fff"],
        ["Tw", "#bee4e7"],
        ["SQL", "#fff"],
        ["Git", "#f490b9"],
      ],
      "HTML, CSS, JavaScript, Tailwind, SQL, GitHub.",
    ],
    [
      "Accessibilité numérique",
      "Repérer les obstacles, puis les corriger dans la maquette et dans le code.",
      [
        ["A+", "#b9cf6b"],
        ["A-", "#b9cf6b"],
        ["?", "#ffd4e5"],
      ],
      "RGAA, WCAG 2.1, DSFR.",
    ],
  ]
    .map(
      ([t, d, k, l]) =>
        `<div><div aria-hidden="true">${touches(k)}</div><h3>${t}</h3><p>${d}</p><p style="margin-top:10px;font-weight:600">${l}</p></div>`,
    )
    .join("");
  $("lieux").innerHTML = [
    ["IGN, via Formapack", "Figma avancé, design system et IA, pour des designers seniors"],
    ["Afpa", "UI design et création visuelle, pour des adultes en reconversion"],
    ["EPSI", "Accessibilité, ingénierie des besoins, responsive web design"],
    ["INGETIS", "UX/UI design, du BTS au Master"],
    ["HETIC", "HTML, CSS, JavaScript, GitHub, SQL"],
    ["Label École", "Accessibilité numérique, responsive design"],
    ["Sup de Vinci", "Progressive web apps"],
    ["CODA", "Tailwind CSS"],
    ["ISBE", "Web statique, outils bureautiques"],
  ]
    .map(([a, b]) => `<li><b>${a}</b>${b}</li>`)
    .join("");
  const lum = (h) => {
      const c = [1, 3, 5]
        .map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
        .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    },
    ctr = (a, b) => {
      const x = lum(a),
        y = lum(b);
      return Math.floor(((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)) * 10) / 10;
    };
  const essais = [
      ["#f49f51", "#ffffff"],
      ["#17414a", "#ffffff"],
      ["#e4e6ec", "#8d93a3"],
    ],
    fr = (n) => n.toLocaleString("fr-FR", { minimumFractionDigits: 1 }) + ":1";
  $("choix").innerHTML = essais
    .map(
      ([f, t], i) =>
        `<button type="button" data-i="${i}" ${ctr(f, t) >= 4.5 ? "data-ok" : ""} style="background:${f};color:${t}">S’inscrire<span>${fr(ctr(f, t))}</span></button>`,
    )
    .join("");
  $("choix").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    $("choix").classList.add("vu");
    const c = ctr(...essais[b.dataset.i]);
    $("rep").textContent =
      c >= 4.5
        ? `Bien vu ! Son contraste est de ${fr(c)}, et le RGAA demande au moins 4,5:1.`
        : `Pas celui-ci : son contraste n’est que de ${fr(c)}, alors qu’il faut au moins 4,5:1. Regardez le bouton le plus foncé.`;
  };
  $("copie").onclick = async (e) => {
    try {
      await navigator.clipboard.writeText("contact@wassila-amoura.fr");
      e.target.textContent = "Adresse copiée";
    } catch {
      e.target.textContent = "Sélectionnez l’adresse";
    }
  };
}
