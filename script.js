/* ── Scroll progress & nav ─────────────────────────────────── */
const prog = document.getElementById('prog');
const nav = document.getElementById('nav');

function updateScroll() {
  const total = document.documentElement.scrollHeight - window.innerHeight;
  if (prog) prog.style.width = total > 0 ? (window.scrollY / total * 100) + '%' : '0%';
  if (nav) nav.classList.toggle('scrolled', window.scrollY > 40);
}

let ticking = false;
window.addEventListener('scroll', () => {
  if (!ticking) {
    requestAnimationFrame(() => { updateScroll(); ticking = false; });
    ticking = true;
  }
}, { passive: true });
updateScroll();

/* ── Apparition au défilement ──────────────────────────────── */
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const animated = document.querySelectorAll('.reveal, .stagger');

if (reduced || !('IntersectionObserver' in window)) {
  animated.forEach(el => el.classList.add('in'));
} else {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      obs.unobserve(e.target);
    });
  }, { threshold: 0.07 });
  animated.forEach(el => obs.observe(el));
}
