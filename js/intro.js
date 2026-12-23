/* Intro : l'avion écrit « Wassila », puis un cercle s'ouvre sur l'archipel. Une fois par visite.
   Sinon, un écran d'attente avec l'avion seul, le temps que la police et la 3D soient prêtes.
   Chargé dans <head> pour couvrir la page dès le premier affichage. */
(() => {
  const MAX = 4000, // au-delà, on ouvre même si la 3D n'est pas prête
    calme = matchMedia("(prefers-reduced-motion:reduce)").matches;
  let intro = !calme && !location.href.includes("#");
  if (intro)
    try {
      intro = !sessionStorage.getItem("intro");
      sessionStorage.setItem("intro", "1");
    } catch {}

  const el = document.createElement("div");
  el.id = "intro";
  el.setAttribute("aria-hidden", "true");
  const avion = `<svg viewBox="0 0 240 144">
  <path d="M10 47Q8 16 28 14H44Q58 14 58 34L60 66 20 72Z" fill="#f4709f"/>
  <ellipse cx="136" cy="45" rx="25" ry="14" fill="#2f6f76"/>
  <path d="M8 69 60 60C88 50 112 43 144 43H200V103H142C108 103 84 92 66 81Z" fill="#f58f35"/>
  <path d="M66 81C84 92 108 103 142 103H200V88H142C112 88 88 85 66 81Z" fill="#d9731f"/>
  <path d="M26 62Q30 50 44 50H60L54 66 48 80Q44 88 32 86L18 84Z" fill="#d9517f"/>
  <path d="M194 43 214 47Q222 72 214 99L194 103Q202 72 194 43Z" fill="#fffaf4"/>
  <path d="M160 100 154 122M176 100 182 122" stroke="#fffaf4" stroke-width="5" stroke-linecap="round"/>
  <circle cx="154" cy="126" r="11" fill="#16292e"/><circle cx="182" cy="126" r="11" fill="#16292e"/>
  <path d="M130 66 153 20Q160 6 178 6H190Q208 6 201 22L178 66Q176 70 170 70H134Q128 70 130 66Z" fill="#f4709f"/>
  <path d="M146 34H195L188 47H139.5Z" fill="#fffaf4"/>
  <circle cx="223" cy="73" r="8" fill="#f4709f"/>
  <ellipse cx="219" cy="73" rx="11" ry="56" fill="#fff" opacity=".35"/>
  <rect class="helice" x="216" y="15" width="6" height="116" rx="3" fill="#16292e"/>
</svg>`,
    attente = `<div class="attente">${avion}</div>`;
  el.innerHTML = intro
    ? `<div class="sillage"><div class="contre"><span class="mot">Wassila</span></div></div>
<div class="vol"><div class="courbe">${avion}</div></div>`
    : attente;
  document.documentElement.append(el);

  const attend = (ms) => new Promise((r) => setTimeout(r, ms)),
    image = () => new Promise((r) => requestAnimationFrame(r));
  let ouvert = false,
    pret = false;

  function ouvre(ms) {
    if (ouvert) return;
    ouvert = true;
    removeEventListener("pointerup", passe);
    removeEventListener("keydown", passe);
    const w = el.clientWidth,
      h = el.clientHeight,
      R = Math.ceil(Math.hypot(w, h) / 2) + 2,
      /* L'écran entier, percé d'un cercle de rayon r au centre */
      trou = (r) =>
        `path(evenodd,"M0 0H${w}V${h}H0ZM${w / 2 - r} ${h / 2}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z")`,
      fin = () => el.remove();
    const cercle = !calme && CSS.supports("clip-path", trou(1));
    el.animate(cercle ? { clipPath: [trou(1), trou(R)] } : { opacity: [1, 0] }, {
      duration: ms,
      easing: "cubic-bezier(0.65, 0, 0.3, 1)",
      fill: "forwards",
    }).onfinish = fin;
    setTimeout(fin, ms + 400);
  }
  /* Un clic ou une touche passe l'intro. Si le site n'est pas prêt, l'écran d'attente prend le relais */
  const passe = () => {
    if (pret) return ouvre(500);
    removeEventListener("pointerup", passe);
    removeEventListener("keydown", passe);
    el.innerHTML = attente;
  };
  if (intro) {
    addEventListener("pointerup", passe);
    addEventListener("keydown", passe);
  }
  /* La page ne défile pas sous l'intro */
  el.addEventListener("wheel", (e) => e.preventDefault(), { passive: false });

  /* data-pret, puis deux images : la première image 3D est alors calculée */
  const chango = document.fonts.load("40px Chango", "Wassila").catch(() => {});
  const scene = new Promise((r) => {
    const o = new MutationObserver(vu);
    function vu() {
      if (!document.body?.dataset.pret) return;
      o.disconnect();
      r();
    }
    o.observe(document.documentElement, { subtree: true, childList: true, attributeFilter: ["data-pret"] });
  })
    .then(image)
    .then(image);
  const prete = Promise.all([chango, scene]).then(() => (pret = true));

  const joue =
    intro &&
    Promise.race([chango, attend(500)])
      .then(() => el.classList.add("va"))
      /* Fin réelle du rebond : le calcul de la 3D peut retarder le départ de l'animation */
      .then(() => Promise.all(el.querySelector(".mot").getAnimations().map((a) => a.finished)))
      .catch(() => {}); // intro passée en cours de route

  Promise.all([joue, prete]).then(() => ouvre(calme ? 300 : 750));
  setTimeout(() => ouvre(750), MAX);
})();
