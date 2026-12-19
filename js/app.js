(() => {
  const root = document.documentElement;
  const themeButton = document.getElementById('themeToggle');

  const searchInput = document.getElementById('searchInput');
  const genreButtons = [...document.querySelectorAll('.genre')];
  const cards = [...document.querySelectorAll('.story-card')];
  const emptyState = document.getElementById('emptyState');
  let activeGenre = 'Todos';

  const incomingTheme = new URLSearchParams(window.location.search).get('theme');
  const savedTheme = localStorage.getItem('telar-theme');
  const preferredDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const initialTheme = incomingTheme === 'dark' || incomingTheme === 'light'
    ? incomingTheme
    : (savedTheme || (preferredDark ? 'dark' : 'light'));
  setTheme(initialTheme);

  // La página principal y TelarApp viven en orígenes distintos.
  // Pasamos el tema por URL al entrar a la aplicación.
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (!link) return;
    const target = new URL(link.href, window.location.href);
    if (target.origin === window.location.origin && target.pathname.startsWith('/TelarApp/')) {
      target.searchParams.set('theme', root.dataset.theme || 'light');
      link.href = target.toString();
    }
  }, true);

  function setTheme(theme) {
    root.dataset.theme = theme;
    const dark = theme === 'dark';
    themeButton.setAttribute('aria-label', dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
    themeButton.setAttribute('aria-pressed', String(dark));
    themeButton.dataset.mode = dark ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]').setAttribute('content', dark ? '#241811' : '#f5efe5');
    localStorage.setItem('telar-theme', theme);
  }

  themeButton.addEventListener('click', () => {
    setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
  });

  function filterStories() {
    const term = searchInput ? searchInput.value.trim().toLocaleLowerCase('es') : '';
    let visible = 0;
    cards.forEach(card => {
      const matchesGenre = activeGenre === 'Todos' || card.dataset.genre === activeGenre;
      const matchesText = !term || card.dataset.search.toLocaleLowerCase('es').includes(term);
      card.hidden = !(matchesGenre && matchesText);
      if (!card.hidden) visible++;
    });
    emptyState.hidden = visible !== 0;
  }

  if (searchInput) searchInput.addEventListener('input', filterStories);
  genreButtons.forEach(button => {
    button.addEventListener('click', () => {
      activeGenre = button.dataset.genre;
      genreButtons.forEach(item => {
        const selected = item === button;
        item.classList.toggle('active', selected);
        item.setAttribute('aria-pressed', String(selected));
      });
      filterStories();
    });
  });

  const mobileMenuToggle = document.getElementById('mobileMenuToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  if (mobileMenuToggle && mobileMenu) {
    const menuGlyph = mobileMenuToggle.querySelector('.menu-glyph');
    const closeMobileMenu = () => {
      mobileMenu.hidden = true;
      mobileMenuToggle.setAttribute('aria-expanded', 'false');
      mobileMenuToggle.setAttribute('aria-label', 'Abrir menú');
      if (menuGlyph) menuGlyph.textContent = '☰';
    };
    mobileMenuToggle.addEventListener('click', (event) => {
      event.stopPropagation();
      const isOpen = mobileMenuToggle.getAttribute('aria-expanded') === 'true';
      mobileMenuToggle.setAttribute('aria-expanded', String(!isOpen));
      mobileMenuToggle.setAttribute('aria-label', isOpen ? 'Abrir menú' : 'Cerrar menú');
      if (menuGlyph) menuGlyph.textContent = isOpen ? '☰' : '×';
      mobileMenu.hidden = isOpen;
    });
    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        closeMobileMenu();
      });
    });
    document.addEventListener('click', event => {
      if (!mobileMenu.contains(event.target) && !mobileMenuToggle.contains(event.target)) {
        closeMobileMenu();
      }
    });
  }

  genreButtons.forEach(button => button.setAttribute('aria-pressed', String(button.classList.contains('active'))));


  /* ---------- Cuentas Telar · Supabase Auth ---------- */
  const SUPABASE_URL = 'https://qxjlsdemrmdazpurirtd.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_pib7hj2GDRmXbiQ8sPpJwg_IbdnajHn';
  const authModal = document.getElementById('authModal');
  const authForm = document.getElementById('authForm');
  const authTitle = document.getElementById('authTitle');
  const authDescription = document.getElementById('authDescription');
  const registerFields = document.getElementById('registerFields');
  const authFullName = document.getElementById('authFullName');
  const authBirth = document.getElementById('authBirth');
  const confirmField = document.getElementById('confirmField');
  const authPassword2 = document.getElementById('authPassword2');
  const completeRegLink = document.getElementById('completeRegLink');
  const authEmail = document.getElementById('authEmail');
  const authPassword = document.getElementById('authPassword');
  const authSubmit = document.getElementById('authSubmit');
  const authSwitch = document.getElementById('authSwitch');
  const authMessage = document.getElementById('authMessage');
  const googleButton = document.getElementById('googleAuth');
  const accountMenu = document.getElementById('accountMenu');
  const accountTrigger = document.getElementById('accountTrigger');
  const accountPopover = document.getElementById('accountPopover');
  const accountEmail = document.getElementById('accountEmail');
  const signOutButton = document.getElementById('signOutButton');
  const TELARAPP = 'https://alonsoarayaj.github.io/TelarApp/';
  const MIN_AGE = 14;
  const REG_FLAG = 'telar:regPrompted';
  let authMode = 'login';
  let authClient = null;
  let registrationChecked = false;

  function ageFromDate(value) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || '');
    if (!m) return null;
    const now = new Date();
    let age = now.getFullYear() - Number(m[1]);
    const month = now.getMonth() + 1;
    if (month < Number(m[2]) || (month === Number(m[2]) && now.getDate() < Number(m[3]))) age -= 1;
    return Number(m[1]) < 1900 || age < 0 ? null : age;
  }
  function flagGet() { try { return sessionStorage.getItem(REG_FLAG); } catch (e) { return null; } }
  function flagSet() { try { sessionStorage.setItem(REG_FLAG, '1'); } catch (e) { /* sin almacenamiento */ } }
  function flagClear() { try { sessionStorage.removeItem(REG_FLAG); } catch (e) { /* sin almacenamiento */ } }
  /* Si la cuenta no completó el registro, se muestra «Completar registro» en el menú y se
     lleva a esa pantalla una vez por sesión del navegador (así nunca queda atrapada). */
  async function checkRegistration() {
    if (!authClient || registrationChecked) return;
    registrationChecked = true;
    try {
      const { data, error } = await authClient.from('account_private').select('id').maybeSingle();
      if (error) { registrationChecked = false; return; }
      const incomplete = !data;
      completeRegLink.hidden = !incomplete;
      if (incomplete && !flagGet()) { flagSet(); window.location.href = TELARAPP + 'completar-registro.html'; }
    } catch (e) { registrationChecked = false; }
  }

  function authNotice(message, kind) {
    authMessage.textContent = message || '';
    authMessage.dataset.kind = kind || 'error';
  }
  function setAuthBusy(busy) {
    authSubmit.disabled = busy;
    googleButton.disabled = busy;
    authSubmit.textContent = busy ? 'Un momento…' : (authMode === 'register' ? 'Crear cuenta' : 'Iniciar sesión');
  }
  function setAuthMode(mode) {
    authMode = mode === 'register' ? 'register' : 'login';
    const registering = authMode === 'register';
    authTitle.textContent = registering ? 'Crea tu cuenta' : 'Bienvenido de nuevo';
    authDescription.textContent = registering
      ? 'Regístrate para publicar tus relatos y darles un lugar en Telar.'
      : 'Inicia sesión para publicar tus relatos.';
    registerFields.hidden = !registering;
    confirmField.hidden = !registering;
    authPassword.autocomplete = registering ? 'new-password' : 'current-password';
    authSubmit.textContent = registering ? 'Crear cuenta' : 'Iniciar sesión';
    authSwitch.innerHTML = registering
      ? '¿Ya tienes cuenta? <button type="button" data-auth-mode="login">Iniciar sesión</button>'
      : '¿Aún no tienes cuenta? <button type="button" data-auth-mode="register">Registrarse</button>';
    authNotice('');
  }
  function openAuth(mode) {
    setAuthMode(mode || 'login');
    authModal.hidden = false;
    document.body.style.overflow = 'hidden';
    if (mobileMenu && !mobileMenu.hidden) {
      mobileMenu.hidden = true;
      mobileMenuToggle.setAttribute('aria-expanded', 'false');
    }
    window.setTimeout(() => (authMode === 'register' ? authFullName : authEmail).focus(), 30);
  }
  function closeAuth() {
    authModal.hidden = true;
    document.body.style.overflow = '';
  }
  function updateAccount(session) {
    const user = session && session.user;
    document.querySelectorAll('.auth-open').forEach(el => { el.hidden = !!user; });
    accountMenu.hidden = !user;
    if (user) {
      const label = (user.user_metadata && (user.user_metadata.username || user.user_metadata.full_name || user.user_metadata.name)) || user.email || 'Mi cuenta';
      accountTrigger.textContent = label;
      accountEmail.textContent = user.email || '';
      window.setTimeout(checkRegistration, 0);
    } else {
      registrationChecked = false;
      completeRegLink.hidden = true;
      flagClear();
    }
  }

  if (window.supabase && window.supabase.createClient) {
    authClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
    authClient.auth.getSession().then(({ data }) => updateAccount(data.session));
    authClient.auth.onAuthStateChange((_event, session) => updateAccount(session));
  }

  document.querySelectorAll('.auth-open').forEach(button => {
    button.addEventListener('click', () => openAuth(button.dataset.authMode));
  });
  authModal.querySelectorAll('[data-auth-close]').forEach(el => el.addEventListener('click', closeAuth));
  authSwitch.addEventListener('click', event => {
    const button = event.target.closest('[data-auth-mode]');
    if (button) setAuthMode(button.dataset.authMode);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !authModal.hidden) closeAuth();
  });
  accountTrigger.addEventListener('click', () => {
    accountPopover.hidden = !accountPopover.hidden;
    accountTrigger.setAttribute('aria-expanded', String(!accountPopover.hidden));
  });
  document.addEventListener('click', event => {
    if (accountMenu && !accountMenu.contains(event.target)) {
      accountPopover.hidden = true;
      accountTrigger.setAttribute('aria-expanded', 'false');
    }
  });
  signOutButton.addEventListener('click', async () => {
    if (!authClient) return;
    const { error } = await authClient.auth.signOut();
    if (error) console.error('Cerrar sesión:', error);
    accountPopover.hidden = true;
  });
  googleButton.addEventListener('click', async () => {
    if (!authClient) { authNotice('No se pudo cargar el servicio de cuentas. Recarga la página.'); return; }
    setAuthBusy(true);
    const { error } = await authClient.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin + window.location.pathname }
    });
    if (error) { authNotice(error.message); setAuthBusy(false); }
  });
  authForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (!authClient) { authNotice('No se pudo cargar el servicio de cuentas. Recarga la página.'); return; }
    const email = authEmail.value.trim();
    const password = authPassword.value;
    if (!email || !password) { authNotice('Completa tu correo y contraseña.'); return; }
    if (password.length < 6) { authNotice('La contraseña debe tener al menos 6 caracteres.'); return; }
    const fullName = authFullName.value.replace(/\s+/g, ' ').trim();
    const birthDate = authBirth.value;
    if (authMode === 'register') {
      if (fullName.length < 2 || fullName.length > 120) { authNotice('Escribe tu nombre completo (entre 2 y 120 caracteres).'); return; }
      const age = ageFromDate(birthDate);
      if (age === null) { authNotice('Indica una fecha de nacimiento válida.'); return; }
      if (age < MIN_AGE) { authNotice('Debes tener al menos ' + MIN_AGE + ' años para registrarte.'); return; }
      if (password !== authPassword2.value) { authNotice('Las contraseñas no coinciden.'); return; }
    }
    setAuthBusy(true);
    try {
      if (authMode === 'register') {
        const { data, error } = await authClient.auth.signUp({
          email, password,
          options: {
            emailRedirectTo: TELARAPP + 'completar-registro.html',
            data: { full_name: fullName, birth_date: birthDate }
          }
        });
        if (error) throw error;
        if (data.session) {
          authNotice('Tu cuenta está lista. Falta un último paso para completar tu registro.', 'success');
          window.setTimeout(() => { window.location.href = TELARAPP + 'completar-registro.html'; }, 900);
        } else {
          authNotice('Te enviamos un correo para confirmar tu cuenta. Al confirmarlo continuarás con tu registro.', 'success');
        }
      } else {
        const { error } = await authClient.auth.signInWithPassword({ email, password });
        if (error) throw error;
        authNotice('Sesión iniciada correctamente.', 'success');
        window.setTimeout(closeAuth, 500);
      }
    } catch (error) {
      console.error('Autenticación Telar:', error);
      authNotice(error && error.message ? error.message : 'No se pudo completar la operación.');
    } finally {
      setAuthBusy(false);
    }
  });


  /* ---------- Trabajos recientes: historias publicadas (Supabase) ---------- */
  const APP_URL = 'https://alonsoarayaj.github.io/TelarApp/';
  const READER_URL = 'https://telar-lector.github.io/telar-lector/';
  const COVER_BASE = SUPABASE_URL + '/storage/v1/object/public/story-covers/';
  const recentGrid = document.getElementById('recientes');
  const RECENT_MAX = 3;
  const demoRecent = recentGrid ? [...recentGrid.children] : [];
  const AVATARS = ['', 'alt', 'alt2', 'alt3', 'alt4', 'alt5'];
  const COVERS = [['#e9b27c', '#9e431f'], ['#9bb4b8', '#294c50'], ['#c9b27a', '#334638'], ['#b79aa6', '#653b3b'], ['#d8c19a', '#7d8556'], ['#9eb0c2', '#3b4a63']];
  const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hashOf = text => [...String(text)].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);

  function coverFor(story) {
    const [from, to] = COVERS[hashOf(story.id) % COVERS.length];
    const letter = escapeHtml((String(story.title || 'T').trim().charAt(0) || 'T').toUpperCase());
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 104 116"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="' + from + '"/><stop offset="1" stop-color="' + to + '"/></linearGradient></defs><rect width="104" height="116" fill="url(#g)"/><text x="52" y="72" text-anchor="middle" font-family="Georgia,serif" font-size="56" font-weight="700" fill="#fff" fill-opacity=".85">' + letter + '</text></svg>';
    return 'data:image/svg+xml,' + encodeURIComponent(svg);
  }

  function recentCard(story) {
    const authorRow = Array.isArray(story.authors) ? story.authors[0] : story.authors;
    const author = (authorRow && authorRow.name) || 'Anónimo';
    const initials = escapeHtml(author.replace(/[^\p{L}\p{N}]/gu, '').slice(0, 2).toUpperCase() || '?');
    const date = story.created_at
      ? new Date(story.created_at).toLocaleDateString('es-CL', { day: 'numeric', month: 'short', year: 'numeric' })
      : '';
    return '<a class="recent-card" href="' + READER_URL + '?id=' + encodeURIComponent(story.id) + '">' +
      '<img src="' + escapeHtml(story.cover_path || story.auto_cover_path ? COVER_BASE + encodeURI(story.cover_path || story.auto_cover_path) : coverFor(story)) + '" alt="">' +
      '<div><h3>' + escapeHtml(story.title || 'Historia sin título') + '</h3>' +
      '<span class="tag">Nueva</span>' +
      '<p class="author"><span class="author-avatar ' + AVATARS[hashOf(author) % AVATARS.length] + '">' + initials + '</span> ' + escapeHtml(author) + '</p>' +
      '<div class="rating"><span>☆</span> Sin valoraciones <small>· ' + escapeHtml(date) + '</small></div></div></a>';
  }

  async function fetchRecent() {
    const base = SUPABASE_URL + '/rest/v1/stories';
    /* Primero intenta incluir el nombre del autor; si falla la relación profiles,
       vuelve a consultar solo las columnas básicas para poder mostrar las historias. */
    const columnOptions = [
      'id,title,created_at,author_id,cover_path,auto_cover_path,authors(name)',
      'id,title,created_at,author_id,authors(name)',
      'id,title,created_at'
    ];

    for (let index = 0; index < columnOptions.length; index++) {
      const params = new URLSearchParams({
        select: columnOptions[index],
        order: 'created_at.desc',
        limit: String(RECENT_MAX)
      });

      try {
        const response = await fetch(base + '?' + params.toString(), {
          method: 'GET',
          headers: {
            apikey: SUPABASE_KEY,
            Accept: 'application/json'
          },
          cache: 'no-store'
        });

        if (response.ok) {
          const stories = await response.json();
          console.info('[Telar] Load Recent: consulta correcta; historias recibidas:', stories.length);
          return stories;
        }

        const detail = await response.text();
        console.error(
          '[Telar] Load Recent: falló la consulta', index + 1,
          '| HTTP:', response.status,
          '| respuesta:', detail
        );
      } catch (error) {
        console.error('[Telar] Load Recent: error de red en la consulta', index + 1, error);
      }
    }

    console.error('[Telar] Load Recent: no fue posible recuperar historias de Supabase. Se mantienen las tarjetas existentes.');
    return null;
  }

  async function loadRecent() {
    if (!recentGrid) {
      console.warn('[Telar] Load Recent: no se encontró el contenedor #recientes.');
      return;
    }

    const stories = await fetchRecent();
    if (!stories) return;
    if (!stories.length) {
      console.info('[Telar] Load Recent: Supabase respondió correctamente, pero no hay historias para mostrar.');
      return;
    }

    recentGrid.innerHTML = stories.map(recentCard).join('');
    demoRecent.slice(0, Math.max(0, RECENT_MAX - stories.length)).forEach(card => recentGrid.appendChild(card));
  }

  console.info('[Telar] app.js actualizado: Load Recent inicializado.');
  loadRecent();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) loadRecent(); });

})();
