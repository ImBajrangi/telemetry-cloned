// Overlay router for all 5 interactive Application maps, all 4 Case Study maps, and #contact.
// Each map mounts inside a Shadow Root (cached after first load) and moves .closing cleanly to its foot.
{
  const studies = document.getElementById('studies');
  const closing = document.querySelector('.closing');
  const content = document.getElementById('content');
  const others = [content].filter(Boolean);

  const maps = {
    'data-analytics': { el: document.getElementById('map-data-analytics'), next: ['sop', 'S&amp;OP'] },
    sop: { el: document.getElementById('map-sop'), next: ['crm', 'CRM'] },
    crm: { el: document.getElementById('map-crm'), next: ['customer-service', 'Customer service'] },
    'customer-service': { el: document.getElementById('map-customer-service'), next: ['business-controller', 'Business controller'] },
    'business-controller': { el: document.getElementById('map-business-controller'), next: ['data-analytics', 'Data analytics'] },
    hastko: { el: document.getElementById('map-hastko'), next: ['braindead', 'Brain Dead'] },
    braindead: { el: document.getElementById('map-braindead'), next: ['capeesh', 'Capeesh'] },
    capeesh: { el: document.getElementById('map-capeesh'), next: ['violet-street', 'Violet Street'] },
    'violet-street': { el: document.getElementById('map-violet-street'), next: ['hastko', 'Hastko'] }
  };

  const MOVED = {
    'work-hastko': 'hastko', 'work-braindead': 'braindead', 'work-capeesh': 'capeesh',
    'work-analytics': 'data-analytics', 'work-ai': 'data-analytics', 'work-sop': 'sop',
    'work-forecast': 'sop', 'work-claims': 'sop', 'work-crm': 'crm',
    'work-automation': 'customer-service', 'work-care': 'customer-service', 'work-profit': 'business-controller'
  };

  const contact = document.getElementById('contact');
  const CONTACT = '/contact/';
  const titles = {
    home: 'Telemyr · Partners, Case Studies & Closing',
    contact: 'Contact · Telemyr',
    'map-data-analytics': 'Data analytics · Telemyr',
    'map-sop': 'S&OP · Telemyr',
    'map-crm': 'CRM · Telemyr',
    'map-customer-service': 'Customer service · Telemyr',
    'map-business-controller': 'Business controller · Telemyr',
    'map-hastko': 'Hastko · Telemyr',
    'map-braindead': 'Brain Dead · Telemyr',
    'map-capeesh': 'Capeesh · Telemyr',
    'map-violet-street': 'Violet Street · Telemyr'
  };
  const CASE_SLUGS = ['hastko', 'braindead', 'capeesh', 'violet-street'];
  const addressOf = name => `/${CASE_SLUGS.includes(name) ? 'case-studies' : 'applications'}/${name}/`;
  const visit = address => { if (location.pathname + location.hash !== address) history.pushState(null, '', address); return route(); };
  const mapEntries = Object.entries(maps);
  const pages = [contact, ...mapEntries.map(([, m]) => m.el)];
  const opened = () => pages.find(el => !el.hidden);
  const mapOpen = () => Object.keys(maps).find(name => !maps[name].el.hidden);
  const mapAsked = () => {
    const p = location.pathname;
    if (p === '/applications/' || p === '/applications') return 'data-analytics';
    if (p === '/case-studies/' || p === '/case-studies') return 'hastko';
    return Object.keys(maps).find(name => p === addressOf(name) || p === addressOf(name).slice(0, -1));
  };
  let kept = 0;

  const add = (into, tag, props) => new Promise((done, fail) => {
    into.append(Object.assign(document.createElement(tag), props, { onload: done, onerror: fail }));
  });
  let shared;
  const stageFor = async (name, el) => {
    const host = document.createElement('div');
    const root = host.attachShadow({ mode: 'open' });
    el.prepend(host);
    await Promise.all([
      shared ||= Promise.all(['overview', 'alive', 'groups', 'charts', 'gather'].map(part =>
        add(document.head, 'script', { src: `/assets/home/maps/${part}.js` })
      )),
      add(root, 'link', { rel: 'stylesheet', href: `/assets/home/maps/${name}.css` }),
      add(document.head, 'script', { src: `/assets/home/maps/${name}.js` })
    ]);
    return root;
  };

  const drawMap = name => {
    if (!maps[name].drawn) {
      maps[name].drawn = (async () => {
        const { el, next: [to, title] } = maps[name];
        const root = await stageFor(name, el);
        window.USE_MAPS[name](
          root,
          el,
          `<a class="next" href="${addressOf(to)}" data-to="${to}"><span><small>Up next</small>${title}</span><i><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8h11M9 3.5 13.5 8 9 12.5"/></svg></i></a>`
        );
        root.addEventListener('click', follow);
      })().catch(err => {
        maps[name].drawn = null;
        throw err;
      });
    }
    return maps[name].drawn;
  };

  const closingHome = document.createComment('closing section anchor');
  closing.before(closingHome);
  const moveClosing = el => {
    if (el) el.append(closing);
    else closingHome.after(closing);
    dispatchEvent(new Event('resize'));
  };

  for (const el of pages) {
    el.addEventListener('scroll', () => dispatchEvent(new Event('scroll')), { passive: true });
  }

  const route = async triggerEl => {
    const hash = location.hash.slice(1);
    if (MOVED[hash]) history.replaceState(null, '', addressOf(MOVED[hash]));
    const isContact = location.pathname === CONTACT || location.pathname === '/contact';
    const map = mapAsked();
    const page = map ? maps[map].el : isContact ? contact : undefined;
    const before = opened();
    document.title = titles[page?.id || 'home'];

    if (page !== before) {
      if (!before) kept = scrollY;
      contact.hidden = page !== contact;
      mapEntries.forEach(([, { el }]) => { el.hidden = el !== page; });
      const rootEl = document.documentElement;
      rootEl.classList.toggle('at-contact', page === contact);
      rootEl.classList.toggle('at-map', !!map);
      others.forEach(el => { el.inert = !!page; });
      daylight.work = !!page;
      daylight.update();
      moveClosing(page);
      if (!page) scrollTo({ top: kept, behavior: 'instant' });
      if (page === contact) {
        contact.scrollTop = 0;
        contact.focus({ preventScroll: true });
        contact.dispatchEvent(new Event('opened'));
      }
    }

    if (map && page !== before) {
      page.scrollTop = 0;
      page.focus({ preventScroll: true });
      const iconBox = triggerEl?.querySelector?.('i');
      const savedIcon = iconBox ? iconBox.innerHTML : '';
      if (triggerEl && !maps[map].drawn) {
        triggerEl.setAttribute('aria-busy', 'true');
        if (iconBox) iconBox.innerHTML = '<span class="tm-spin" aria-hidden="true"></span>';
      }
      try {
        await drawMap(map);
      } finally {
        if (triggerEl) {
          triggerEl.removeAttribute('aria-busy');
          if (iconBox && savedIcon) iconBox.innerHTML = savedIcon;
        }
      }
      page.dispatchEvent(new Event('opened'));
    }
  };

  const scrollTopOf = id => () => {
    const el = document.getElementById(id);
    return el ? el.getBoundingClientRect().top + scrollY : 0;
  };
  const stops = {
    scene: () => 0,
    find: () => 0,
    studies: scrollTopOf('studies'),
    join: scrollTopOf('join'),
    hastko: scrollTopOf('case-hastko'),
    braindead: scrollTopOf('case-braindead'),
    capeesh: scrollTopOf('case-capeesh'),
    'violet-street': scrollTopOf('case-violet-street')
  };

  document.addEventListener('go', async e => {
    const detail = e.detail;
    const name = MOVED[detail] || detail;
    if (name === 'contact' || maps[name]) {
      const address = name === 'contact' ? CONTACT : addressOf(name);
      if (location.pathname + location.hash !== address) history.pushState(null, '', address);
      await route(e.target?.closest?.('.case__open') || null);
      opened()?.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    if (opened()) await visit('/');
    scrollTo({ top: (stops[name] || stops.find)(), behavior: 'instant' });
    document.dispatchEvent(new Event('landed'));
  });

  const markPlace = () => {
    const at = !contact.hidden
      ? 'contact'
      : mapOpen() || Object.keys(stops)
          .filter(k => document.querySelector(`[data-go="${k}"]`))
          .findLast(k => stops[k]() <= scrollY + innerHeight * 0.4) || 'find';
    document.querySelectorAll('[data-go]').forEach(el => el.toggleAttribute('aria-current', el.dataset.go === at));
  };
  document.getElementById('toggle').addEventListener('click', markPlace, true);
  addEventListener('popstate', () => { route(); });

  const follow = async e => {
    const link = e.target.closest('[data-to]');
    if (!link) return;
    e.preventDefault();
    const to = MOVED[link.dataset.to] || link.dataset.to;
    if (to === 'contact' || maps[to]) {
      const address = to === 'contact' ? CONTACT : addressOf(to);
      if (location.pathname + location.hash !== address) history.pushState(null, '', address);
      await route(link);
      opened()?.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    document.dispatchEvent(new CustomEvent('go', { detail: to }));
  };
  for (const el of [closing, studies]) el.addEventListener('click', follow);

  const asked = location.hash.slice(1);
  if (asked && stops[asked]) {
    history.replaceState(null, '', location.pathname + location.search);
    requestAnimationFrame(() => scrollTo({ top: stops[asked](), behavior: 'instant' }));
  }
  route();
}
