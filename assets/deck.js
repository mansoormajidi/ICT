(() => {
  const stage = document.getElementById('stage');
  const slides = [...stage.querySelectorAll('.slide')];
  const total = slides.length;
  const progress = document.getElementById('progress');
  const counter = document.getElementById('counter');
  const notesPanel = document.getElementById('notes-panel');
  const fa = n => n.toLocaleString('fa-IR');
  let i = 0;

  // auto meta row + slide numbers
  slides.forEach((s, n) => {
    if (s.dataset.nometa !== undefined) return;
    const meta = document.createElement('div');
    meta.className = 'meta';
    meta.innerHTML = `<span>AI-ASSISTED WEB DESIGN · ${String(n + 1).padStart(2, '0')}/${total}</span><span class="part">${s.dataset.part || ''}</span>`;
    s.prepend(meta);
  });

  function fit() {
    if (document.body.classList.contains('overview')) return;
    const k = Math.min(innerWidth / 1600, innerHeight / 900);
    stage.style.transform = `scale(${k})`;
  }

  const closeModals = () => document.querySelectorAll('.modal.open').forEach(m => m.classList.remove('open'));

  function go(n, push = true) {
    i = Math.max(0, Math.min(total - 1, n));
    closeModals();
    slides.forEach((s, k) => s.classList.toggle('active', k === i));
    progress.style.width = `${((i + 1) / total) * 100}%`;
    counter.textContent = `${fa(i + 1)} / ${fa(total)}`;
    const notes = slides[i].querySelector('.notes');
    notesPanel.innerHTML = `<h4>Speaker notes · ${i + 1}</h4>` + (notes ? notes.innerHTML : '<p>—</p>');
    if (push) history.replaceState(null, '', `#${i + 1}`);
  }

  const next = () => go(i + 1);
  const prev = () => go(i - 1);
  const toggleNotes = () => notesPanel.classList.toggle('open');
  const toggleTheme = () => {
    const d = document.documentElement;
    const dark = d.dataset.theme !== 'dark';
    d.dataset.theme = dark ? 'dark' : 'light';
    try { localStorage.setItem('deck-theme', d.dataset.theme); } catch (e) {}
  };
  const toggleOverview = () => {
    document.body.classList.toggle('overview');
    if (!document.body.classList.contains('overview')) fit();
    else slides[i].scrollIntoView({ block: 'center' });
  };
  const fullscreen = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();

  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (document.querySelector('.modal.open') && !['n','N','d','D','f','F'].includes(e.key)) { e.preventDefault(); closeModals(); return; }
    if (e.target.closest && e.target.closest('summary') && (e.key === 'Enter' || e.key === ' ')) return;
    const k = e.key;
    // RTL deck: left arrow advances, right arrow goes back
    if (['ArrowLeft', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(k)) { e.preventDefault(); next(); }
    else if (['ArrowRight', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); prev(); }
    else if (k === 'Home') go(0);
    else if (k === 'End') go(total - 1);
    else if (k === 'n' || k === 'N') toggleNotes();
    else if (k === 'd' || k === 'D') toggleTheme();
    else if (k === 'o' || k === 'O' || k === 'Escape') { if (k !== 'Escape' || document.body.classList.contains('overview')) toggleOverview(); }
    else if (k === 'f' || k === 'F') fullscreen();
  });

  slides.forEach((s, k) => s.addEventListener('click', () => {
    if (document.body.classList.contains('overview')) { toggleOverview(); go(k); }
  }));

  document.getElementById('b-prev').onclick = prev;
  document.getElementById('b-next').onclick = next;
  document.getElementById('b-notes').onclick = toggleNotes;
  document.getElementById('b-theme').onclick = toggleTheme;
  document.getElementById('b-grid').onclick = toggleOverview;
  document.getElementById('b-fs').onclick = fullscreen;

  // touch swipe
  let x0 = null;
  addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) (dx > 0 ? next : prev)();
    x0 = null;
  });

  try { const t = localStorage.getItem('deck-theme'); if (t) document.documentElement.dataset.theme = t; } catch (e) {}
  // tooltips for abbreviations (positioned outside the scaled stage so they never clip)
  const tip = document.createElement('div');
  tip.id = 'tip';
  document.body.appendChild(tip);
  document.addEventListener('mouseover', e => {
    const el = e.target.closest('abbr.tip');
    if (!el) return;
    tip.innerHTML = `<b></b><span></span>`;
    tip.firstChild.textContent = el.textContent;
    tip.lastChild.textContent = el.dataset.tip;
    const r = el.getBoundingClientRect();
    tip.classList.add('on');
    const w = tip.offsetWidth, h = tip.offsetHeight;
    let x = r.left + r.width / 2 - w / 2;
    x = Math.max(8, Math.min(innerWidth - w - 8, x));
    let y = r.top - h - 10;
    if (y < 8) y = r.bottom + 10;
    tip.style.left = `${x}px`;
    tip.style.top = `${y}px`;
  });
  document.addEventListener('mouseout', e => { if (e.target.closest('abbr.tip')) tip.classList.remove('on'); });
  addEventListener('keydown', () => tip.classList.remove('on'));

  document.addEventListener('click', e => {
    const btn = e.target.closest('.more');
    if (btn) { document.getElementById(btn.dataset.modal).classList.add('open'); btn.blur(); return; }
    if (e.target.closest('.modal-close') || e.target.classList.contains('modal')) closeModals();
  });

  // quiz cards: the whole card toggles its answer
  document.addEventListener('click', e => { const q = e.target.closest('.qcard'); if (q) { q.classList.toggle('open'); q.blur(); } });
  document.addEventListener('keydown', e => { const q = e.target.closest && e.target.closest('.qcard'); if (q && (e.key === 'Enter' || e.key === ' ')) e.stopImmediatePropagation(); }, true);

  // after clicking an accordion row, return focus so Space/Enter keep advancing slides
  document.addEventListener('click', e => { const s = e.target.closest('summary'); if (s) setTimeout(() => s.blur()); });
  addEventListener('hashchange', () => go((parseInt(location.hash.slice(1), 10) || 1) - 1, false));
  addEventListener('resize', fit);
  fit();
  go((parseInt(location.hash.slice(1), 10) || 1) - 1, false);
})();
