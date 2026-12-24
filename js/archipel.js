/* L’archipel : la mer, les îles, l’avion, le défilement et l’ouverture des pages */
{
  const T = window.THREE,
    calme = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const noir = "#16292e",
    putty = "#ece8dc";
  const mat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.55, ...o });
  function rshape(w, h, r) {
    const x = w / 2,
      y = h / 2,
      q = [];
    r = Math.min(r, x, y);
    for (const [cx, cy, a] of [
      [x - r, -y + r, -0.5],
      [x - r, y - r, 0],
      [-x + r, y - r, 0.5],
      [-x + r, -y + r, 1],
    ])
      for (let k = 0; k <= 14; k++) {
        const t = (a + k / 28) * Math.PI,
          p = new T.Vector2(cx + r * Math.cos(t), cy + r * Math.sin(t));
        if (!q.length || p.distanceTo(q.at(-1)) > 1e-4) q.push(p);
      }
    if (q[0].distanceTo(q.at(-1)) < 1e-4) q.pop();
    return new T.Shape(q);
  }
  function geo(w, h, d, r = 0.15, b = 0.05) {
    b = Math.min(b, d / 2 - 0.001);
    const g = new T.ExtrudeGeometry(rshape(w - 2 * b, h - 2 * b, Math.max(0.001, r - b)), {
      depth: d - 2 * b,
      bevelEnabled: true,
      bevelSize: b,
      bevelThickness: b,
      bevelSegments: 4,
      curveSegments: 14,
    });
    g.translate(0, 0, -(d - 2 * b) / 2);
    return g;
  }
  function add(p, g, m, x = 0, y = 0, z = 0) {
    const o = new T.Mesh(g, typeof m === "string" ? mat(m) : m);
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = true;
    p.add(o);
    return o;
  }
  const box = (p, w, h, d, c, x, y, z, r = 0.1, b = 0.05) => add(p, geo(w, h, d, r, b), c, x, y, z);
  const cyl = (p, r1, r2, h, c, x, y, z) => add(p, new T.CylinderGeometry(r1, r2, h, 40), c, x, y, z);
  const boule = (p, r, c, x, y, z, sx = 1, sy = 1, sz = 1) => {
    const o = add(p, new T.SphereGeometry(r, 32, 24), c, x, y, z);
    o.scale.set(sx, sy, sz);
    return o;
  };
  function toile(w, h, f) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const x = c.getContext("2d");
    f(x, w, h);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    t.dessine = (g) => {
      x.clearRect(0, 0, w, h);
      g(x, w, h);
      t.needsUpdate = true;
    };
    return t;
  }
  const plan = (p, w, h, t, x, y, z, tr = false) => {
    const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: tr }));
    o.position.set(x, y, z);
    p.add(o);
    return o;
  };
  const im = {};
  const img = (n) =>
    new Promise((r) => {
      const i = new Image();
      i.onload = () => {
        im[n] = i;
        r();
      };
      i.onerror = r;
      i.src = IMAGES[n];
    });
  function couvre(x, i, a, b, w, h) {
    const k = Math.max(w / i.width, h / i.height);
    x.save();
    x.beginPath();
    x.rect(a, b, w, h);
    x.clip();
    x.drawImage(i, a + (w - i.width * k) / 2, b + (h - i.height * k) / 2, i.width * k, i.height * k);
    x.restore();
  }
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

  function lisse(g) {
    const p = g.attributes.position,
      n = p.count,
      f = [],
      m = new Map(),
      a = new T.Vector3(),
      b = new T.Vector3(),
      c = new T.Vector3();
    for (let i = 0; i < n; i += 3) {
      a.fromBufferAttribute(p, i);
      b.fromBufferAttribute(p, i + 1).sub(a);
      c.fromBufferAttribute(p, i + 2).sub(a);
      const v = b.clone().cross(c);
      f.push(v, v.clone().normalize());
    }
    const k = (i) => [p.getX(i), p.getY(i), p.getZ(i)].map((v) => Math.round(v * 1e3)).join();
    for (let i = 0; i < n; i++) {
      const q = k(i);
      (m.get(q) ?? m.set(q, []).get(q)).push(Math.floor(i / 3) * 2);
    }
    const o = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const j = Math.floor(i / 3) * 2;
      a.set(0, 0, 0);
      for (const t of m.get(k(i))) if (f[t + 1].dot(f[j + 1]) > 0.7) a.add(f[t]);
      a.normalize().toArray(o, i * 3);
    }
    g.setAttribute("normal", new T.BufferAttribute(o, 3));
    return g;
  }

  const C = {
    or: "#f58f35",
    ro: "#f4709f",
    rp: "#ffc4da",
    tu: "#7fc4bd",
    ea: "#c9ecee",
    ve: "#8fae30",
    vf: "#6f8f22",
    sa: "#ffe0b8",
    bl: "#fffaf4",
    no: noir,
    bo: "#c98352",
  };
  const M = {};
  const m = (c, o) =>
    o
      ? new T.MeshStandardMaterial({ color: c, roughness: 0.6, ...o })
      : (M[c] ??= new T.MeshStandardMaterial({ color: c, roughness: 0.62 }));
  const cv = document.getElementById("mer");
  let MONDE = null;
  async function monde() {
    const r = new T.WebGLRenderer({ canvas: cv, antialias: true });
    r.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    r.shadowMap.enabled = true;
    r.shadowMap.type = T.PCFSoftShadowMap;
    const S = new T.Scene(),
      cam = new T.PerspectiveCamera(30, 1, 0.5, 600);
    const hem = new T.HemisphereLight("#ffffff", "#9fd4cf", 1.55),
      sol = new T.DirectionalLight("#fff1dc", 2.5);
    sol.castShadow = true;
    sol.shadow.mapSize.set(2048, 2048);
    sol.shadow.radius = 5;
    sol.shadow.normalBias = 0.05;
    sol.shadow.bias = -0.0004;
    Object.assign(sol.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 70 });
    S.add(hem, sol, sol.target);
    const N = 7,
      PAS = 41,
      R = [4.2, 7.4, 7, 7.6, 7.2, 7.2, 6];
    const I = R.map((_, i) => new T.Vector3(i * PAS, 0, i % 2 ? -9 : 7));
    I[0].z = 0;
    /* Ciel */
    const uc = {
      bas: { value: new T.Color() },
      haut: { value: new T.Color() },
      soleil: { value: new T.Vector3(0.12, 0.13, -1).normalize() },
    };
    const ciel = new T.Mesh(
      new T.SphereGeometry(420, 32, 20),
      new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: false,
        uniforms: uc,
        vertexShader:
          "varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader:
          "varying vec3 d;uniform vec3 bas,haut,soleil;void main(){vec3 n=normalize(d);vec3 c=mix(bas,haut,smoothstep(0.,.42,n.y));float s=dot(n,soleil);c=mix(c,vec3(1.,.97,.9),smoothstep(.9968,.9973,s)*smoothstep(-.01,.01,n.y));c+=vec3(1.,.75,.5)*.22*pow(max(s,0.),24.)*smoothstep(0.,.1,n.y);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}",
      }),
    );
    S.add(ciel);
    /* Mer */
    const ue = {
      t: { value: 0 },
      il: { value: I.map((p, i) => new T.Vector3(p.x, p.z, R[i])) },
      bas: uc.bas,
      prof: { value: new T.Color("#5fb8b2") },
      clair: { value: new T.Color("#c4ecec") },
      loin: { value: new T.Vector2(40, 170) },
    };
    const mer = new T.Mesh(
      new T.PlaneGeometry(900, 900),
      new T.ShaderMaterial({
        uniforms: ue,
        vertexShader:
          "varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}",
        fragmentShader: `varying vec3 w;uniform float t;uniform vec3 il[${N}];uniform vec3 bas,prof,clair;uniform vec2 loin;
   float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
   float cell(vec2 p){vec2 i=floor(p),f=fract(p);float a=8.,b=8.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);float k=h(i+g)*6.283;vec2 q=g+.5+.38*vec2(sin(t*.7+k),cos(t*.6+k*1.7))-f;float d=dot(q,q);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}
   void main(){vec2 p=w.xz;float an,d=1e4;for(int i=0;i<${N};i++){vec2 q=p-il[i].xy;an=atan(q.y,q.x);float s=il[i].x*.37;float bord=il[i].z*(1.+.1*sin(2.*an+s)+.05*sin(5.*an+s*2.));d=min(d,length(q)-bord*.965);}
    float dist=length(cameraPosition-w);vec3 c=mix(clair,prof,smoothstep(0.,11.,d));
    vec2 dp=p+vec2(sin(p.y*.35+t*.5),cos(p.x*.3+t*.4))*.7;float ca=smoothstep(.13,.0,cell(dp*.34))*.55+smoothstep(.1,.0,cell(dp*.75+9.))*.22;c=mix(c,vec3(.93,1.,.99),ca*(1.-smoothstep(30.,120.,dist))*.55);
    float on=sin(d*2.1-t*1.3+sin(an*7.)*.5);float ec=smoothstep(.55,.35,abs(d-.12+.14*sin(an*9.+t)))+smoothstep(.86,.97,on)*smoothstep(4.2,.8,d)*step(.2,d)*.8;c=mix(c,vec3(1.),clamp(ec,0.,1.)*.9);
    c=mix(c,bas,smoothstep(loin.x,loin.y,dist));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`,
      }),
    );
    mer.rotation.x = -Math.PI / 2;
    S.add(mer);
    const om = new T.Mesh(
      new T.PlaneGeometry(900, 900),
      new T.ShadowMaterial({ color: "#0d4a4d", opacity: 0.2 }),
    );
    om.rotation.x = -Math.PI / 2;
    om.position.y = 0.03;
    om.receiveShadow = true;
    S.add(om);

    /* Îles */
    const doux = (a, b, x) => {
      x = Math.min(1, Math.max(0, (x - a) / (b - a)));
      return x * x * (3 - 2 * x);
    };
    function ile(i) {
      const G = new T.Group();
      G.position.copy(I[i]);
      S.add(G);
      const A = 112,
        Q = 26,
        pos = [],
        col = [],
        ix = [],
        ra = R[i],
        s = I[i].x * 0.37,
        ch = new T.Color(C.ve),
        cs = new T.Color(C.sa),
        cm = new T.Color("#ffd09c"),
        k = new T.Color();
      for (let q = 0; q <= Q; q++)
        for (let a = 0; a < A; a++) {
          const an = (a / A) * Math.PI * 2,
            b = ra * (1 + 0.1 * Math.sin(2 * an + s) + 0.05 * Math.sin(5 * an + s * 2)),
            lim = 0.7 + 0.022 * Math.sin(an * 5 + s) + 0.012 * Math.sin(an * 11),
            e = q <= 13 ? (lim * q) / 13 : lim + (1.12 - lim) * ((q - 13) / (Q - 13)) ** 1.15;
          const y =
            q < 13
              ? 1.02
              : q === 13
                ? 0.97
                : 0.3 * (1 - doux(0.86, 1.12, e)) +
                  0.36 * (1 - doux(lim, 0.95, e)) -
                  0.9 * doux(0.9, 1.12, e);
          pos.push(Math.cos(an) * b * e, y, Math.sin(an) * b * e);
          k.copy(q <= 13 ? ch : cs);
          if (q > 13) k.lerp(cm, doux(0.86, 0.98, e));
          else k.offsetHSL(0, 0, -0.03 * doux(0.55, 0.7, e) + 0.03 * (1 - e));
          col.push(k.r, k.g, k.b);
        }
      for (let q = 0; q < Q; q++)
        for (let a = 0; a < A; a++) {
          const b = (a + 1) % A,
            u = q * A;
          ix.push(u + a, u + b, u + A + a, u + b, u + A + b, u + A + a);
        }
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
      g.setAttribute("color", new T.Float32BufferAttribute(col, 3));
      g.setIndex(ix);
      g.computeVertexNormals();
      add(G, g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }));
      const o = new T.Group();
      o.position.y = 1.02;
      G.add(o);
      o.userData = { k: i < 2 ? 1 : 0, v: 0 };
      return o;
    }
    const palmes = [];
    const gf = (() => {
      const n = 22,
        p = [],
        ix = [];
      for (let i = 0; i <= n; i++) {
        const u = i / n,
          l = 0.42 * Math.sin(Math.PI * Math.min(1, u * 0.93 + 0.07)) ** 0.7 * (i % 2 ? 1 : 0.62),
          x = u * 2.5,
          y = 0.75 * u - 1.75 * u * u;
        p.push(x, y, 0, x + 0.1, y - 0.16 * l - 0.05, l, x + 0.1, y - 0.16 * l - 0.05, -l);
      }
      for (let i = 0; i < n; i++) {
        const a = i * 3,
          b = a + 3;
        ix.push(a, a + 1, b, b, a + 1, b + 1, a, b, a + 2, b, b + 2, a + 2);
      }
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
      g.setIndex(ix);
      g.computeVertexNormals();
      return g;
    })();
    const feu = [C.ve, C.vf, "#a5c23f"].map((c) => m(c, { side: T.DoubleSide, roughness: 0.7 }));
    function palmier(p, x, z, h = 4, pen = 0.9, an = 0, y = 0) {
      const G = new T.Group();
      G.position.set(x, y, z);
      G.rotation.y = an;
      p.add(G);
      const c = new T.QuadraticBezierCurve3(
        new T.Vector3(),
        new T.Vector3(pen * 0.15, h * 0.55, 0),
        new T.Vector3(pen, h, 0),
      );
      for (let i = 0; i < 9; i++) {
        const u = i / 9,
          q = c.getPoint(u + 0.055),
          t = c.getTangent(u + 0.055),
          o = cyl(G, 0.2 - 0.07 * u, 0.15 - 0.06 * u, h / 8.2, i % 2 ? "#d89a68" : C.bo, q.x, q.y, 0);
        o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), t);
      }
      const f = new T.Group();
      f.position.set(pen, h, 0);
      G.add(f);
      for (let i = 0; i < 9; i++) {
        const l = add(f, gf, feu[i % 3]);
        l.rotation.y = i * 0.698 + (i % 2) * 0.15;
        l.scale.setScalar(h * 0.2 + (i % 3) * 0.07);
        l.rotation.z = (i % 2) * 0.14;
      }
      for (let i = 0; i < 3; i++)
        boule(f, 0.17, C.or, Math.cos(i * 2.1) * 0.2, -0.16, Math.sin(i * 2.1) * 0.2);
      f.userData.d = x + z;
      palmes.push(f);
    }
    const gc = (() => {
      const A = 60,
        Q = 10,
        p = [],
        ix = [];
      for (let q = 0; q <= Q; q++)
        for (let a = 0; a <= A; a++) {
          const e = q / Q,
            an = (a / A - 0.5) * 2.5,
            b = e * (1 + 0.03 * Math.cos(an * 22));
          p.push(
            Math.sin(an) * b * 0.85,
            Math.cos(an) * b,
            0.42 * Math.sin(Math.PI * Math.min(1, e * 0.62 + 0.02)) * Math.cos(an * 0.9) +
              0.045 * e * Math.cos(an * 22),
          );
        }
      for (let q = 0; q < Q; q++)
        for (let a = 0; a < A; a++) {
          const u = q * (A + 1) + a;
          ix.push(u, u + 1, u + A + 1, u + 1, u + A + 2, u + A + 1);
        }
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
      g.setIndex(ix);
      g.computeVertexNormals();
      return g;
    })();
    const mc = [C.ro, C.rp, C.or].map((c) => m(c, { side: T.DoubleSide, roughness: 0.35 }));
    const coquille = (p, x, z, s, k = 0, an = 0) => {
      const o = add(p, gc, mc[k], x, -0.62, z);
      o.rotation.set(-1.05, 0, an, "YXZ");
      o.rotation.y = an * 0.6;
      o.scale.setScalar(s);
    };
    const rocher = (p, x, z, s, c = C.rp, y = -0.7) => {
      const g = new T.IcosahedronGeometry(1, 1);
      const o = add(p, g, m(c, { flatShading: true, roughness: 0.8 }), x, y, z);
      o.scale.set(s, s * 0.75, s * 0.9);
      o.rotation.set(x, z, s);
    };
    /* Fleurs d'hibiscus au bord de l'herbe */
    const pe = new T.SphereGeometry(0.13, 12, 8);
    pe.scale(1, 0.35, 1.5);
    pe.translate(0, 0, 0.15);
    const fleurs = (p, ra) => {
      for (let i = 0; i < 11; i++) {
        const a = i * 2.399 + ra,
          q = ra * (0.57 + (0.06 * ((i * 7) % 3)) / 3),
          g = new T.Group();
        g.position.set(Math.cos(a) * q, 0.1, Math.sin(a) * q);
        g.rotation.set(0.25, a, 0);
        p.add(g);
        const c = m([C.ro, C.bl, C.rp][i % 3]);
        for (let k = 0; k < 5; k++) {
          const o = add(g, pe, c);
          o.rotation.y = k * 1.2566;
          o.castShadow = false;
        }
        boule(g, 0.075, C.or, 0, 0.05, 0).castShadow = false;
      }
    };
    const O = R.map((_, i) => ile(i)),
      tic = [];
    O.forEach((o, i) => fleurs(o, R[i]));
    const lb = (p, w, h, d, c, x, y, z, ra = 0.1, b = 0.05) =>
      add(p, lisse(geo(w, h, d, ra, b)), typeof c === "string" ? m(c) : c, x, y, z);

    /* 0. Départ : piste d'envol */
    {
      const o = O[0];
      palmier(o, -1.6, -1.2, 3.6, -0.8);
      palmier(o, -0.9, -1.9, 2.7, 0.7, 0.5);
      coquille(o, 1.3, 3.1, 0.6, 0, 0.4);
      coquille(o, 2.3, 2.7, 0.38, 2, -0.3);
      rocher(o, -2.9, 1.3, 0.6);
      const b = cyl(o, 0.06, 0.06, 1.9, C.bl, 1.5, 0.95, -0.6);
      const w = new T.Group();
      w.position.set(1.5, 1.85, -0.6);
      o.add(w);
      for (let i = 0; i < 4; i++) {
        const c = cyl(w, 0.24 - i * 0.035, 0.2 - i * 0.035, 0.36, i % 2 ? C.bl : C.ro, 0.24 + i * 0.36, 0, 0);
        c.rotation.z = Math.PI / 2;
      }
      tic.push((t) => {
        w.rotation.y = 0.3 + 0.25 * Math.sin(t * 0.9);
        w.rotation.z = -0.12 + 0.07 * Math.sin(t * 2.1);
      });
    }
    /* 1. Hitting : ring */
    {
      const o = O[1],
        g = new T.Group();
      g.position.set(-0.5, 0, 0.5);
      g.rotation.y = -0.42;
      o.add(g);
      lb(g, 5.4, 0.75, 5.4, C.ro, 0, 0.36, 0, 0.14, 0.08);
      lb(g, 5.1, 0.1, 5.1, C.bl, 0, 0.78, 0, 0.08, 0.04);
      const rd = cyl(g, 1.15, 1.15, 0.02, C.or, 0, 0.84, 0);
      rd.castShadow = false;
      const co = [C.or, C.tu, C.ro];
      for (const x of [-1, 1])
        for (const z of [-1, 1]) {
          cyl(g, 0.12, 0.12, 2.5, C.bl, x * 2.35, 1.9, z * 2.35);
          lb(g, 0.34, 1.75, 0.34, x * z > 0 ? C.or : C.tu, x * 2.28, 1.95, z * 2.28, 0.1, 0.05);
          boule(g, 0.17, C.ro, x * 2.35, 3.2, z * 2.35);
        }
      for (let k = 0; k < 3; k++)
        for (const s of [-1, 1]) {
          const y = 1.35 + k * 0.6;
          const a = cyl(g, 0.05, 0.05, 4.6, co[k], 0, y, s * 2.35);
          a.rotation.z = Math.PI / 2;
          const b = cyl(g, 0.05, 0.05, 4.6, co[k], s * 2.35, y, 0);
          b.rotation.x = Math.PI / 2;
        }
      const gant = (x, c, s) => {
        const h = new T.Group();
        h.position.set(x, 2, 0);
        h.rotation.y = (s * Math.PI) / 2;
        g.add(h);
        const k = m(c, { roughness: 0.3 });
        boule(h, 0.62, k, 0, 0, 0.35, 0.95, 0.95, 1.1);
        boule(h, 0.27, k, -s * 0.1, 0.5, 0.15, 0.9, 0.8, 1.5);
        const q = cyl(h, 0.44, 0.5, 0.55, C.bl, 0, 0, -0.42);
        q.rotation.x = Math.PI / 2;
        return h;
      };
      const g1 = gant(-1.25, C.ro, 1),
        g2 = gant(1.25, "#3f9f98", -1);
      tic.push((t) => {
        const a = Math.max(0, Math.sin(t * 2.6)) ** 6,
          b = Math.max(0, Math.sin(t * 2.6 + 2.4)) ** 6;
        g1.position.x = -1.25 + a * 0.62 - b * 0.2;
        g2.position.x = 1.25 - b * 0.62 + a * 0.2;
        g1.position.y = 2 + 0.09 * Math.sin(t * 5);
        g2.position.y = 2 + 0.09 * Math.sin(t * 5 + 1.6);
      });
      const tel = new T.Group();
      tel.position.set(3.7, 0, -1.7);
      tel.rotation.set(-0.08, -0.3, 0);
      o.add(tel);
      lb(tel, 2.15, 4.5, 0.26, C.no, 0, 2.4, 0, 0.34, 0.07);
      plan(
        tel,
        1.94,
        4.2,
        toile(702, 1519, (x, w, h) => {
          x.beginPath();
          x.roundRect(0, 0, w, h, 84);
          x.clip();
          if (im.hitting) x.drawImage(im.hitting, 0, 0, w, h);
        }),
        0,
        2.4,
        0.135,
        true,
      );
      palmier(o, -3.9, -2.1, 4.4, -0.9);
      palmier(o, 1.4, -4.2, 3.7, 0.8, 0.4);
      coquille(o, -2.8, 5.6, 0.8, 1, 0.3);
      coquille(o, 1.6, 6.3, 0.5, 0, -0.5);
      rocher(o, 5.9, 2.1, 0.8, C.rp);
    }
    /* 2. Amoki : livre et casque */
    {
      const o = O[2],
        b = new T.Group();
      b.position.set(-0.3, 0.35, 0.6);
      b.rotation.set(0.5, 0.1, 0);
      o.add(b);
      for (const s of [-1, 1]) {
        const p = new T.Group();
        p.rotation.z = s * 0.2;
        b.add(p);
        lb(p, 3, 0.14, 3.7, "#f0453a", s * 1.5, 0, 0, 0.08, 0.05);
        lb(p, 2.8, 0.34, 3.45, C.bl, s * 1.42, 0.2, 0, 0.08, 0.04);
        const f = plan(
          p,
          2.6,
          3.2,
          toile(700, 860, (x, w, h) => {
            x.fillStyle = "#fffaf4";
            x.fillRect(0, 0, w, h);
            if (s < 0) {
              x.fillStyle = "#bee4e7";
              x.fillRect(40, 40, w - 80, 520);
              x.fillStyle = "#f49f51";
              x.beginPath();
              x.arc(480, 210, 90, 0, 7);
              x.fill();
              x.fillStyle = "#8fab3a";
              x.beginPath();
              x.ellipse(330, 600, 330, 170, 0, Math.PI, 0);
              x.fill();
              x.fillStyle = "#f490b9";
              x.beginPath();
              x.ellipse(230, 470, 120, 72, 0, 0, 7);
              x.fill();
              x.beginPath();
              x.arc(350, 425, 56, 0, 7);
              x.fill();
              x.fillStyle = noir;
              x.beginPath();
              x.arc(366, 414, 9, 0, 7);
              x.fill();
            } else {
              x.fillStyle = noir;
              x.font = "84px Chango,sans-serif";
              x.fillText("Il était", 60, 150);
              x.fillText("une fois", 60, 245);
            }
            x.fillStyle = "#d9cfc3";
            for (let i = 0; i < (s < 0 ? 4 : 8); i++)
              x.fillRect(60, (s < 0 ? 620 : 330) + i * 58, (w - 120) * (i % 3 === 2 ? 0.6 : 1), 18);
          }),
          s * 1.42,
          0.376,
          0,
        );
        f.rotation.x = -Math.PI / 2;
      }
      const h = new T.Group();
      h.position.set(-0.3, 3.4, -1.5);
      o.add(h);
      const v = m(C.ro, { roughness: 0.3 });
      add(h, new T.TorusGeometry(1.7, 0.2, 20, 70, Math.PI), v, 0, 0.2, 0);
      add(h, new T.TorusGeometry(1.5, 0.12, 16, 60, Math.PI * 0.6), m("#37585e"), 0, 0.2, 0).rotation.z =
        Math.PI * 0.2;
      for (const s of [-1, 1]) {
        const e = new T.Group();
        e.position.set(s * 1.62, -0.25, 0);
        e.rotation.z = Math.PI / 2;
        h.add(e);
        cyl(e, 0.8, 0.72, 0.42, v, 0, -s * 0.2, 0);
        add(e, new T.TorusGeometry(0.52, 0.25, 18, 44), m("#37585e"), 0, s * 0.14, 0).rotation.x =
          Math.PI / 2;
      }
      const ond = [0, 1, 2].map((i) => {
        const q = new T.Mesh(
          new T.TorusGeometry(1, 0.035, 8, 80),
          new T.MeshBasicMaterial({ color: "#fff", transparent: true }),
        );
        q.position.set(-0.3, 3.4, -1.5);
        o.add(q);
        return q;
      });
      tic.push((t) => {
        h.position.y = 3.4 + 0.18 * Math.sin(t * 1.5);
        h.rotation.z = 0.05 * Math.sin(t * 3);
        ond.forEach((q, i) => {
          const k = (t * 0.35 + i / 3) % 1;
          q.scale.setScalar(2.1 + k * 2.2);
          q.material.opacity = (1 - k) * 0.75 * Math.min(1, k * 6);
        });
      });
      palmier(o, 3.6, -1.8, 4.6, 0.9, 0.2);
      palmier(o, -4.1, -1.5, 3.8, -0.7);
      coquille(o, 3.7, 4.6, 0.9, 2, -0.5);
      coquille(o, -3.6, 4.7, 0.55, 0, 0.5);
      rocher(o, -5.3, 2.5, 0.65, C.ea);
    }
    /* 3. Formation : classe sur la plage */
    {
      const o = O[3],
        t0 = new T.Group();
      t0.position.set(-0.4, 0, -2.4);
      t0.rotation.y = 0.1;
      o.add(t0);
      for (const s of [-1, 1]) {
        const p = cyl(t0, 0.09, 0.09, 3.6, C.bo, s * 2.3, 1.7, -0.12);
        p.rotation.x = 0.05;
      }
      lb(t0, 5.3, 3.1, 0.2, "#e0a06c", 0, 2.45, 0, 0.14, 0.05);
      plan(
        t0,
        4.95,
        2.75,
        toile(1240, 690, (x, w, h) => {
          x.fillStyle = "#2c6a5a";
          x.fillRect(0, 0, w, h);
          x.fillStyle = "#fff";
          x.font = "92px Chango,sans-serif";
          x.fillText("On essaie ?", 70, 150);
          x.strokeStyle = "#ffd4e5";
          x.lineWidth = 9;
          x.lineCap = "round";
          x.strokeRect(80, 250, 250, 330);
          x.beginPath();
          x.moveTo(110, 330);
          x.lineTo(300, 330);
          x.moveTo(110, 390);
          x.lineTo(260, 390);
          x.stroke();
          x.beginPath();
          x.moveTo(390, 415);
          x.lineTo(530, 415);
          x.lineTo(495, 380);
          x.moveTo(530, 415);
          x.lineTo(495, 450);
          x.stroke();
          x.fillStyle = "#f49f51";
          x.beginPath();
          x.roundRect(590, 340, 340, 140, 36);
          x.fill();
          x.fillStyle = noir;
          x.font = "700 60px Instrument,sans-serif";
          x.fillText("Cliquez", 650, 430);
          x.fillStyle = "#d8ee8c";
          x.font = "128px Chango,sans-serif";
          x.fillText("A+", 965, 458);
        }),
        0,
        2.45,
        0.105,
      );
      lb(t0, 2, 0.08, 0.26, "#e0a06c", 0, 0.86, 0.14, 0.03, 0.02);
      [
        [-2.5, 0.6, C.or],
        [-0.1, 0.9, C.ro],
        [2.3, 0.5, "#4aa9a2"],
        [-1.4, 2.9, C.ve],
        [1.2, 3, C.or],
      ].forEach(([x, z, c], i) => {
        const g = new T.Group();
        g.position.set(x, z > 2.5 ? -0.0 : 0, z);
        g.rotation.y = (i - 2) * -0.06;
        o.add(g);
        lb(g, 1.35, 0.1, 0.8, C.bl, 0, 0.85, 0, 0.07, 0.03);
        for (const a of [-1, 1])
          for (const b of [-1, 1]) cyl(g, 0.035, 0.035, 0.82, C.bo, a * 0.55, 0.42, b * 0.3);
        const l = new T.Group();
        l.position.set(0, 0.92, 0.02);
        g.add(l);
        lb(l, 0.62, 0.035, 0.42, "#dfe7ea", 0, 0.01, 0.06, 0.03, 0.01);
        const e = lb(l, 0.62, 0.42, 0.03, c, 0, 0.22, -0.18, 0.03, 0.01);
        e.rotation.x = -0.2;
        const s = cyl(g, 0.27, 0.24, 0.12, c, 0, 0.52, 0.85);
        cyl(g, 0.05, 0.05, 0.5, C.bo, 0, 0.24, 0.85);
      });
      const pa = new T.Group();
      pa.position.set(3.9, 0, 2.1);
      pa.rotation.z = -0.12;
      o.add(pa);
      cyl(pa, 0.07, 0.07, 3.6, C.bl, 0, 1.8, 0);
      for (let i = 0; i < 10; i++) {
        const g = new T.ConeGeometry(1.95, 0.85, 6, 1, true, (i * Math.PI) / 5, Math.PI / 5);
        add(pa, g, m(i % 2 ? C.bl : C.ro, { side: T.DoubleSide }), 0, 3.5, 0);
      }
      boule(pa, 0.12, C.or, 0, 3.98, 0);
      palmier(o, -4.5, -1.9, 4.7, -0.8);
      palmier(o, 3.7, -3.3, 4, 0.9, 0.3);
      coquille(o, -4.6, 4.4, 0.75, 0, 0.5);
      coquille(o, -1.8, 6.4, 0.5, 1, 0.2);
    }
    /* 4. Design : crayon et courbe */
    {
      const o = O[4],
        c = new T.Group();
      c.position.set(2.6, 0.1, -0.7);
      c.rotation.set(0.05, 0.3, -0.26);
      o.add(c);
      add(c, new T.ConeGeometry(0.62, 1.25, 6), m("#ffd9ae", { flatShading: true }), 0, 0.55, 0).rotation.x =
        Math.PI;
      add(c, new T.ConeGeometry(0.21, 0.42, 6), m(C.no), 0, 0.12, 0).rotation.x = Math.PI;
      cyl(c, 0.62, 0.62, 3.7, m(C.or, { flatShading: true }), 0, 3.02, 0).geometry = new T.CylinderGeometry(
        0.62,
        0.62,
        3.7,
        6,
      );
      cyl(c, 0.65, 0.65, 0.42, m("#dfe3e6", { metalness: 0.5, roughness: 0.35 }), 0, 5.05, 0);
      cyl(c, 0.58, 0.6, 0.62, C.ro, 0, 5.55, 0);
      boule(c, 0.58, C.ro, 0, 5.85, 0, 1, 0.4, 1);
      const mt = m("#fff", { roughness: 0.4 }),
        mb = m("#f4709f", { roughness: 0.35 }),
        P = [
          [-4, 0.5, 1.4],
          [-3.6, 5.4, 1.2],
          [0.2, 5.6, 0.8],
          [1.1, 0.5, 1.6],
        ].map((a) => new T.Vector3(...a)),
        cb = new T.CubicBezierCurve3(...P),
        tu = add(o, new T.TubeGeometry(cb, 60, 0.13, 12), mb);
      tu.frustumCulled = false;
      const pt = [0, 3].map((i) => lb(o, 0.52, 0.52, 0.52, mt, ...P[i].toArray(), 0.08, 0.05)),
        ps = [1, 2].map((i) => boule(o, 0.27, m(C.or, { roughness: 0.35 }), ...P[i].toArray())),
        tg = [0, 1].map(() => cyl(o, 0.035, 0.035, 1, mt, 0, 0, 0)),
        haut = new T.Vector3(0, 1, 0),
        dv = new T.Vector3();
      let der = 0;
      tic.push((t, pres) => {
        if (!pres && der) return;
        P[1].set(-3.6 + 0.8 * Math.sin(t * 0.9), 4.9 + 0.6 * Math.cos(t * 0.7), 1.2);
        P[2].set(0.3 + 0.8 * Math.cos(t * 0.8), 4.8 + 0.7 * Math.sin(t * 1.1), 0.8);
        ps.forEach((b, i) => b.position.copy(P[i + 1]));
        tg.forEach((b, i) => {
          const a = P[i * 3],
            e = P[1 + i];
          dv.subVectors(e, a);
          b.position.addVectors(a, e).multiplyScalar(0.5);
          b.scale.y = dv.length();
          b.quaternion.setFromUnitVectors(haut, dv.normalize());
        });
        if (t - der > 0.05) {
          der = t;
          tu.geometry.dispose();
          tu.geometry = new T.TubeGeometry(cb, 48, 0.13, 10);
        }
      });
      [C.or, C.rp, C.ea, C.tu, C.ro, C.vf].forEach((k, i) => {
        const q = lb(
          o,
          0.95,
          0.16,
          1.25,
          k,
          -2.5 + i * 1.02,
          0.1 + (i % 2) * 0.03,
          3.6 - Math.abs(i - 2.5) * 0.16,
          0.12,
          0.05,
        );
        q.rotation.y = (i - 2.5) * -0.07;
      });
      palmier(o, -4.4, -1.9, 4.2, -0.9);
      palmier(o, -1.6, -3.9, 3.5, 0.6, 0.5);
      coquille(o, 4.5, 4, 0.8, 1, -0.5);
      coquille(o, -4.4, 4.4, 0.55, 2, 0.4);
      rocher(o, 5.6, 0.9, 0.7, C.rp);
    }
    /* 5. Web : village de touches */
    {
      const o = O[5];
      const cap = (t, c, x, y, z, s, e = noir) => {
        const g = new T.Group();
        g.position.set(x, y, z);
        g.scale.setScalar(s);
        o.add(g);
        const k = geo(1.6, 1.6, 1.15, 0.26, 0.17),
          p = k.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const u = Math.max(0, p.getZ(i) / 1.15 + 0.5),
            q = 0.2 * u;
          p.setX(i, p.getX(i) - Math.sign(p.getX(i)) * Math.min(q, Math.abs(p.getX(i))));
          p.setY(i, p.getY(i) - Math.sign(p.getY(i)) * Math.min(q, Math.abs(p.getY(i))));
        }
        lisse(k);
        const b = add(g, k, m(c, { roughness: 0.38 }), 0, 0, 0.575);
        const l = plan(
          g,
          0.95,
          0.95,
          toile(300, 300, (X, w) => {
            X.fillStyle = e;
            let f = 190;
            do {
              X.font = `${f}px Chango,sans-serif`;
              f -= 6;
            } while (X.measureText(t).width > w * 0.94);
            X.textAlign = "center";
            X.textBaseline = "middle";
            X.fillText(t, w / 2, w / 2 + 8);
          }),
          0,
          0,
          1.156,
          true,
        );
        g.rotation.x = -0.62;
        return g;
      };
      lb(o, 7, 0.6, 4.6, "#4aa9a2", -0.2, 0.28, 0.4, 0.3, 0.12);
      const K = [
        ["H", C.bl],
        ["T", C.bl],
        ["M", C.bl],
        ["L", C.bl],
        ["{", C.or],
        ["}", C.or],
        ["</>", C.ro],
        ["JS", "#ffd45e"],
      ].map(([t, c], i) => {
        const li = i < 4 ? 0 : 1;
        return cap(t, c, -2.7 + (i % 4) * 1.66, li ? 0.78 : 1.55, li ? 1.75 : -0.35, 1);
      });
      K.forEach((g, i) => {
        const y = g.position.y;
        tic.push((t) => {
          const k = (t * 1.25 - i * 0.42) % 5;
          g.position.y = y - (k > 0 && k < 0.5 ? 0.3 * Math.sin(k * 2 * Math.PI) : 0);
        });
      });
      const e = new T.Group();
      e.position.set(-0.2, 0, -2.9);
      o.add(e);
      for (const s of [-1, 1]) cyl(e, 0.09, 0.09, 3.4, C.bo, s * 1.5, 1.7, -0.1);
      lb(e, 4.8, 2.6, 0.24, C.no, 0, 3.7, 0, 0.2, 0.06);
      const LG = ["<ile>", "  <avion />", "  <coucou />", "</ile>"],
        ec = toile(960, 500, () => {});
      plan(e, 4.45, 2.3, ec, 0, 3.7, 0.13);
      let nb = -1;
      tic.push((t) => {
        const n = Math.floor(t * 9) % 62;
        if (n === nb) return;
        nb = n;
        ec.dessine((x, w, h) => {
          x.fillStyle = "#16292e";
          x.fillRect(0, 0, w, h);
          x.font = "700 72px ui-monospace,Consolas,monospace";
          let q = n;
          LG.forEach((l, i) => {
            const a = l.slice(0, Math.max(0, q));
            q -= l.length;
            x.fillStyle = ["#f490b9", "#f49f51", "#bee4e7", "#f490b9"][i];
            x.fillText(a, 60, 110 + i * 104);
          });
        });
      });
      palmier(o, 4, -2.2, 4.4, 0.9, 0.2);
      palmier(o, -4.6, -1.1, 3.7, -0.7);
      coquille(o, -3.4, 5, 0.8, 0, 0.5);
      coquille(o, 2.2, 5.8, 0.55, 2, -0.3);
      rocher(o, 5.9, 1.8, 0.7, C.ea);
    }
    /* 6. Contact : phare, boîte aux lettres, bouée donut */
    {
      const o = O[6],
        p = new T.Group();
      p.position.set(1.4, 0, -1.2);
      o.add(p);
      for (let i = 0; i < 5; i++)
        cyl(p, 1.06 - i * 0.12 - 0.12, 1.06 - i * 0.12, 1.05, i % 2 ? C.bl : C.ro, 0, 0.5 + i * 1.05, 0);
      cyl(p, 0.86, 0.86, 0.16, C.no, 0, 5.35, 0);
      cyl(p, 0.42, 0.42, 0.85, m("#ffe9a8", { emissive: "#ffb84d", emissiveIntensity: 0.9 }), 0, 5.85, 0);
      add(p, new T.ConeGeometry(0.75, 0.75, 36), m(C.ro), 0, 6.65, 0);
      lb(p, 0.6, 1, 0.2, "#37585e", 0, 0.5, 0.98, 0.2, 0.04);
      const fa = new T.Group();
      fa.position.y = 5.85;
      p.add(fa);
      for (const s of [0, Math.PI]) {
        const g = new T.ConeGeometry(1.1, 8, 32, 1, true);
        g.translate(0, -4, 0);
        g.rotateZ(Math.PI / 2);
        const q = new T.Mesh(
          g,
          new T.MeshBasicMaterial({
            color: "#fff3c4",
            transparent: true,
            opacity: 0.2,
            depthWrite: false,
            side: T.DoubleSide,
          }),
        );
        q.rotation.y = s;
        fa.add(q);
      }
      tic.push((t) => (fa.rotation.y = t * 0.7));
      const b = new T.Group();
      b.position.set(-1.7, 0, 1.4);
      b.rotation.y = 0.35;
      o.add(b);
      cyl(b, 0.1, 0.1, 1.4, C.bo, 0, 0.7, 0);
      lb(b, 1.1, 0.75, 1.5, C.or, 0, 1.7, 0, 0.3, 0.07);
      lb(b, 0.8, 0.45, 0.05, C.bl, 0, 1.7, 0.77, 0.08, 0.02);
      const d = lb(b, 0.08, 0.7, 0.14, C.ro, 0.62, 1.95, -0.1, 0.03, 0.02);
      tic.push((t) => (d.rotation.x = -0.6 - 0.6 * Math.sin(Math.min(1, (t * 0.4) % 3) * Math.PI)));
      palmier(o, -2.7, -1.6, 4, -0.8);
      palmier(o, 3.1, 0.6, 3.2, 0.8, -0.3);
      coquille(o, 0.6, 4.8, 0.8, 1, 0.1);
    }
    const bouee = new T.Group();
    bouee.position.set(I[6].x - 5.6, 0.25, I[6].z + 5.2);
    S.add(bouee);
    {
      const pa = new T.TorusGeometry(1.05, 0.5, 26, 70);
      pa.rotateX(-Math.PI / 2);
      add(bouee, pa, m("#eab06c"));
      const gl = new T.TorusGeometry(1.05, 0.55, 30, 120);
      gl.rotateX(-Math.PI / 2);
      const p = gl.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
          z = p.getZ(i),
          a = Math.atan2(z, x),
          l = 0.07 + 0.1 * Math.sin(a * 6) + 0.05 * Math.sin(a * 11 + 1);
        if (p.getY(i) < l) {
          const D = Math.hypot(x, z),
            k = (1.05 + (D - 1.05) * 0.8) / D;
          p.setXYZ(i, x * k, l - 0.08, z * k);
        }
      }
      gl.computeVertexNormals();
      add(bouee, gl, m(C.ro, { roughness: 0.25 }));
      const cs = [C.bl, "#ffd45e", C.tu, C.or].map((c) => m(c)),
        vg = new T.CapsuleGeometry(0.045, 0.16, 4, 8);
      for (let i = 0; i < 34; i++) {
        const a = i * 2.399,
          f = ((Math.abs(Math.sin(i * 12.99) * 437.58) % 1) - 0.45) * 1.9,
          q = 0.565,
          o = add(
            bouee,
            vg,
            cs[i % 4],
            (1.05 + q * Math.sin(f)) * Math.cos(a),
            q * Math.cos(f),
            (1.05 + q * Math.sin(f)) * Math.sin(a),
          );
        o.quaternion.setFromUnitVectors(
          new T.Vector3(0, 1, 0),
          new T.Vector3(Math.cos(i * 1.7), 0, Math.sin(i * 1.7)),
        );
      }
    }
    /* Nuages */
    const nu = [];
    for (let i = 0; i < 13; i++) {
      const g = new T.Group();
      g.position.set(-50 + i * 27, 11 + ((i * 7) % 5) * 2.6, -88 - ((i * 13) % 4) * 14);
      const mm = m(i % 3 ? "#ffffff" : "#fff0f5", {
        roughness: 1,
        emissive: "#ffd4e5",
        emissiveIntensity: 0.5,
      });
      for (let k = 0; k < 5; k++) {
        const o = boule(
          g,
          2.1 - Math.abs(k - 2) * 0.45,
          mm,
          (k - 2) * 2,
          Math.sin(k * 2 + i) * 0.35,
          0,
          1.15,
          0.72,
          1,
        );
        o.castShadow = o.receiveShadow = false;
      }
      g.scale.setScalar(1.3 + (i % 3) * 0.5);
      S.add(g);
      nu.push(g);
    }

    /* Avion et banderole */
    const av = new T.Group(),
      ac = new T.Group();
    S.add(av);
    av.add(ac);
    {
      const a = ac,
        ro = m(C.or, { roughness: 0.3 }),
        bl = m(C.bl, { roughness: 0.35 });
      boule(a, 0.42, ro, 0, 0, 0, 1, 1, 2.9);
      const q = add(a, new T.ConeGeometry(0.3, 1.5, 28), ro, 0, 0.06, 1.35);
      q.rotation.x = Math.PI / 2;
      const nz = cyl(a, 0.4, 0.34, 0.4, bl, 0, 0, -1.02);
      nz.rotation.x = Math.PI / 2;
      const ai = lb(a, 4.6, 0.85, 0.12, m(C.ro, { roughness: 0.3 }), 0, 0.12, -0.22, 0.4, 0.05);
      ai.rotation.x = -Math.PI / 2;
      for (const s of [-1, 1]) {
        const b = lb(a, 0.42, 0.86, 0.14, bl, s * 1.55, 0.12, -0.22, 0.03, 0.03);
        b.rotation.x = -Math.PI / 2;
      }
      const am = lb(a, 1.7, 0.5, 0.09, m(C.ro, { roughness: 0.3 }), 0, 0.14, 1.72, 0.24, 0.04);
      am.rotation.x = -Math.PI / 2;
      const de = lb(a, 0.72, 0.85, 0.09, m(C.ro, { roughness: 0.3 }), 0, 0.5, 1.72, 0.26, 0.04);
      de.rotation.y = Math.PI / 2;
      boule(a, 0.33, m("#2f6f76", { roughness: 0.1 }), 0, 0.33, -0.12, 0.9, 0.75, 1.35);
      boule(a, 0.13, C.ro, 0, 0, -1.3);
      for (const s of [-1, 1]) {
        cyl(a, 0.035, 0.035, 0.45, C.bl, s * 0.42, -0.45, -0.35).rotation.z = s * 0.5;
        const r0 = cyl(a, 0.17, 0.17, 0.12, C.no, s * 0.55, -0.66, -0.35);
        r0.rotation.z = Math.PI / 2;
      }
    }
    const hel = new T.Group();
    hel.position.z = -1.28;
    ac.add(hel);
    lb(hel, 1.9, 0.15, 0.05, C.no, 0, 0, 0, 0.07, 0.02);
    const dq = new T.Mesh(
      new T.CircleGeometry(0.95, 40),
      new T.MeshBasicMaterial({
        color: "#fff",
        transparent: true,
        opacity: 0.22,
        side: T.DoubleSide,
        depthWrite: false,
      }),
    );
    hel.add(dq);
    const SB = 36,
      LB = 6.6,
      HB = 1.25,
      bt = (f) => {
        const t = toile(1536, 290, (x, w, h) => {
          x.fillStyle = "#fffaf4";
          x.fillRect(0, 0, w, h);
          x.fillStyle = "#f490b9";
          x.fillRect(0, 0, w, 22);
          x.fillRect(0, h - 22, w, 22);
          x.fillStyle = noir;
          x.font = "118px Chango,sans-serif";
          x.textAlign = "center";
          x.textBaseline = "middle";
          if (f) {
            x.translate(w, 0);
            x.scale(-1, 1);
          }
          x.fillText("Bienvenue à bord !", w / 2, h / 2 + 8);
        });
        return t;
      };
    const gb = new T.BufferGeometry(),
      vb = new Float32Array((SB + 1) * 6),
      ub = [],
      xb = [];
    for (let i = 0; i <= SB; i++) {
      ub.push(1 - i / SB, 1, 1 - i / SB, 0);
      if (i < SB) {
        const a = i * 2;
        xb.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
    }
    gb.setAttribute("position", new T.BufferAttribute(vb, 3));
    gb.setAttribute("uv", new T.Float32BufferAttribute(ub, 2));
    gb.setIndex(xb);
    for (const [s, f] of [
      [T.FrontSide, false],
      [T.BackSide, true],
    ]) {
      const tb = bt(f),
        o = new T.Mesh(
          gb,
          new T.MeshStandardMaterial({
            map: tb,
            side: s,
            roughness: 0.9,
            emissive: "#fff",
            emissiveMap: tb,
            emissiveIntensity: 0.35,
          }),
        );
      o.frustumCulled = false;
      o.castShadow = s === T.FrontSide;
      S.add(o);
    }
    const cable = new T.Line(
      new T.BufferGeometry().setAttribute("position", new T.BufferAttribute(new Float32Array(9), 3)),
      new T.LineBasicMaterial({ color: C.no }),
    );
    cable.frustumCulled = false;
    S.add(cable);

    /* Vol et caméra */
    const secs = [...document.querySelectorAll("main>section")],
      liens = [...document.querySelectorAll(".menu a")];
    let zo = 0,
      zb = 0,
      pause = false,
      but = 0,
      ou = 0,
      ai = -1,
      large = true,
      D = 26,
      W = 0,
      H = 0;
    const blocs = secs.map((s) => s.firstElementChild),
      bas = document.querySelector(".bas");
    /* Portrait : le texte est fixé en bas (position sticky). Il reste visible tant que l'île est à l'arrêt, puis s'efface avant de bouger */
    const efface = (y, c) => {
      const f = document.activeElement?.matches(":focus-visible") ? document.activeElement : null;
      blocs.forEach((b, i) => {
        let o = 1;
        if (!large && !b.contains(f)) {
          const t = y - c[i],
            fin = secs[i].offsetHeight - H,
            debut = Math.max(0.12 * ((c[i + 1] ?? 0) - c[i]), 90 + b.offsetHeight + 76 - H);
          if (t < 0 && i) o = 1 - doux(0.12, 0.2, -t / (c[i] - c[i - 1]));
          else if (i < N - 1 && fin > debut) o = 1 - doux(debut, fin, t);
        }
        for (const e of i ? [b] : [b, bas]) {
          e.style.opacity = o === 1 ? "" : o;
          e.style.pointerEvents = o < 0.1 ? "none" : "";
        }
      });
    };
    const lire = () => {
      const y = scrollY,
        c = secs.map((s) => s.offsetTop);
      let i = 0;
      while (i < c.length - 1 && y >= c[i + 1]) i++;
      efface(y, c);
      let f = i < c.length - 1 ? (y - c[i]) / (c[i + 1] - c[i]) : 0;
      f = doux(0.12, 0.88, f);
      but = i + f;
      const k = Math.round(but);
      if (k !== ai) {
        ai = k;
        liens.forEach((l, j) =>
          j === k ? l.setAttribute("aria-current", "true") : l.removeAttribute("aria-current"),
        );
        const l = liens[k];
        l.parentNode.scrollTo({ left: l.offsetLeft - 60, behavior: calme ? "auto" : "smooth" });
      }
    };
    const taille = () => {
      W = innerWidth;
      H = innerHeight;
      large = W / H > 1.05;
      r.setSize(W, H, false);
      cam.aspect = W / H;
      const tn = Math.tan(Math.PI / 12);
      D = Math.max(25, (large ? 15.5 : 15.8) / (2 * tn * cam.aspect * (large ? 0.6 : 0.98)));
      let dy = large ? -H * 0.02 : H * (H < 700 ? 0.225 : 0.18);
      if (!large) {
        /* L'île (4.9 au-dessus du centre visé, 6.4 en dessous) tient entre le menu et le texte le plus haut */
        const y0 = liens[0].offsetTop + liens[0].offsetHeight,
          haut = (b) => Math.round(H - parseFloat(getComputedStyle(b).bottom) - b.getBoundingClientRect().height),
          y1 = Math.max(y0 + 90, Math.min(...blocs.map(haut))),
          f = H / (2 * tn);
        D = Math.max(D, (f * (4.9 + 6.4)) / (y1 - y0));
        const u = f / D;
        dy = H / 2 - Math.min(Math.max(H / 2 - dy, y0 + 4.9 * u), y1 - 6.4 * u);
      }
      cam.setViewOffset(W, H, large ? -W * 0.19 : 0, dy, W, H);
      cam.updateProjectionMatrix();
      ue.loin.value.set(D + 40, D + 230);
      lire();
    };
    const centre = (t, v) => {
      const i = Math.min(N - 2, Math.max(0, Math.floor(t))),
        f = t - i;
      v.lerpVectors(I[i], I[i + 1], f);
      return v;
    };
    const f0 = new T.Vector3(),
      pa = new T.Vector3(),
      pd = new T.Vector3(),
      vit = new T.Vector3(1, 0, 0),
      oe = new T.Vector3(),
      tr = [],
      q0 = new T.Quaternion(),
      mx = new T.Matrix4(),
      Z = new T.Vector3(),
      tmp = new T.Vector3();
    const jour = [
      ["#ffe0ec", "#a6dbe2", "#fff1dc"],
      ["#ffd0e1", "#a3d6de", "#ffeccf"],
      ["#ffb98a", "#f7a3c4", "#ffc890"],
    ].map((a) => a.map((c) => new T.Color(c)));
    const vole = (t, v) => {
      const a = t * 0.8 - 1.1,
        k = ou < 0.5 ? 1 : 0,
        ra = 5.3 - 0.6 * Math.max(0, 1 - ou * 2);
      v.set(
        f0.x - 1.6 + Math.cos(a) * ra,
        (ou < 1 ? 5 + doux(0, 1, ou) * 2.7 : 7.7) + 0.35 * Math.sin(t * 1.3),
        f0.z - Math.sin(a) * ra * 0.8,
      );
      return v;
    };
    function image(t, dt) {
      zo += (zb - zo) * (calme ? 1 : 1 - Math.exp(-dt * 4.5));
      ou += (but - ou) * (calme ? 1 : 1 - Math.exp(-dt * 3.2));
      centre(ou, f0);
      const e = ou / (N - 1);
      const pe = 1 - 2 * Math.abs(ou - Math.round(ou));
      const el = 0.235 + 0.03 * Math.sin(ou * 2.3),
        /* Paysage très bas : sur Design, on pivote pour sortir l'île voisine du champ */
        az = 0.2 * Math.sin(ou * 1.7) - (large && H <= 480 ? 0.3 * doux(0, 1, 1 - Math.abs(ou - 4)) : 0);
      oe.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el))
        .multiplyScalar(
          D * (1 + (1 - pe) * 0.32) * (large ? 1 : 1 - 0.24 * Math.max(0, 1 - ou)) * (1 - 0.62 * zo),
        )
        .add(f0);
      oe.y += 1.6;
      cam.position.copy(oe);
      cam.lookAt(f0.x, f0.y + 3.3 - 1.3 * zo, f0.z);
      sol.position.set(f0.x - 9, 20 - e * 5, f0.z + 12);
      sol.target.position.copy(f0);
      const a = jour[e < 0.5 ? 0 : 1],
        b = jour[e < 0.5 ? 1 : 2],
        k = doux(0, 1, e < 0.5 ? e * 2 : e * 2 - 1);
      uc.bas.value.lerpColors(a[0], b[0], k);
      uc.haut.value.lerpColors(a[1], b[1], k);
      sol.color.lerpColors(a[2], b[2], k);
      ciel.position.set(f0.x, 0, f0.z);
      mer.position.x = om.position.x = f0.x;
      ue.t.value = t;
      O.forEach((o, i) => {
        const u = o.userData,
          ci = Math.abs(ou - i) < 0.62 ? 1 : 0;
        /* Une île surgit : son.js joue un « pop » */
        if (ci && !u.la) dispatchEvent(new Event("ile"));
        u.la = ci;
        if (calme) u.k = 1;
        else {
          for (let s = 0; s < 2; s++) {
            u.v += (((ci - u.k) * 110 - u.v * 11) * dt) / 2;
            u.k += (u.v * dt) / 2;
          }
        }
        o.visible = u.k > 0.02;
        o.scale.set(Math.max(0.02, u.k), Math.max(0.02, u.k + u.v * 0.02), Math.max(0.02, u.k));
      });
      const pr = Math.round(ou);
      tic.forEach((f) => f(t, pr === 4));
      palmes.forEach((p) => {
        p.rotation.z = 0.05 * Math.sin(t * 1.4 + p.userData.d);
        p.rotation.x = 0.04 * Math.cos(t * 1.1 + p.userData.d);
      });
      bouee.position.y = 0.25 + 0.12 * Math.sin(t * 1.6);
      bouee.rotation.set(0.07 * Math.sin(t * 1.2), t * 0.15, 0.07 * Math.cos(t * 1.4));
      nu.forEach((n, i) => (n.position.x += dt * 0.25 * (1 + (i % 3))));
      vole(t, pa);
      pd.copy(vole(t - 0.08, tmp));
      if (tr.length) {
        vit.lerp(tmp.subVectors(pa, tr[0]).divideScalar(Math.max(dt, 0.001)), calme ? 1 : 0.12);
      }
      if (!tr.length || vit.lengthSq() < 0.01) vit.subVectors(pa, pd).multiplyScalar(12);
      if (!tr.length) for (let i = 0; i < 90; i++) tr.push(vole(t - i * 0.05, new T.Vector3()).clone());
      if (tr[0].distanceTo(pa) > 0.12) tr.unshift(pa.clone());
      while (tr.length > 260) tr.pop();
      av.position.copy(pa);
      Z.copy(pa).add(vit);
      mx.lookAt(pa, Z, haut0);
      q0.setFromRotationMatrix(mx);
      av.quaternion.slerp(q0, calme ? 1 : 0.18);
      ac.rotation.z = 0.32 + 0.06 * Math.sin(t * 2);
      hel.rotation.z = t * 38;
      let s = 1.75,
        ac0 = 0,
        j = 0;
      const pt = (d, v) => {
        while (j < tr.length - 2 && ac0 + tr[j].distanceTo(tr[j + 1]) < d) {
          ac0 += tr[j].distanceTo(tr[j + 1]);
          j++;
        }
        const g = tr[j].distanceTo(tr[j + 1]) || 1;
        return v.lerpVectors(tr[j], tr[j + 1], Math.min(1, (d - ac0) / g));
      };
      pt(s, tmp);
      const L = cable.geometry.attributes.position;
      L.setXYZ(0, tmp.x, tmp.y + 0.1, tmp.z);
      for (let i = 0; i <= SB; i++) {
        pt(s + 1.3 + (i / SB) * LB, tmp);
        const y = tmp.y + 0.13 * Math.sin(t * 5 - i * 0.42) * (i / SB + 0.15),
          w = 0.16 * Math.sin(t * 4 - i * 0.5) * (i / SB);
        vb.set([tmp.x, y + HB / 2, tmp.z + w, tmp.x, y - HB / 2, tmp.z + w], i * 6);
        if (!i) {
          L.setXYZ(1, tmp.x, y + HB / 2, tmp.z);
          L.setXYZ(2, tmp.x, y - HB / 2, tmp.z);
          L.needsUpdate = true;
        }
      }
      gb.attributes.position.needsUpdate = true;
      gb.computeVertexNormals();
      r.render(S, cam);
    }
    const haut0 = new T.Vector3(0, 1, 0);
    addEventListener("resize", taille);
    addEventListener(
      "scroll",
      () => {
        lire();
        if (calme) requestAnimationFrame(() => image(4, 0.016));
      },
      { passive: true },
    );
    /* Clavier : l'élément qui reçoit le focus est toujours visible, et son île revient à l'écran */
    document.querySelector("main").addEventListener("focusin", (e) => {
      const s = e.target.closest("section");
      if (!large && e.target.matches(":focus-visible") && Math.abs(scrollY - s.offsetTop) > 0.18 * H)
        s.scrollIntoView();
      lire();
    });
    document.querySelector("main").addEventListener("focusout", () => requestAnimationFrame(lire));
    document.addEventListener("click", (e) => {
      const a = e.target.closest(".menu a");
      if (!a) return;
      e.preventDefault();
      document.querySelector(a.getAttribute("href")).scrollIntoView();
      history.replaceState(null, "", a.getAttribute("href"));
    });
    MONDE = {
      plonge: (v) => {
        zb = v;
      },
      pause: (v) => {
        pause = v;
      },
    };
    taille();
    ou = but;
    if (calme) {
      image(4, 0.016);
      addEventListener("resize", () => image(4, 0.016));
    } else {
      let d = performance.now(),
        t = 0;
      let mo = 16,
        qa = r.getPixelRatio(),
        fr = 0;
      const b = (n) => {
        if (!pause) {
          const dt = Math.min(0.05, (n - d) / 1000);
          mo += (Math.min(200, n - d) - mo) * 0.05;
          d = n;
          t += dt;
          image(t, dt);
          if (++fr > 50 && mo > 27 && qa > 0.75) {
            qa = Math.max(0.75, qa * 0.8);
            r.setPixelRatio(qa);
            r.setSize(W, H, false);
            fr = 0;
          }
        }
        requestAnimationFrame(b);
      };
      requestAnimationFrame(b);
    }
  }

  /* Pages : l'île grossit, puis sa couleur s'ouvre en cercle */
  const PG = {
      "qui-suis-je": ["p-qui", "accueil"],
      "etude-hitting": ["p-hitting", "hitting"],
      formations: ["p-formations", "formation"],
      "etude-amoki": ["p-amoki", "amoki"],
      "ux-ui": ["p-design", "design"],
      code: ["p-web", "web"],
    },
    gid = (i) => document.getElementById(i),
    rt = gid("retour");
  let ouverte = null,
    min1,
    min2;
  function route(anim = true) {
    const h = location.hash.slice(1),
      n = PG[h] ? h : null;
    if (n === ouverte) return;
    clearTimeout(min1);
    clearTimeout(min2);
    const av = ouverte;
    ouverte = n;
    anim = anim && !calme;
    const fond = (v) => {
      document.querySelector("main").inert = v;
      document.querySelector(".menu").inert = v;
      document.documentElement.style.overflow = v ? "hidden" : "";
    };
    if (av) {
      const p = gid(PG[av][0]);
      p.inert = true;
      p.style.zIndex = n ? 4 : 5;
      if (n)
        setTimeout(
          () => {
            if (ouverte !== av) {
              p.classList.remove("va", "on");
            }
          },
          anim ? 1250 : 0,
        );
      else {
        p.classList.toggle("va", anim);
        p.classList.remove("on");
      }
      if (!n) {
        MONDE?.pause(false);
        MONDE?.plonge(0);
        rt.classList.remove("on");
        fond(false);
        /* Retour sur l'île de la page, ou sur une autre si un lien y mène (Me contacter) */
        const autre = h && h !== PG[av][1] && document.querySelector(`main > section[id="${CSS.escape(h)}"]`);
        if (autre) autre.scrollIntoView({ behavior: "instant" });
        const cible = autre ? autre.querySelector("a, button") : document.querySelector(`[data-page="${av}"]`);
        setTimeout(() => cible?.focus({ preventScroll: true }), 80);
      }
    }
    if (n) {
      const p = gid(PG[n][0]),
        ile = gid(PG[n][1]);
      p.style.zIndex = 5;
      if (Math.abs(ile.getBoundingClientRect().top) > innerHeight * 0.5)
        ile.scrollIntoView({ behavior: "instant" });
      MONDE?.plonge(1);
      min1 = setTimeout(
        () => {
          fond(true);
          p.scrollTop = 0;
          p.classList.toggle("va", anim);
          p.classList.add("on");
          p.inert = false;
          rt.classList.add("on");
          setTimeout(() => p.querySelector("h1").focus({ preventScroll: true }), 80);
          min2 = setTimeout(() => MONDE?.pause(true), 900);
        },
        anim ? 430 : 0,
      );
    }
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-page]");
    if (b) location.hash = b.dataset.page;
  });
  const ferme = () => {
    if (ouverte) location.hash = PG[ouverte][1];
  };
  rt.onclick = ferme;
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") ferme();
  });
  addEventListener("hashchange", () => route());
  (async () => {
    await Promise.all(
      [img("hitting"), document.fonts.load("40px Chango"), document.fonts.load("700 40px Instrument")].map(
        (p) => Promise.resolve(p).catch(() => {}),
      ),
    );
    try {
      await monde();
    } catch (e) {
      console.error(e);
      cv.style.display = "none";
    }
    route(false);
    document.body.dataset.pret = 1;
  })();
}
