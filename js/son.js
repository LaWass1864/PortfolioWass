/* Ambiance sonore : vagues, vent, avion et « pop » des îles. Tout est calculé avec Web Audio, sans fichier.
   Coupée par défaut. Un choix mémorisé ne reprend qu'après un premier clic ou une touche. */
(() => {
  const Contexte = window.AudioContext || window.webkitAudioContext,
    bouton = document.getElementById("son"),
    VOLUME = 0.4, // volume général, de 0 à 1
    SUR_PAGE = 0.35, // part du fond gardée quand une page est ouverte
    FONDU = 0.5;
  if (!Contexte || !bouton) return;

  const memoire = {
    lit: () => {
      try {
        return localStorage.getItem("son") === "1";
      } catch {
        return false;
      }
    },
    ecrit: (v) => {
      try {
        localStorage.setItem("son", v ? "1" : "0");
      } catch {}
    },
  };
  const retour = document.getElementById("retour"),
    hasard = (a, b) => a + Math.random() * (b - a);
  let ctx,
    general,
    fond,
    houle,
    moteur,
    actif = false,
    attend = memoire.lit(),
    prochaine = 0,
    dernierPop = -1,
    arret,
    repos;

  /* Fondu linéaire qui repart du niveau en cours, même au milieu d'un autre fondu */
  const rampe = { de: 0, a: 0, t: 0, d: 1 };
  function fondu(a, d) {
    const t = ctx.currentTime,
      k = Math.min(1, Math.max(0, (t - rampe.t) / rampe.d)),
      de = rampe.de + (rampe.a - rampe.de) * k;
    Object.assign(rampe, { de, a, t, d });
    general.gain.cancelScheduledValues(t);
    general.gain.setValueAtTime(de, t);
    general.gain.linearRampToValueAtTime(a, t + d);
  }

  const gain = (v, vers) => {
    const g = ctx.createGain();
    g.gain.value = v;
    g.connect(vers);
    return g;
  };
  const filtre = (type, f, q, vers) => {
    const n = ctx.createBiquadFilter();
    n.type = type;
    n.frequency.value = f;
    n.Q.value = q;
    n.connect(vers);
    return n;
  };
  const onde = (type, f, vers) => {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = f;
    o.connect(vers);
    o.start();
    return o;
  };
  /* Bruit sourd en boucle. La fin est fondue dans le début, pour une boucle sans claquement */
  function bruit(duree) {
    const n = Math.round(duree * ctx.sampleRate),
      m = Math.round(0.5 * ctx.sampleRate),
      b = ctx.createBuffer(1, n, ctx.sampleRate),
      d = b.getChannelData(0),
      x = new Float32Array(n + m);
    let v = 0;
    for (let i = 0; i < n + m; i++) {
      v = 0.98 * v + 0.2 * (Math.random() * 2 - 1);
      x[i] = v;
    }
    for (let i = 0; i < n; i++) {
      const k = Math.min(1, i / m);
      d[i] = i < m ? x[i] * Math.sqrt(k) + x[n + i] * Math.sqrt(1 - k) : x[i];
    }
    const s = ctx.createBufferSource();
    s.buffer = b;
    s.loop = true;
    s.start();
    return s;
  }

  function monte() {
    ctx = new Contexte();
    general = gain(0, ctx.destination);
    /* Rien d'aigu ne passe, quelle que soit la source */
    const doux = filtre("lowpass", 1400, 0.5, general);
    fond = gain(retour.classList.contains("on") ? SUR_PAGE : 1, doux);

    /* Vagues : deux voix, qui montent et se retirent chacune à leur rythme */
    houle = [9, 13].map((duree) => {
      const g = gain(0.05, fond),
        f = filtre("lowpass", 320, 0.3, g);
      bruit(duree).connect(f);
      return { g, f };
    });

    /* Vent : un souffle grave, dont la force et la couleur varient lentement */
    const force = gain(0.05, fond),
      souffle = filtre("bandpass", 380, 0.8, force);
    bruit(11).connect(souffle);
    onde("sine", 0.043, gain(0.025, force.gain));
    onde("sine", 0.071, gain(0.015, force.gain));
    onde("sine", 0.057, gain(120, souffle.frequency));

    /* Avion : deux notes graves presque égales, avec un léger battement d'hélice */
    const niveau = gain(0.035, fond),
      battement = gain(0.8, niveau),
      sourd = filtre("lowpass", 340, 0.4, battement),
      notes = [88, 88.7].map((f) => onde("sawtooth", f, sourd));
    onde("sine", 13, gain(0.2, battement.gain));
    moteur = { niveau, notes };
  }

  /* Une vague après l'autre, avec une force et une durée tirées au hasard */
  let voix = 0;
  function vagues() {
    if (!actif || ctx.currentTime < prochaine - 1) return;
    const t = Math.max(ctx.currentTime, prochaine),
      { g, f } = houle[voix++ % 2],
      force = hasard(0.12, 0.3),
      montee = hasard(1.6, 3),
      descente = hasard(3, 5);
    g.gain.setTargetAtTime(force, t, montee / 2.5);
    f.frequency.setTargetAtTime(350 + force * 1500, t, montee / 2.5);
    g.gain.setTargetAtTime(0.05, t + montee, descente / 3);
    f.frequency.setTargetAtTime(320, t + montee, descente / 3);
    prochaine = t + hasard(3.2, 6.5);
  }
  setInterval(vagues, 500);

  /* « Pop » : une note ronde qui remonte, comme une bulle */
  function pop() {
    if (!actif || ctx.state !== "running") return;
    const t = ctx.currentTime;
    if (t - dernierPop < 0.25) return; // un seul « pop » si plusieurs îles défilent d'un coup
    dernierPop = t;
    const h = hasard(0.92, 1.1),
      g = gain(0, general),
      o = ctx.createOscillator();
    o.connect(g);
    o.frequency.setValueAtTime(190 * h, t);
    o.frequency.exponentialRampToValueAtTime(340 * h, t + 0.09);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.16, t + 0.012);
    g.gain.setTargetAtTime(0, t + 0.03, 0.045);
    o.start(t);
    o.stop(t + 0.4);
    o.onended = () => g.disconnect();
  }

  /* L'avion est un peu plus présent pendant le défilement */
  function regime(fort) {
    const t = ctx.currentTime,
      d = fort ? 0.2 : 0.7;
    moteur.niveau.gain.setTargetAtTime(fort ? 0.075 : 0.035, t, d);
    moteur.notes.forEach((o, i) => o.frequency.setTargetAtTime((fort ? 97 : 88) + i * 0.7, t, d));
  }

  const affiche = () => bouton.setAttribute("aria-pressed", actif);

  /* Joue ou se tait, selon le choix et la visibilité de l'onglet */
  function applique(d = FONDU) {
    clearTimeout(arret);
    if (actif && !document.hidden) {
      ctx.resume().catch(() => {});
      fondu(VOLUME, d);
      vagues();
    } else {
      fondu(0, d);
      arret = setTimeout(() => ctx.suspend(), d * 1000 + 100);
    }
  }
  function regle(v) {
    attend = false;
    actif = v;
    affiche();
    applique();
  }
  /* Crée le contexte au premier geste. Si le navigateur refuse, le bouton disparaît */
  function pret() {
    if (ctx) return true;
    try {
      monte();
      return true;
    } catch {
      ctx = null;
      attend = false;
      bouton.hidden = true;
      return false;
    }
  }

  bouton.addEventListener("click", () => {
    if (!pret()) return;
    regle(!actif);
    memoire.ecrit(actif);
  });
  /* Premier geste de la visite si le son était actif, ou reprise après une interruption (appel, Siri) */
  function geste(e) {
    if (bouton.contains(e.target) || navigator.userActivation?.isActive === false) return;
    if (attend) {
      if (pret()) regle(true);
    } else if (actif && !document.hidden && ctx.state !== "running") ctx.resume().catch(() => {});
  }
  for (const n of ["pointerup", "click", "keydown"]) addEventListener(n, geste);

  document.addEventListener("visibilitychange", () => {
    if (ctx) applique(document.hidden ? 0.1 : FONDU);
  });
  addEventListener("ile", pop);
  addEventListener(
    "scroll",
    () => {
      if (!actif) return;
      if (!repos) regime(true);
      clearTimeout(repos);
      repos = setTimeout(() => {
        repos = 0;
        regime(false);
      }, 200);
    },
    { passive: true },
  );
  /* Une page est ouverte quand le bouton « Retour à l'archipel » est affiché */
  new MutationObserver(() => {
    if (ctx) fond.gain.setTargetAtTime(retour.classList.contains("on") ? SUR_PAGE : 1, ctx.currentTime, 0.25);
  }).observe(retour, { attributeFilter: ["class"] });

  affiche();
  bouton.hidden = false;
})();
