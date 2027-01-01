// Nav menu controller: toggles dropdown menu, scrolls/routes cleanly, closes on Escape/outside/scroll.
{
  const nav = document.getElementById('nav');
  const toggle = document.getElementById('toggle');
  const menu = document.getElementById('menu');
  let openedAt = 0;

  const setOpen = open => {
    if (open === !menu.hidden) return;
    openedAt = scrollY;
    nav.classList.toggle('open', open);
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };

  document.getElementById('logo').addEventListener('click', () => {
    setOpen(false);
    document.dispatchEvent(new CustomEvent('go', { detail: 'find' }));
  });
  toggle.addEventListener('click', () => setOpen(menu.hidden));

  addEventListener('scroll', () => {
    if (menu.hidden || Math.abs(scrollY - openedAt) < 24) return;
    setOpen(false);
  }, { passive: true });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !menu.hidden) {
      setOpen(false);
      toggle.focus();
    }
  });
  document.addEventListener('click', e => {
    if (!nav.contains(e.target)) setOpen(false);
  });
  menu.addEventListener('click', e => {
    const row = e.target.closest('button');
    if (!row) return;
    setOpen(false);
    document.dispatchEvent(new CustomEvent('go', { detail: row.dataset.go }));
  });
  document.addEventListener('close-menu', () => setOpen(false));
}
