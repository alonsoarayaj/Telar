'use strict';
/* ---------- Catálogo: filas por categoría y búsqueda ----------
   Solo lee datos públicos de Supabase (sin sesión). La búsqueda se hace en el navegador
   sobre las historias cargadas y solo al pulsar Enter. */
(function () {
  const SUPABASE_URL = 'https://qxjlsdemrmdazpurirtd.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_pib7hj2GDRmXbiQ8sPpJwg_IbdnajHn';
  const COVER_BASE = SUPABASE_URL + '/storage/v1/object/public/story-covers/';
  const READER_URL = 'https://telar-lector.github.io/telar-lector/?id=';
  const AUTHOR_URL = 'autor.html?id=';
  const MAX_STORIES = 500;   /* tope de historias cargadas; si se supera, habrá que buscar en el servidor */
  const MIN_ROW = 1;         /* historias mínimas para que una categoría se vea en la vista normal (antes 3) */
  const NEW_DAYS = 7;
  const EMPTY_SYN = 'Este relato todavía no tiene una sinopsis. ¡Pronto podrás conocer de qué trata!';
  const $ = id => document.getElementById(id);

  /* ---- tema (el mismo de la página principal) ---- */
  const root = document.documentElement, themeButton = $('themeToggle');
  function setTheme(theme) {
    root.dataset.theme = theme;
    const dark = theme === 'dark';
    themeButton.setAttribute('aria-label', dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
    themeButton.setAttribute('aria-pressed', String(dark));
    themeButton.dataset.mode = dark ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]').setAttribute('content', dark ? '#241811' : '#f5efe5');
    try { localStorage.setItem('telar-theme', theme); } catch (e) { /* sin almacenamiento */ }
  }
  let savedTheme = null;
  try { savedTheme = localStorage.getItem('telar-theme'); } catch (e) { /* sin almacenamiento */ }
  setTheme(savedTheme || (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  themeButton.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));

  /* ---- utilidades ---- */
  function el(tag, props, kids) {
    const n = document.createElement(tag);
    Object.keys(props || {}).forEach(k => {
      if (k === 'text') n.textContent = props[k];
      else if (k === 'class') n.className = props[k];
      else n.setAttribute(k, props[k]);
    });
    (kids || []).forEach(c => { if (c) n.appendChild(c); });
    return n;
  }
  const fold = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLocaleLowerCase('es');
  const fmtDate = iso => iso ? new Date(iso).toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  function api(path) {
    return fetch(SUPABASE_URL + '/rest/v1/' + path, { headers: { apikey: SUPABASE_KEY, Accept: 'application/json' }, cache: 'no-store' })
      .then(r => r.ok ? r.json() : r.text().then(t => { throw new Error('HTTP ' + r.status + ' ' + t); }));
  }

  /* ---- datos ---- */
  let cats = [], stories = [];
  function prepare(raw, catList) {
    const byId = new Map(catList.map(c => [c.id, c]));
    return raw.map(s => {
      const a = Array.isArray(s.authors) ? s.authors[0] : s.authors;
      const path = s.cover_path || s.auto_cover_path;
      const o = {
        id: s.id, title: s.title || 'Historia sin título', synopsis: (s.synopsis || '').trim(),
        cover: path ? COVER_BASE + path : null, first: s.first_published_at, edited: s.last_edited_at,
        authorId: (a && a.id) || s.author_id, author: (a && a.name) || 'Anónimo',
        cats: (s.story_categories || []).map(x => x.category_id).filter(id => byId.has(id)),
        tags: (s.story_hashtags || []).map(x => x.hashtags && x.hashtags.tag).filter(Boolean)
      };
      o.hay = fold([o.title, o.author, o.synopsis, o.tags.join(' '), o.cats.map(id => byId.get(id).name).join(' ')].join(' '));
      return o;
    });
  }
  function matches(story, words) { return words.every(w => story.hay.includes(w)); }
  const byRecent = (a, b) => new Date(b.first || 0) - new Date(a.first || 0);

  /* ---- fichas ---- */
  const catName = id => (cats.find(c => c.id === id) || {}).name || '';
  function isNew(s) { return s.first && Date.now() - new Date(s.first) < NEW_DAYS * 864e5; }
  function card(s) {
    const readUrl = READER_URL + encodeURIComponent(s.id);
    const cover = el('a', { class: 'cat-cover', href: readUrl, 'aria-hidden': 'true', tabindex: '-1' },
      [s.cover ? el('img', { src: s.cover, alt: '', loading: 'lazy' }) : el('span', { class: 'cat-cover-empty', text: 'Añade una portada' }),
       isNew(s) ? el('span', { class: 'cat-new', text: 'NUEVO' }) : null]);
    const syn = el('p', { class: 'cat-syn' + (s.synopsis ? '' : ' is-empty'), text: s.synopsis || EMPTY_SYN });
    const more = el('button', { class: 'cat-more', type: 'button', text: 'Ver sinopsis completa' });
    more.addEventListener('click', e => { e.stopPropagation(); openSynopsis(s, more); });
    const info = el('div', { class: 'cat-info-col' }, [
      el('div', { class: 'cat-tags' }, s.cats.slice(0, 3).map(id => el('span', { class: 'tag', text: catName(id) }))),
      el('h3', {}, [el('a', { href: readUrl, text: s.title })]),
      el('div', { class: 'cat-author' }, [s.authorId ? el('a', { href: AUTHOR_URL + encodeURIComponent(s.authorId), text: s.author }) : el('span', { text: s.author })]),
      syn, more,
      el('div', { class: 'cat-meta' }, [
        el('div', { class: 'rating' }, [el('span', { text: '☆', 'aria-hidden': 'true' }), el('span', { text: 'Sin valoraciones' })]),
        s.edited ? el('span', { text: 'Editada el ' + fmtDate(s.edited) }) : null])
    ]);
    const art = el('article', { class: 'cat-card' }, [cover, info]);
    art.addEventListener('click', e => { if (!e.target.closest('a,button')) window.location.href = readUrl; });
    return art;
  }

  function row(title, list) {
    const track = el('div', { class: 'cat-track' }, list.map(card));
    const prev = el('button', { type: 'button', 'aria-label': 'Anterior', text: '‹' });
    const next = el('button', { type: 'button', 'aria-label': 'Siguiente', text: '›' });
    const step = dir => track.scrollBy({ left: dir * track.clientWidth * 0.9, behavior: 'smooth' });
    prev.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));
    function sync() {
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    }
    track.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    setTimeout(sync, 0);
    return el('section', { class: 'cat-row' }, [
      el('div', { class: 'cat-row-head' }, [el('h2', { text: title }), el('div', { class: 'cat-arrows' }, [prev, next])]),
      track]);
  }

  /* ---- ventana de sinopsis ---- */
  let lastFocus = null;
  function openSynopsis(s, from) {
    lastFocus = from || null;
    $('synTitle').textContent = s.title;
    $('synAuthor').textContent = 'por ' + s.author;
    const body = $('synBody');
    body.textContent = s.synopsis || EMPTY_SYN;
    body.classList.toggle('is-empty', !s.synopsis);
    const tags = $('synTags');
    tags.textContent = '';
    s.tags.forEach(t => tags.appendChild(el('span', { text: '#' + t })));
    $('synRead').href = READER_URL + encodeURIComponent(s.id);
    $('synModal').hidden = false;
    document.body.style.overflow = 'hidden';
    body.focus();
  }
  function closeSynopsis() {
    if ($('synModal').hidden) return;
    $('synModal').hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $('synModal').addEventListener('click', e => { if (e.target.closest('[data-close]')) closeSynopsis(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSynopsis(); });

  /* ---- vista ---- */
  function render(query) {
    const box = $('rows'), info = $('searchInfo'), status = $('status');
    box.textContent = '';
    const words = fold(query).split(/\s+/).filter(Boolean);
    const searching = words.length > 0;
    const pool = searching ? stories.filter(s => matches(s, words)) : stories;
    let rows = 0;
    cats.forEach(c => {
      const list = pool.filter(s => s.cats.includes(c.id)).sort(byRecent);
      if (list.length >= (searching ? 1 : MIN_ROW)) { box.appendChild(row(c.name, list)); rows++; }
    });
    if (searching) {
      const loose = pool.filter(s => !s.cats.length).sort(byRecent);
      if (loose.length) { box.appendChild(row('Sin categoría', loose)); rows++; }
    }
    info.hidden = !searching;
    if (searching) {
      info.textContent = pool.length + (pool.length === 1 ? ' resultado' : ' resultados') + ' para «' + query.trim() + '».';
      const clear = el('button', { type: 'button', text: 'Ver todo el catálogo' });
      clear.addEventListener('click', () => { $('searchInput').value = ''; render(''); });
      info.appendChild(clear);
    }
    status.hidden = rows > 0;
    if (!rows) status.textContent = searching ? 'No encontramos relatos con esa búsqueda.' : 'Pronto habrá historias aquí.';
  }
  $('searchForm').addEventListener('submit', e => { e.preventDefault(); render($('searchInput').value); });

  /* ---- carga ---- */
  Promise.all([
    api('categories?select=id,name&active=eq.true&order=id'),
    api('stories?select=id,title,synopsis,cover_path,auto_cover_path,first_published_at,last_edited_at,author_id,authors(id,name),story_categories(category_id),story_hashtags(hashtags(tag))&order=first_published_at.desc&limit=' + MAX_STORIES)
  ]).then(r => {
    cats = r[0];
    stories = prepare(r[1], cats);
    render('');
  }).catch(err => {
    console.error('[Telar] Catálogo:', err);
    $('status').textContent = 'No se pudo cargar el catálogo. Inténtalo de nuevo en unos minutos.';
  });
})();
