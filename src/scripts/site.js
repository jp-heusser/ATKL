/* Comportamientos comunes de todas las páginas (sin librerías). */
import { startLightning } from './lightning.js';

// Los rayos arrancan cuando la página ya cargó y el navegador está libre (no compiten con la carga).
const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 300));
if (document.readyState === 'complete') idle(startLightning);
else window.addEventListener('load', () => idle(startLightning), { once: true });

/* ---------- Tema claro / oscuro (siempre abre en oscuro) ---------- */
const META = { light: '#f4f4f1', dark: '#000000' };
const applyTheme = (t) => {
  document.documentElement.dataset.theme = t;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', META[t]);
  const b = document.getElementById('theme-toggle');
  if (b) {
    b.setAttribute('aria-label', t === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro');
    b.querySelector('.ic-sun').hidden = t === 'light';
    b.querySelector('.ic-moon').hidden = t !== 'light';
  }
};
applyTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
document.getElementById('theme-toggle')?.addEventListener('click', () => {
  const t = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  try {
    localStorage.setItem('atkl_theme', t);
  } catch {}
  applyTheme(t);
});

/* ---------- Botones "copiar" ---------- */
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-copy]');
  if (!b) return;
  const value = b.dataset.copy === 'url' ? location.origin + location.pathname : b.dataset.copy;
  const original = b.dataset.label || b.textContent;
  b.dataset.label = original;
  try {
    await navigator.clipboard.writeText(value);
    b.textContent = b.dataset.done || 'Copiado ✓';
  } catch {
    window.prompt?.('Copia este texto:', value);
  }
  setTimeout(() => (b.textContent = original), 1800);
});

/* ---------- Brillo que sigue al cursor en los botones ---------- */
document.addEventListener('pointermove', (e) => {
  const a = e.target.closest?.('.link-btn');
  if (!a) return;
  const r = a.getBoundingClientRect();
  a.style.setProperty('--mx', `${e.clientX - r.left}px`);
  a.style.setProperty('--my', `${e.clientY - r.top}px`);
}, { passive: true });

/* ---------- Imágenes de evento: marco más alto si la imagen es vertical ---------- */
const markPortrait = (img) => {
  if (img.naturalWidth) img.closest('.ev-media')?.classList.toggle('is-portrait', img.naturalHeight > img.naturalWidth * 1.05);
};
document.querySelectorAll('.ev-media-fg').forEach((img) => (img.complete ? markPortrait(img) : img.addEventListener('load', () => markPortrait(img))));

/* ---------- Avatares: si la foto no carga, iniciales ---------- */
document.querySelectorAll('img.avatar[data-fallback]').forEach((img) => {
  const fail = () => {
    img.hidden = true;
    img.nextElementSibling?.removeAttribute('hidden');
  };
  if (img.complete && !img.naturalWidth) fail();
  else img.addEventListener('error', fail);
});

/* ---------- Ampliar imagen (data-lightbox="url") ---------- */
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-lightbox]');
  if (!t) return;
  const box = document.createElement('div');
  box.className = 'lightbox';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.innerHTML = '<img alt=""><button type="button" class="lightbox-close" aria-label="Cerrar">✕</button>';
  box.querySelector('img').src = t.dataset.lightbox;
  box.querySelector('img').alt = t.dataset.alt || '';
  const prev = document.body.style.overflow;
  const close = () => {
    box.remove();
    document.body.style.overflow = prev;
    document.removeEventListener('keydown', onKey);
    t.focus();
  };
  const onKey = (k) => k.key === 'Escape' && close();
  box.addEventListener('click', (ev) => ev.target.tagName !== 'IMG' && close());
  document.addEventListener('keydown', onKey);
  document.body.style.overflow = 'hidden';
  document.body.appendChild(box);
  box.querySelector('button').focus();
});

/* ---------- Instagram: carga el embed solo al acercarse a la pantalla ---------- */
const igBoxes = document.querySelectorAll('[data-ig]');
if (igBoxes.length) {
  let script;
  const load = () =>
    (script ??= new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://www.instagram.com/embed.js';
      s.async = true;
      s.onload = resolve;
      s.onerror = reject;
      document.body.appendChild(s);
    }));
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        load().then(() => window.instgrm?.Embeds?.process()).catch(() => {});
      }),
    { rootMargin: '400px' },
  );
  igBoxes.forEach((b) => io.observe(b));
}

/* ----- Carrusel (lanzamientos del presskit) ----- */
document.querySelectorAll('[data-carousel]').forEach((car) => {
  const track = car.querySelector('[data-car-track]');
  const nav = car.querySelector('[data-car-nav]');
  const [prev, next] = nav.querySelectorAll('button');
  const update = () => {
    const max = track.scrollWidth - track.clientWidth;
    nav.hidden = max < 4;
    prev.disabled = track.scrollLeft < 4;
    next.disabled = track.scrollLeft > max - 4;
  };
  nav.addEventListener('click', (e) => {
    const b = e.target.closest('[data-car]');
    if (b) track.scrollBy({ left: Number(b.dataset.car) * track.clientWidth * 0.9, behavior: 'smooth' });
  });
  track.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
});

/* ----- Reproductor de Bandcamp (lanzamientos del presskit) ----- */
document.querySelectorAll('[data-carousel]').forEach((car) => {
  const box = car.querySelector('[data-bc-player]');
  if (!box) return;
  const frame = box.querySelector('[data-bc-frame]');
  const hex = (v) => {
    // color de acento actual (rojo en oscuro, celeste en claro) → "e8303a"
    const c = document.createElement('i');
    c.style.color = v;
    document.body.append(c);
    const m = getComputedStyle(c).color.match(/\d+/g) || [232, 48, 58];
    c.remove();
    return m.slice(0, 3).map((n) => Number(n).toString(16).padStart(2, '0')).join('');
  };
  const close = () => {
    box.hidden = true;
    frame.src = 'about:blank';
    car.querySelectorAll('.is-playing').forEach((el) => el.classList.remove('is-playing'));
  };
  car.addEventListener('click', (e) => {
    const b = e.target.closest('[data-bc]');
    if (b) {
      if (b.classList.contains('is-playing')) return close();
      const css = getComputedStyle(document.documentElement);
      const light = document.documentElement.dataset.theme === 'light';
      const id = b.dataset.bc;
      if (!/^(album|track)=\d+$/.test(id)) return;
      frame.src =
        `https://bandcamp.com/EmbeddedPlayer/${id}/size=large/bgcol=${light ? 'ffffff' : '0a0a0a'}` +
        `/linkcol=${hex(css.getPropertyValue('--accent').trim() || '#e8303a')}/tracklist=false/artwork=small/transparent=true/`;
      frame.title = `Reproductor de Bandcamp: ${b.dataset.bcTitle || ''}`;
      car.querySelectorAll('.is-playing').forEach((el) => el.classList.remove('is-playing'));
      b.classList.add('is-playing');
      box.hidden = false;
      box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    if (e.target.closest('[data-bc-close]')) close();
  });
});

/* ----- Aviso de estadísticas (Google Analytics) ----- */
(() => {
  const box = document.querySelector('[data-consent]');
  if (!box || !window.__atklAnalytics) return;
  let saved = null;
  try {
    saved = localStorage.getItem('atkl_consent');
  } catch {}
  if (saved) return;
  box.hidden = false;
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-consent-answer]');
    if (!b) return;
    const yes = b.dataset.consentAnswer === 'yes';
    try {
      localStorage.setItem('atkl_consent', yes ? 'yes' : 'no');
    } catch {}
    if (yes && window.gtag) window.gtag('consent', 'update', { analytics_storage: 'granted' });
    box.hidden = true;
  });
})();
