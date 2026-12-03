export function initNavigation(): () => void {
  const controller = new AbortController();
  const { signal } = controller;
  const header = document.querySelector<HTMLElement>('[data-site-header]');
  const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const navigation = document.querySelector<HTMLElement>('[data-navigation]');

  document.documentElement.classList.add('js');

  const closeMenu = (returnFocus = false) => {
    if (!toggle || !navigation) return;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation');
    navigation.dataset.open = 'false';
    if (returnFocus) toggle.focus();
  };

  const updateHeader = () => {
    header?.classList.toggle('is-scrolled', window.scrollY > 24);
  };

  updateHeader();
  closeMenu();

  toggle?.addEventListener(
    'click',
    () => {
      const open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      toggle.setAttribute('aria-label', open ? 'Open navigation' : 'Close navigation');
      if (navigation) navigation.dataset.open = String(!open);
    },
    { signal },
  );

  navigation?.addEventListener(
    'click',
    (event) => {
      if ((event.target as HTMLElement).closest('a')) closeMenu();
    },
    { signal },
  );

  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape' && toggle?.getAttribute('aria-expanded') === 'true') {
        closeMenu(true);
      }
    },
    { signal },
  );

  window.addEventListener('scroll', updateHeader, { passive: true, signal });
  window.addEventListener(
    'resize',
    () => {
      if (window.innerWidth > 760) closeMenu();
    },
    { passive: true, signal },
  );

  return () => {
    controller.abort();
    document.documentElement.classList.remove('js');
  };
}
