/* Luis Rodríguez · web personal — enlaces, navegación y película que avanza con el scroll */
'use strict';

/* ===== DATOS (edita aquí) ===== */
const YO = {
  whatsapp: '573134308017',
  mensajes: {
    general: 'Hola Luis, vi tu página y quiero hablar sobre un sistema para mi empresa.',
    diagnostico: 'Hola Luis, vi tu página y quiero agendar el diagnóstico de 30 minutos.',
  },
  instagram: 'https://www.instagram.com/luis.rodriguez.ia/',
  youtube: 'https://www.youtube.com/@LuisRodriguezia',
  tiktok: 'https://www.tiktok.com/@luis.consultor.ia',
  /* Medición de visitas (GoatCounter, sin cookies). Vacío = apagada, no carga nada.
     Para encenderla: el código del sitio, p. ej. 'luisrodriguez' si el panel es luisrodriguez.goatcounter.com */
  goatcounter: '',
  pelicula: { escritorio: 'img/film/luis-desktop.mp4', movil: 'img/film/luis-mobile.mp4' },
};

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.remove('no-js');
if (reduced) document.documentElement.classList.add('motion-off');

/* ---- enlaces ---- */
const waUrl = (tipo) => `https://wa.me/${YO.whatsapp}?text=${encodeURIComponent(YO.mensajes[tipo] || YO.mensajes.general)}`;
document.querySelectorAll('[data-wa]').forEach(a => { a.href = waUrl(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });
document.querySelectorAll('[data-ig]').forEach(a => { a.href = YO.instagram; a.target = '_blank'; a.rel = 'noopener'; });
document.querySelectorAll('[data-yt]').forEach(a => { a.href = YO.youtube; a.target = '_blank'; a.rel = 'noopener'; });
document.querySelectorAll('[data-tt]').forEach(a => { a.href = YO.tiktok; a.target = '_blank'; a.rel = 'noopener'; });

/* ---- medición: visitas y clics a WhatsApp, con el lugar de la página donde se hizo clic ---- */
(function medicion() {
  if (!YO.goatcounter) return;
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.v5.js';
  s.integrity = 'sha384-atnOLvQb9t+jTSipvd75X2yginT4PjVbqDdlJAmxMm+wYElFmeR6EmLP5bYeoRVQ';
  s.crossOrigin = 'anonymous';
  s.dataset.goatcounter = `https://${YO.goatcounter}.goatcounter.com/count`;
  document.head.appendChild(s);
  const lugar = (a) => a.classList.contains('wa-float') ? 'flotante' : a.closest('.nav, .menu') ? 'menu' : (a.closest('section[id]') || { id: 'otro' }).id;
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-wa]');
    if (!a || !window.goatcounter || !window.goatcounter.count) return;
    window.goatcounter.count({ path: `whatsapp-${lugar(a)}${a.dataset.wa ? '-' + a.dataset.wa : ''}`, title: 'Clic a WhatsApp', event: true });
  });
})();

/* ---- navegación: oscura sobre la película, clara sobre el papel ---- */
const nav = document.getElementById('nav');
const filmEl = document.querySelector('.film');
const onScrollNav = () => {
  nav.classList.toggle('solid', window.scrollY > 40);
  const pastFilm = filmEl ? window.scrollY > filmEl.offsetTop + filmEl.offsetHeight - nav.offsetHeight : true;
  nav.classList.toggle('light', pastFilm);
};
onScrollNav(); window.addEventListener('scroll', onScrollNav, { passive: true });
const burger = document.getElementById('burger'), menu = document.getElementById('menu');
burger.addEventListener('click', () => { const open = menu.classList.toggle('open'); burger.setAttribute('aria-expanded', open); document.body.style.overflow = open ? 'hidden' : ''; });
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { menu.classList.remove('open'); document.body.style.overflow = ''; }));

/* ---- entradas de sección (solo transform) ---- */
if (!reduced && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => { entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
} else {
  document.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
}

/* ---- videos de los casos: se reproducen solo cuando se ven ---- */
(function casos() {
  const vids = Array.from(document.querySelectorAll('.caso video'));
  if (!vids.length) return;
  if (reduced) { vids.forEach(v => { v.removeAttribute('autoplay'); v.pause(); }); return; }
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => { entries.forEach(e => { const v = e.target; if (e.isIntersecting) { v.play().catch(() => {}); } else { v.pause(); } }); }, { threshold: .3 });
  vids.forEach(v => io.observe(v));
})();

/* ---- película que avanza con el scroll ---- */
(function pelicula() {
  const film = document.querySelector('.film'), video = document.getElementById('film-video');
  const chapters = Array.from(document.querySelectorAll('.chapter'));
  const index = Array.from(document.querySelectorAll('.film-index button'));
  if (!film || !video) return;
  const mobile = window.matchMedia('(max-width: 760px)').matches;
  const src = mobile ? YO.pelicula.movil : YO.pelicula.escritorio;

  const progress = () => { const total = film.offsetHeight - window.innerHeight; if (total <= 0) return 0; const p = -film.getBoundingClientRect().top / total; return Math.min(1, Math.max(0, p)); };
  const setChapter = (p) => {
    const i = Math.min(chapters.length - 1, Math.floor(p * chapters.length));
    chapters.forEach((c, k) => c.classList.toggle('on', k === i));
    index.forEach((b, k) => b.classList.toggle('on', k === i));
  };
  index.forEach(b => b.addEventListener('click', () => {
    const k = +b.dataset.go; const total = film.offsetHeight - window.innerHeight;
    window.scrollTo({ top: film.offsetTop + total * ((k + .5) / chapters.length), behavior: reduced ? 'auto' : 'smooth' });
  }));
  if (reduced) { chapters.forEach(c => c.classList.add('on')); return; }

  let duration = 0, ready = false, seeking = false, pending = null;
  const seekTo = (t) => { if (Math.abs(video.currentTime - t) < .02) return; seeking = true; video.currentTime = t; };
  video.addEventListener('loadedmetadata', () => { duration = video.duration || 0; ready = duration > 0; update(); });
  video.addEventListener('seeked', () => { seeking = false; if (pending !== null) { const t = pending; pending = null; seekTo(t); } });
  const update = () => {
    const p = progress();
    setChapter(p);
    if (!ready) return;
    const t = p * Math.max(0, duration - .06);
    if (seeking) pending = t; else seekTo(t);
  };
  let ticking = false;
  window.addEventListener('scroll', () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { ticking = false; update(); }); }, { passive: true });
  window.addEventListener('resize', update);
  update();

  fetch(src).then(r => r.ok ? r.blob() : Promise.reject(r.status)).then(b => { video.src = URL.createObjectURL(b); video.load(); }).catch(() => { /* queda el póster */ });
  const prime = () => { video.play().then(() => video.pause()).catch(() => {}); window.removeEventListener('touchstart', prime); };
  window.addEventListener('touchstart', prime, { passive: true });
})();
