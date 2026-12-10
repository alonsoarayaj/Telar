(() => {
  const root = document.documentElement;
  const themeButton = document.getElementById('themeToggle');

  const searchInput = document.getElementById('searchInput');
  const genreButtons = [...document.querySelectorAll('.genre')];
  const cards = [...document.querySelectorAll('.story-card')];
  const emptyState = document.getElementById('emptyState');
  let activeGenre = 'Todos';

  const savedTheme = localStorage.getItem('telar-theme');
  const preferredDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  setTheme(savedTheme || (preferredDark ? 'dark' : 'light'));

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
  const authUsername = document.getElementById('authUsername');
  const usernameField = document.getElementById('usernameField');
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
  let authMode = 'login';
  let authClient = null;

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
    usernameField.hidden = !registering;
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
    window.setTimeout(() => (authMode === 'register' ? authUsername : authEmail).focus(), 30);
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
    }
  }

  async function loadRecentStories() {
    const recentStories = document.getElementById('recientes');
    if (!recentStories) return;
    try {
      const response = await fetch(`${SUPABASE_URL}/rest/v1/stories?select=id,title,created_at&order=created_at.desc&limit=3`, {
        headers: { apikey: SUPABASE_KEY }
      });
      if (!response.ok) throw new Error(String(response.status));
      const stories = await response.json();
      recentStories.replaceChildren();
      if (!stories.length) {
        recentStories.innerHTML = '<p class="recent-status">Aún no hay historias publicadas.</p>';
        return;
      }
      stories.forEach((story, index) => {
        const article = document.createElement('article');
        article.className = 'recent-card';
        const link = document.createElement('a');
        link.className = 'recent-story-link';
        link.href = `https://alonsoarayaj.github.io/TelarApp/leer.html?id=${encodeURIComponent(story.id)}`;
        const image = document.createElement('img');
        image.src = `assets/covers/${['mountain.svg', 'blossom.svg', 'library.svg'][index % 3]}`;
        image.alt = '';
        const details = document.createElement('div');
        const title = document.createElement('h3');
        title.textContent = story.title || 'Historia sin título';
        const tag = document.createElement('span');
        tag.className = 'tag';
        tag.textContent = 'Historia interactiva';
        const date = document.createElement('p');
        date.className = 'recent-date';
        date.textContent = story.created_at ? new Intl.DateTimeFormat('es-CL', { dateStyle: 'medium' }).format(new Date(story.created_at)) : '';
        details.append(title, tag, date);
        link.append(image, details);
        article.append(link);
        recentStories.append(article);
      });
    } catch (error) {
      console.error('Cargar historias recientes:', error);
      recentStories.innerHTML = '<p class="recent-status">No se pudieron cargar las historias recientes.</p>';
    }
  }

  if (window.supabase && window.supabase.createClient) {
    authClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
    authClient.auth.getSession().then(({ data }) => updateAccount(data.session));
    authClient.auth.onAuthStateChange((_event, session) => updateAccount(session));
  }
  loadRecentStories();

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
    const username = authUsername.value.trim();
    if (authMode === 'register' && username && (username.length < 3 || username.length > 24)) {
      authNotice('El nombre de usuario debe tener entre 3 y 24 caracteres.'); return;
    }
    setAuthBusy(true);
    try {
      if (authMode === 'register') {
        const { data, error } = await authClient.auth.signUp({
          email, password,
          options: {
            emailRedirectTo: window.location.origin + window.location.pathname,
            data: username ? { username } : {}
          }
        });
        if (error) throw error;
        if (data.session) {
          authNotice('Tu cuenta está lista. Ya puedes usar Telar.', 'success');
          window.setTimeout(closeAuth, 900);
        } else {
          authNotice('Te enviamos un correo para confirmar tu cuenta. Después de confirmarlo, vuelve a Telar e inicia sesión.', 'success');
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

})();
