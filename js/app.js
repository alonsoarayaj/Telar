(() => {
  const root = document.documentElement;
  const themeButton = document.getElementById('themeToggle');
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');

  /* ---------- Tema claro / oscuro ---------- */
  function setTheme(theme) {
    const dark = theme === 'dark';
    root.dataset.theme = theme;
    themeButton.dataset.mode = dark ? 'dark' : 'light';
    themeButton.setAttribute('aria-pressed', String(dark));
    themeButton.setAttribute('aria-label', dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
    themeColorMeta.setAttribute('content', dark ? '#241811' : '#f5efe5');
    localStorage.setItem('telar-theme', theme);
  }

  const savedTheme = localStorage.getItem('telar-theme');
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  setTheme(savedTheme || (prefersDark ? 'dark' : 'light'));

  themeButton.addEventListener('click', () => {
    setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
  });

  /* ---------- Menú móvil ---------- */
  const toggle = document.getElementById('mobileMenuToggle');
  const menu = document.getElementById('mobileMenu');
  if (toggle && menu) {
    const glyph = toggle.querySelector('.menu-glyph');

    function setMenu(open) {
      menu.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      if (glyph) glyph.textContent = open ? '×' : '☰';
    }

    toggle.addEventListener('click', event => {
      event.stopPropagation();
      setMenu(menu.hidden);
    });
    menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
    document.addEventListener('click', event => {
      if (!menu.contains(event.target) && !toggle.contains(event.target)) setMenu(false);
    });
  }
})();
