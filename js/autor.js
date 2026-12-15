'use strict';
/* ---------- Perfil público de un autor ----------
   Página abierta a cualquiera (sin iniciar sesión). Solo muestra los datos públicos del
   autor: nombre, fotografía (o iniciales) y biografía. No hay ni se muestra ningún dato de la
   cuenta que lo administra. La dirección usa el identificador del autor, que no cambia
   aunque el autor cambie de nombre.  Ejemplo: autor.html?id=<identificador> */
(function () {
  const SUPABASE_URL = 'https://qxjlsdemrmdazpurirtd.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_pib7hj2GDRmXbiQ8sPpJwg_IbdnajHn';
  const PHOTO_PREFIX = SUPABASE_URL + '/storage/v1/object/public/author-photos/';
  const root = document.documentElement;
  const saved = (() => { try { return localStorage.getItem('telar-theme'); } catch (e) { return null; } })();
  const dark = saved ? saved === 'dark' : !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  root.dataset.theme = dark ? 'dark' : 'light';

  const main = document.getElementById('autor');
  const status = document.getElementById('estado');
  function fail(message) { status.textContent = message; }

  function initials(name) {
    const words = String(name || '').trim().split(/\s+/).filter(Boolean);
    const chars = words.length >= 2 ? [Array.from(words[0])[0], Array.from(words[1])[0]] : Array.from(words[0] || '?').slice(0, 2);
    return chars.join('').toLocaleUpperCase();
  }
  function hue(id) { let h = 0; const s = String(id || ''); for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h % 360; }

  const id = new URLSearchParams(window.location.search).get('id') || '';
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) { fail('No se encontró este autor.'); return; }
  if (typeof fetch !== 'function') { fail('No se pudo cargar el autor.'); return; }

  /* Obras publicadas por este autor (solo título y fecha; nunca se pide el contenido). */
  const READER_URL = 'https://alonsoarayaj.github.io/TelarApp/leer.html?id=';
  function loadWorks(authorId, box, note) {
    fetch(SUPABASE_URL + '/rest/v1/stories?select=id,title,created_at&author_id=eq.' + encodeURIComponent(authorId) + '&order=created_at.desc&limit=50', {
      headers: { apikey: SUPABASE_KEY }
    })
      .then(r => { if (!r.ok) throw new Error('error'); return r.json(); })
      .then(rows => {
        if (!rows.length) { note.textContent = 'Todavía no ha publicado obras.'; return; }
        note.remove();
        const list = document.createElement('ul'); list.className = 'obras-lista';
        rows.forEach(row => {
          const item = document.createElement('li');
          const link = document.createElement('a');
          link.href = READER_URL + encodeURIComponent(row.id);
          const title = document.createElement('span');
          title.textContent = row.title || 'Historia sin título';
          const date = document.createElement('small');
          date.textContent = row.created_at ? new Date(row.created_at).toLocaleDateString('es-CL', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
          link.appendChild(title); link.appendChild(date); item.appendChild(link); list.appendChild(item);
        });
        box.appendChild(list);
      })
      .catch(() => { note.textContent = 'No se pudieron cargar las obras.'; });
  }

  fetch(SUPABASE_URL + '/rest/v1/authors?select=id,name,bio,photo_url&id=eq.' + encodeURIComponent(id), {
    headers: { apikey: SUPABASE_KEY, Accept: 'application/vnd.pgrst.object+json' }
  })
    .then(r => { if (!r.ok) throw new Error('not found'); return r.json(); })
    .then(a => {
      document.title = a.name + ' — Telar';
      const avatar = document.createElement('div');
      avatar.className = 'autor-avatar';
      avatar.setAttribute('aria-hidden', 'true');
      if (a.photo_url && String(a.photo_url).indexOf(PHOTO_PREFIX) === 0) {
        const img = document.createElement('img');
        img.src = a.photo_url; img.alt = ''; img.referrerPolicy = 'no-referrer';
        avatar.appendChild(img);
      } else {
        avatar.style.background = 'hsl(' + hue(a.id) + ' 42% 36%)';
        avatar.textContent = initials(a.name);
      }
      const info = document.createElement('div');
      const h1 = document.createElement('h1'); h1.textContent = a.name;
      const bio = document.createElement('p'); bio.className = 'autor-bio';
      bio.textContent = a.bio || 'Este autor aún no ha escrito una biografía.';
      info.appendChild(h1); info.appendChild(bio);
      const card = document.createElement('section'); card.className = 'autor-perfil';
      card.appendChild(avatar); card.appendChild(info);
      const obras = document.createElement('section'); obras.className = 'autor-obras';
      const h2 = document.createElement('h2'); h2.textContent = 'Obras publicadas';
      const none = document.createElement('p'); none.textContent = 'Cargando obras…';
      obras.appendChild(h2); obras.appendChild(none);
      main.textContent = '';
      main.appendChild(card); main.appendChild(obras);
      loadWorks(a.id, obras, none);
    })
    .catch(() => fail('No se encontró este autor.'));
})();
