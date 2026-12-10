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
})();