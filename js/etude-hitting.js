/* Page Hitting : la démo du matching */
{
  const $ = (i) => document.getElementById(i),
    A = [
      ["Lina M.", "F", "Junior", 57, 4],
      ["Sami B.", "H", "Senior", 71, 9],
      ["Noé T.", "H", "Cadet", 52, 1],
    ];
  const B = [
    ["Inès R.", "F", "Junior", 58, 5],
    ["Maya D.", "F", "Junior", 66, 4],
    ["Jade K.", "F", "Senior", 57, 12],
    ["Yanis C.", "H", "Senior", 72, 8],
    ["Hugo P.", "H", "Senior", 70, 22],
    ["Tom L.", "H", "Cadet", 53, 2],
    ["Adam S.", "H", "Cadet", 60, 1],
  ];
  const f = (n, m) => n + " " + m + (n > 1 ? "s" : ""),
    carte = ([n, s, c, p, k]) =>
      `<span class="hf ${s}" aria-label="${s === "F" ? "Femme" : "Homme"}">${s}</span>`;
  let i = 0;
  const juge = (a, b) =>
    a[1] !== b[1]
      ? [9, a[1] === "F" ? "Pas la même compétition : hommes" : "Pas la même compétition : femmes"]
      : a[2] !== b[2]
        ? [5, "Catégorie d’âge différente"]
        : Math.abs(a[3] - b[3]) > 3
          ? [3, `${Math.abs(a[3] - b[3])} kg d’écart`]
          : [0, "Compatible"];
  function draw() {
    const a = A[i];
    [...$("ch").children].forEach((b, k) => b.setAttribute("aria-pressed", k === i));
    const l = B.map((b) => [b, ...juge(a, b)])
        .filter((x) => x[1] < 9)
        .sort((x, y) => x[1] - y[1]),
      n = l.filter((x) => !x[1]).length;
    $("bi").textContent =
      `${f(n, "adversaire")} compatible${n > 1 ? "s" : ""} pour ${a[0]}${n > 1 ? " : comparez leur expérience" : ""}`;
    $("li").innerHTML = l
      .map(
        ([b, g, t]) =>
          `<li class="${g ? "" : "ok"}">${carte(b)}<b>${b[0]}</b><span>${b[2]}, ${b[3]} kg, ${f(b[4], "combat")}</span><span class="r">${t}</span></li>`,
      )
      .join("");
  }
  $("ch").innerHTML = A.map(
    (a) =>
      `<button type="button">${carte(a)}<span><b>${a[0]}</b><small>${a[2]}, ${a[3]} kg, ${f(a[4], "combat")}</small></span></button>`,
  ).join("");
  [...$("ch").children].forEach(
    (b, k) =>
      (b.onclick = () => {
        i = k;
        draw();
      }),
  );
  draw();
}
