// The Violet Street case study: a map that moves with the scroll. work.js opens it.
// From case-study-maps/violet-street-v8 by source/port_map.py. root is the shadow root it is drawn in, page scrolls,
// next is the button to the next case study.
(window.USE_MAPS ||= {})['violet-street'] = (root, page, next) => {
root.append(document.createRange().createContextualFragment(`<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <symbol id="mark" viewBox="-288 -288 576 576">
    <path d="M-12-288H12V-112H-12ZM-12 112H12V288H-12ZM-288-68H-112V-44H-288ZM112 44H288V68H112Z"/>
  </symbol>
</svg>
<div id="map">
  <div class="stage">
    <div class="dots" aria-hidden="true"></div>
    <canvas id="wires" aria-hidden="true"></canvas>
    <div class="world"></div>
    <div class="end">
      <h2>Every brand in one place.</h2>
      <p>Accounting and sales in one model.</p>
      ${next}
      <p class="note">The figures and the dates in the apps are examples.</p>
    </div>
    <div class="dock">
      <canvas id="mini" aria-hidden="true"></canvas>
    </div>
  </div>
</div>`));
// Building blocks for every use case map: icons, small pictures, trackers, cards and windows.
// The words and figures of one use case are in content.js.
const GLYPH = {
  branch: '<circle cx="4" cy="9" r="3.4" fill="currentColor"/><path d="M8 9h2.5M17 2.8a6.2 6.2 0 0 0 0 12.4" stroke="#b9b9b9"/>',
  bars: '<path d="M3 15V9.5M9 15V3M15 15V6.5"/>',
  box: '<path d="M9 1.8 15.6 5.4v7.2L9 16.2 2.4 12.6V5.4zM2.6 5.5 9 9l6.4-3.5M9 9v7"/>',
  list: '<path d="M2.5 4.5h13M2.5 9h13M2.5 13.5h7.5"/>',
  app: '<path d="M9 1.2v4.3M9 12.5v4.3M2.2 5.1l3.7 2.1M12.1 10.8l3.7 2.1M2.2 12.9l3.7-2.1M12.1 7.2l3.7-2.1"/>',
  cart: '<path d="M1.5 2.5h2.6l2 8.6h8.2l1.9-6.2H4.8"/><circle cx="7" cy="14.8" r=".9"/><circle cx="13" cy="14.8" r=".9"/>',
  factory: '<path d="M2 15.8V6.6l4.6 3V6.6l4.6 3V2.4h4.6v13.4z"/>',
  ship: '<path d="M2 10.4h14l-2.2 5H4.2zM4.6 10.4V6.2h8.8v4.2M9 6.2V2.4"/>',
  shop: '<path d="M2.6 7.4v8.2h12.8V7.4M1.6 6.8 3.4 2.4h11.2l1.8 4.4zM7 15.6v-4.4h4v4.4"/>',
  people: '<circle cx="6.4" cy="6" r="2.8"/><path d="M1.4 15.4c0-3 2.2-4.8 5-4.8s5 1.8 5 4.8M12 3.6a2.6 2.6 0 0 1 0 5M13.6 10.8c1.9.6 3 2.3 3 4.6"/>',
  truck: '<path d="M1.4 4h9.2v8.6H1.4zM10.6 7h3.2l2.8 3v2.6h-6"/><circle cx="4.8" cy="13.6" r="1.4" fill="#fff"/><circle cx="13" cy="13.6" r="1.4" fill="#fff"/>',
  shirt: '<path d="M6 2.4 1.6 5l1.6 3.4 1.8-.8v8h8v-8l1.8.8L16.4 5 12 2.4a3.1 3.1 0 0 1-6 0z"/>',
  tag: '<path d="M2.4 2.4h6.4l6.8 6.8-6.4 6.4-6.8-6.8z"/><circle cx="6" cy="6" r=".8"/>',
  page: '<path d="M2.4 2.8h13.2v12.4H2.4zM2.4 6.4h13.2M5.4 9.6h4M5.4 12.2h7.2"/>',
  price: '<path d="M13.4 4.6A5.4 5.4 0 1 0 13.4 13.4M2 7.6h7.4M2 10.4h6.6"/>',
  note: '<path d="M3.4 1.8h11.2v14.4l-2.8-1.6-2.8 1.6-2.8-1.6-2.8 1.6zM6.4 6h5.2M6.4 9.4h5.2"/>',
  pin: '<path d="M9 16.4S3.4 11.4 3.4 7.2a5.6 5.6 0 0 1 11.2 0C14.6 11.4 9 16.4 9 16.4z"/><circle cx="9" cy="7.2" r="1.7"/>',
  coin: '<circle cx="9" cy="9" r="7.2"/><path d="M11.6 6.6a3.4 3.4 0 1 0 0 4.8M5.2 8.2h4M5.2 9.9h3.6"/>',
  pie: '<path d="M9 1.8A7.2 7.2 0 1 0 16.2 9H9zM11.6 1.9a7.2 7.2 0 0 1 4.5 4.5h-4.5z"/>',
  bank: '<path d="M1.8 7 9 2.4 16.2 7zM3.6 7v6.6M7.2 7v6.6M10.8 7v6.6M14.4 7v6.6M1.8 15.4h14.4"/>',
  match: '<path d="M2 5.6h11.4M10.4 2.6l3 3-3 3M16 12.4H4.6M7.6 9.4l-3 3 3 3"/>',
  check: '<path d="M2.4 2.4h13.2v13.2H2.4zM5.6 9.2l2.4 2.4 4.6-5"/>',
  building: '<path d="M3 16V2.4h7.6V16M10.6 7H15v9M1.6 16h14.8M5.6 5.6h2.4M5.6 8.8h2.4M5.6 12h2.4"/>',
  mail: '<path d="M2 4h14v10.4H2zM2.4 4.4 9 10l6.6-5.6"/>',
  ask: '<path d="M6.4 6.8a2.7 2.7 0 1 1 3.9 2.4c-.9.4-1.3 1-1.3 1.9M9 13v.8"/><circle cx="9" cy="9" r="7.4"/>',
  back: '<path d="M6.2 3.4 2.6 7l3.6 3.6M2.9 7h7.9a4.2 4.2 0 0 1 0 8.4H6.6"/>',
  shield: '<path d="M9 1.8 15.2 4v4.6c0 3.8-2.7 6.4-6.2 7.6-3.5-1.2-6.2-3.8-6.2-7.6V4z"/>',
  ruler: '<path d="M1.8 5.6h14.4v6.8H1.8zM5 5.8v2.8M9 5.8v3.8M13 5.8v2.8"/>',
  wrench: '<path d="M15.4 5 13 7.4l-2.2-.2-.2-2.2L13 2.6a4.2 4.2 0 0 0-5.4 5.4L2.4 13.2l2.4 2.4L10 10.4A4.2 4.2 0 0 0 15.4 5z"/>',
  chat: '<path d="M9 2.2a6.7 6.7 0 0 0-5.8 10.1L2.2 15.8l3.6-1A6.7 6.7 0 1 0 9 2.2z"/>',
  code: '<path d="M6 4.4 1.6 9 6 13.6M12 4.4 16.4 9 12 13.6"/>',
  lock: '<path d="M3.4 8h11.2v7.6H3.4zM5.8 8V5.4a3.2 3.2 0 0 1 6.4 0V8"/>'
};
const glyph = name => `<svg class="glyph" viewBox="0 0 18 18" aria-hidden="true">${GLYPH[name]}</svg>`;
const mark = '<svg class="glyph solid" aria-hidden="true"><use href="#mark"/></svg>';
const head = (icon, title) => `<h3>${icon === 'mark' ? mark : glyph(icon)}<span>${title}</span><i class="more" aria-hidden="true"></i></h3>`;

// Small pictures
const line = (...v) => `<svg class="mini" viewBox="0 0 76 22" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="M${v.map((y, i) => `${(i * 76 / (v.length - 1)).toFixed(1)} ${22 - y * 2.2}`).join('L')}"/></svg>`;
const bars = (from, ...v) => `<svg class="mini" viewBox="0 0 76 22" aria-hidden="true">${v.map((y, i) => `<rect class="${i < from ? 'dim' : ''}" x="${(i * 76 / v.length).toFixed(1)}" y="${22 - y * 2.2}" width="${(76 / v.length - 3).toFixed(1)}" height="${y * 2.2}" rx="1.5"/>`).join('')}</svg>`;
const bar = v => `<i class="bar" style="--v:${v}%"></i>`;
const days = on => `<span class="days">${Array.from({ length: 14 }, (_, i) => `<i class="${on.includes(i) ? 'on' : ''}"></i>`).join('')}</span>`;
const reps = (...v) => `<span class="reps">${v.map(y => `<i style="--v:${y}%"></i>`).join('')}</span>`;

const fact = (a, b) => `<div class="fact"><span>${a}</span><span>${b}</span></div>`;
// A source is a card, or a row in one. Every source has its own wire to Telemyr.
const row = (id, name, picture, value) => `<div class="panel row" data-src="${id}"><span>${name}</span>${picture}<span>${value}</span></div>`;
const words = text => text.split(' ').map(w => `<span class="w">${w}</span>`).join(' ');
const reads = id => `<div class="reads"><b>Reads</b>${FACES[id].reads.map(s => `<span data-read="${s}">${SOURCES[s]}</span>`).join('')}</div>`;

// Trackers: a job has the stages it has done (2.6 is 60% of the third one).
const stages = (n, done) => `<span class="segs">${Array.from({ length: n }, (_, i) => `<i style="--v:${Math.round(Math.min(1, Math.max(0, done - i)) * 100)}%"></i>`).join('')}</span>`;
const job = (n, done, ...text) => `<div class="job">${text.map(t => `<span>${t}</span>`).join('')}${stages(n, done)}</div>`;
const names = list => `<p class="stages">${list.map(t => `<span>${t}</span>`).join('')}</p>`;
const cols = n => `style="--cols:repeat(${n},1fr)"`;
// A list with a bar per line. The last number is the room for the figures, in rem.
const list = (rows, room = 3.2) => `<ul class="list" style="--room:calc(${room}*var(--u))">${rows.map(([name, v, text]) => `<li><span>${name}</span>${bar(v)}<span>${text}</span></li>`).join('')}</ul>`;
// Actual against budget: the bar is the actual, the white line is the budget. Full is the widest value that fits.
const versus = (name, actual, budget, full, money = n => `€${n}k`) => {
  const gap = Math.round((actual / budget - 1) * 100);
  return `<div class="job"><span>${name}</span><span>${money(actual)} of ${money(budget)}</span><span>${gap > 0 ? '+' : gap < 0 ? '−' : ''}${Math.abs(gap)}%</span><i class="vs" style="--v:${actual / full * 100}%;--b:${budget / full * 100}%"></i></div>`;
};
// Steps from one figure to the next, each from its low to its high, in percent.
const fall = steps => `<div class="fall">${steps.map(([name, text, low, high, cls = '']) => `<p class="${cls}"><span><i style="--l:${low}%;--h:${high - low}%"></i></span><b>${text}</b>${name}</p>`).join('')}</div>`;
// Promotions, week by week: the weeks in which each one runs.
const plan = (n, from, to) => `<span class="segs">${Array.from({ length: n }, (_, i) => `<i style="--v:${i + 1 >= from && i + 1 <= to ? 100 : 0}%"></i>`).join('')}</span>`;

// The time under a message, with two ticks when it is read.
const stamp = (time, read) => `<small class="stamp">${time}${read ? '<svg viewBox="0 0 16 10" aria-hidden="true"><path d="M1 5.4 4 8.4 10.4 1.6M6.6 7.8l.7.6 6.4-6.8"/></svg>' : ''}</small>`;

// Places. On wide screens x, y and width, in units. On phones the width in percent, and the space above.
const at = (x, y, w, pw = 100, gap = 46) => `style="--x:${x};--y:${y};--w:${w};--pw:${pw};--gap:${gap}"`;
const card = (id, pos, cls, html) => `<section class="node at ${cls}" data-node="${id}" ${pos}>${html}</section>`;
const say = (pos, text, cls = 'say') => `<h2 class="${cls} at" ${pos}>${text}</h2>`;
const cursor = '<svg class="cursor" viewBox="0 0 22 22" aria-hidden="true"><path d="M4 2.5v15l4.2-3.9 2.7 6 2.9-1.3-2.7-5.9h5.7z"/></svg>';
const win = (id, pos, icon, html, cls = '') => card(id, pos, `win ${cls}`, head(icon, FACES[id].title || FACES[id].who) + reads(id) + html + cursor);
// A deal on the CRM board.
const deal = (name, text, cls = '') => `<div class="deal ${cls}">${name}<small>${text}</small></div>`;

// The Violet Street case study as a map: the cards from left to right (top to bottom on phones),
// the sources each app reads, and what happens in each window.
// Facts from Rafa: the brands, the sources, one model for accounting and revenue, customer acquisition,
// the five interfaces, and Bret's quote. The founder's years: lukewood.com and Snap's board news. Every figure, date and prompt is an example.
const BRANDS = [['Spunge', 'spunge'], ['Various', 'various'], ['Takashi Murakami', 'takashi'], ['Brain Dead', 'braindead']];
const SOURCES = { quickbooks: 'QuickBooks', netsuite: 'NetSuite', shopify: 'Shopify', orders: 'Purchase orders', nuorder: 'NuOrder', consignment: 'Consignment' };

const CHAPTERS = [
  { hub: 'group', columns: [['accounting'], ['revenue']] }
];

const FACES = {
  launch: { who: 'Go to Market', reads: ['Shopify', 'costs'] },
  sop: { who: 'S&amp;OP', reads: ['revenue', 'launch plan'] },
  numbers: { who: 'Analytics', reads: ['accounting', 'revenue'] },
  claude: { who: 'Claude', reads: ['accounting', 'revenue'] },
  codex: { who: 'Codex', reads: ['purchase orders'] }
};
const BACK = 'Launch plan';
const WORLD_FROM = 520;           // the view from afar starts at the first picture
const RIVER = 680;                // the height of the lowest line on wide screens

const img = (file, alt) => `<img src="/assets/home/maps/violet-street/${file}.webp" alt="${alt}">`;
const photo = name => `<img class="photo" src="/assets/home/maps/violet-street/s-${name}.webp" alt="">`;
// The photos of one brand, with its name.
const shots = (id, pos, name, cls, ...pics) => `<figure class="node at shots ${cls}" data-node="${id}" ${pos}>${pics.join('')}<figcaption>${name}</figcaption></figure>`;
const source = (id, name, brings) => `<div class="fact" data-src="${id}"><b>${name}</b><span>${brings}</span></div>`;
const word = (id, pos, icon, text, cls = '') => card(id, pos, `word ${cls}`, `${glyph(icon)}<p>${text}</p>`);
const button = (text, done) => `<span class="btn ok" data-tap><span class="before">${text}</span><span class="after">${done}</span></span>`;
const share = (rows, full = 100, unit = '%') => `<ul class="sizes sums">${rows.map(([name, v]) => `<li><span>${name}</span>${bar(v / full * 100)}<b>${v.toLocaleString('en')}${unit}</b></li>`).join('')}</ul>`;
// A window that says in plain words what it reads.
const app = (id, pos, icon, html, cls = '') => card(id, pos, `win ${cls}`, head(icon, FACES[id].who) + `<div class="reads"><b>Reads</b>${FACES[id].reads.map(t => `<span>${t}</span>`).join('')}</div>` + html + cursor);

// Sales and costs against the plan, in percent.
const FOLIO = [['Spunge', 4, 1], ['Various', 18, -1], ['Takashi Murakami', 1, -2], ['Brain Dead', 6, 1]];
const signed = n => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n)}%`;
const WORLD = [
  `<header class="intro at" ${at(64, 262, 380)}>
    <p>Case study: Violet Street</p>
    <h1>Many brands. One view.</h1>
    <p class="text">Violet Street works with artists and designers across streetwear and sneaker culture. We connected accounting and sales in one model. Now they can analyse and support every brand.</p>
    <dl><dt>Market</dt><dd>Los Angeles, streetwear and sneakers</dd><dt>Scope</dt><dd>Accounting, revenue, new customers, go to market</dd></dl>
    <p class="hint">Scroll<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M7 1.5v11M2.8 8.4 7 12.6l4.2-4.2"/></svg></p>
  </header>`,
  `<figure class="node at pic right" data-node="p1" ${at(520, 120, 440, 80, 0)}>${img('room', 'A person in a white room, behind three rows of Spunge shoes in many colours')}</figure>`,

  say(at(1080, 252, 310), 'From music to sneaker culture.'),
  card('founder', at(1080, 290, 310, 78, 20), '', head('people', 'Co-founder') + `<div class="panel">
      <p class="bio">Luke Wood is CEO and co-founder of Violet Street. He was president of Beats by Dr. Dre.</p>
      ${[['1991', 'Geffen Records, publicity'], ['2011', 'Beats by Dr. Dre'], ['2014', 'Apple, vice president'], ['2022', 'Violet Street']].map(([y, t]) => fact(y, `<b>${t}</b>`)).join('')}
    </div>`),

  say(at(1520, 112, 460), 'Every brand has its own world.'),
  shots('g1', at(1520, 168, 300, 58, 24), 'Spunge', '', img('portrait', 'Black and white portrait of a person in a mesh cap, with a white Spunge shoe in front')),
  shots('g2', at(1910, 168, 500, 92, 44), 'Various', 'duo right', img('skate', 'A person on a low wall, in camouflage trousers and orange Various shoes, with a skateboard'), img('store', 'A dark storefront with the Various logo in two windows')),
  shots('g3', at(2500, 168, 500, 92, 44), 'Takashi Murakami', 'duo flip', img('studio', 'A person in a rainbow flower hat and yellow shoes, between long tables in front of a large painting'), img('wall', 'A person in a rainbow flower hat, with both hands up, in front of a wall of smiling flowers')),
  shots('g4', at(3090, 168, 300, 58, 44), 'Brain Dead<a href="/case-studies/braindead/" data-to="braindead">See the case study</a>', 'right', img('jacket', 'A person with curly hair drinking from a green cup, in a brown Brain Dead and Coach jacket with yellow stars')),

  say(at(3530, 236, 360), 'Many brands bring work.'),
  word('w1', at(3530, 280, 270, 70, 20), 'bank', 'Two accounting systems.'),
  word('w2', at(3610, 346, 260, 66, 16), 'cart', 'Sales in many places.', 'right'),
  word('w3', at(3530, 412, 270, 70, 16), 'match', 'Brands were hard to compare.'),

  say(at(4010, 214, 240), 'One portfolio.'),
  card('group', at(4010, 252, 230, 60, 16), 'right', head('building', 'Violet Street') + `<div class="panel">${BRANDS.map(([name, file]) => `<p class="style">${photo(file)}${name}</p>`).join('')}</div>`),
  card('accounting', at(4390, 206, 270, 66, 48), '', head('bank', 'Accounting')
    + `<div class="panel">${source('quickbooks', 'QuickBooks', 'Invoices, costs')}${source('netsuite', 'NetSuite', 'Invoices, costs')}</div>`),
  card('revenue', at(4790, 330, 290, 70, 60), 'right', head('cart', 'Revenue')
    + `<div class="panel">${source('shopify', 'Shopify', 'B2C, several stores')}${source('orders', 'Purchase orders', 'Retail doors')}${source('nuorder', 'NuOrder', 'B2B')}${source('consignment', 'Consignment', 'Paid when sold')}</div>`),

  card('tel', at(5360, 206, 300, 92, 110), 'mid', head('mark', 'Telemyr')
    + `<div class="core"><svg class="mark" aria-hidden="true"><use href="#mark"/></svg><p class="now">One source of truth</p></div>`
    + `<div class="panel">${fact('Accounting and revenue', '<b>One model</b>')}</div>`),

  say(at(5860, 158, 400, 0, 94), 'Plan every launch.', 'over'),
  app('launch', at(5860, 194, 390, 86, 14), 'tag', `<div class="panel">
      <p class="tabs"><span class="eu">New customers</span><span class="no" data-tap>Launches</span></p>
      <div class="panes">
        <div class="one">${share([['Various', 34], ['Brain Dead', 28], ['Spunge', 22], ['Takashi Murakami', 16]])}</div>
        <div class="all" ${cols(4)}>${names(['Design', 'Samples', 'Factory', 'Launch'])}
          ${[['Various', 3, '12 March'], ['Brain Dead', 2.7, '26 March'], ['Spunge', 2.4, '9 April'], ['Takashi Murakami', 1.5, '21 May']].map(([n, v, d]) => job(4, v, n, '', d)).join('')}
        </div>
      </div>
      <p class="talk" data-say>${words('Various wins the most new customers. It launches first.')}</p>
      ${button('Approve the launch', 'Launch approved')}
    </div>`),

  say(at(6470, 158, 320, 0, 74), 'Buy the right stock.', 'over'),
  app('sop', at(6470, 194, 340, 80, 14), 'box', `<div class="panel">
      ${share([['B2C', 5800], ['Retail', 3600], ['B2B', 1900], ['Consignment', 700]], 6400, '')}
      <div class="total">${fact('Needed', '<b>12,000 units</b>')}${fact('Ordered', '<b class="before">10,000 units</b><b class="after">12,000 units</b>')}</div>
      <p class="talk" data-say>${words('Various needs 2,000 more units.')}</p>
      ${button('Create the order', 'Order created')}
    </div>`, 'right'),

  say(at(7030, 158, 400, 0, 74), 'Compare every brand.', 'over'),
  app('numbers', at(7030, 194, 400, 86, 14), 'bars', `<div class="panel">
      <p class="tabs"><span class="eu">Channels</span><span class="no" data-tap>Brands</span></p>
      <div class="panes">
        <div class="one">${share([['B2C', 41], ['Retail', 27], ['B2B', 22], ['Consignment', 10]])}</div>
        <div class="all folio"><span class="vsplan">Against plan</span><span>Sales</span><span>Costs</span>
          ${FOLIO.map(([n, sales, costs]) => `<b>${n}</b><span>${signed(sales)}</span><span>${signed(costs)}</span><i class="vs" style="--v:${(100 + sales) / 1.3}%;--b:${100 / 1.3}%"></i>`).join('')}
        </div>
      </div>
      <p class="talk" data-say>${words('Various sells over plan. Its costs are under plan.')}</p>
    </div>`),

  say(at(7650, 158, 340, 0, 74), 'Connect to Claude.', 'over'),
  app('claude', at(7650, 194, 360, 82, 14), 'code', `<div class="term">
      <p class="ask"><i>&gt;</i><span data-say>${words('Match our invoices with our sales every night.')}</span></p>
      <p class="do" data-s>Read QuickBooks and NetSuite<small>Done</small></p>
      <p class="do" data-s>Write the automation<small>match-invoices.ts</small></p>
      <p class="do" data-s>Start it<small>Every night, 2:00</small></p>
      <p class="so" data-say>${words('It works. One consignment invoice needs a person.')}</p>
    </div>`, 'right'),

  say(at(8230, 158, 360, 0, 64), 'Connect to Codex.', 'over'),
  app('codex', at(8230, 194, 360, 82, 14), 'code', `<div class="panel">
      <p class="me" data-say>${words('Build a tool that shows which retail doors order again.')}</p>
      <div data-s>${fact('Read the purchase orders', '<b>Done</b>')}</div>
      <div data-s>${fact('Build the page', '<b>Done</b>')}</div>
      <div data-s>${fact('Run the checks', '<b>All passed</b>')}</div>
    </div>`),
  card('newtool', at(8670, 240, 240, 60, 40), '', head('shop', 'Retail doors') + `<div class="panel">${fact('Ordered again', '<b>38</b>')}${fact('Not yet', '<b>12</b>')}</div>`),

  `<figure class="node at pic" data-node="p2" ${at(9090, 160, 360, 70, 90)}>${img('sign', 'A person in a painted mask and a spotted blue suit, holding up an orange arrow that reads Spunge, Nina Chanel Abney')}</figure>`,
  `<figure class="quote at" data-last ${at(9540, 282, 420, 92, 40)}>
    <blockquote>“Every number now comes from one place, and we trust it. Telemyr brought the right mix of technology, best practices and operational rigor, and it changed how we run the business. We could not recommend Telemyr more.”</blockquote>
    <figcaption>Bret, CFO of Violet Street</figcaption>
  </figure>`
];
const WORLD_WIDTH = 10140;       // units

const PLAYS = {
  async launch(c) {
    await c.read();
    await c.wait(1200);
    await c.tap(0);
    c.mark('in');
    await c.wait(700);
    await c.say(0);
    await c.tap(1);
    c.done();
  },
  async sop(c) {
    await c.read();
    await c.wait(700);
    await c.say(0);
    await c.tap(0);
    c.done();
  },
  async numbers(c) {
    await c.read();
    await c.wait(1200);
    await c.tap(0);
    c.mark('in');
    await c.wait(700);
    await c.say(0);
  },
  async claude(c) {
    await c.say(0);
    await c.read();
    for (const i of [0, 1, 2]) await c.show(i, 600);
    await c.say(1);
  },
  async codex(c) {
    await c.say(0);
    await c.read();
    for (const i of [0, 1, 2]) await c.show(i, 600);
  }
};

// The map: lays the lines between the cards and moves with the scroll. The lines stand still.
// Sideways on wide screens, where a canvas draws them. Downwards on phones, where they are an
// SVG that scrolls with the page.
{
  const $ = (s, el = root) => el.querySelector(s), $$ = (s, el = root) => [...el.querySelectorAll(s)];
  const map = $('#map'), stage = $('.stage'), world = $('.world'), dots = $('.dots'), end = $('.end'), dock = $('.dock');
  const canvas = $('#wires'), ctx = canvas.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), phone = matchMedia('(max-width: 899px)');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
  const INK = '#111', GO = '#a1e220';

  world.innerHTML = `<svg id="lines" aria-hidden="true"></svg>${WORLD.join('')}`;
  const intro = $('.intro'), lines = $('#lines');
  const nodes = Object.fromEntries($$('[data-node]').map(el => [el.dataset.node, el]));
  const srcEl = Object.fromEntries($$('[data-src]').map(el => [el.dataset.src, el]));
  const ids = Object.keys(SOURCES), faces = Object.keys(FACES).filter(f => nodes[f]);
  const maker = nodes.newtool?.previousElementSibling.dataset.node;      // the window that makes the card "newtool"
  const inside = id => $$('[data-src]', nodes[id]).map(el => el.dataset.src);      // the sources in a card, top to bottom
  const columns = CHAPTERS.flatMap(c => c.columns), cardsOf = c => c.columns.flat();

  /* ---------- Lines ---------- */

  let R = 10, vw = 0, vh = 0, dpr = 1, column = false, worldW = 0, worldH = 0, travel = 0, zoom = 0;
  const wires = {};                        // name: { kind, pts, box }
  const add = (name, kind) => { wires[name] = { kind, pts: [] }; };
  for (const c of CHAPTERS) if (c.hub) for (const id of cardsOf(c)) add(`${c.hub}>${id}`, 'in');
  for (const s of ids) add(s, 'in');
  for (const f of faces) add(f, 'go');
  if (maker) add('tool', 'go');
  add('back', 'in');

  // A line through the points with round corners, as many short steps.
  const lay = (points, radii = []) => {
    const out = [points[0]];
    for (let i = 1; i < points.length - 1; i++) {
      const [a, b, c] = [points[i - 1], points[i], points[i + 1]];
      const ab = Math.hypot(b[0] - a[0], b[1] - a[1]), bc = Math.hypot(c[0] - b[0], c[1] - b[1]);
      const r = Math.min(radii[i - 1] ?? 2.6 * R, i > 1 ? ab / 2 : ab, i < points.length - 2 ? bc / 2 : bc);
      if (r < .5) { out.push(b); continue; }
      const p = [b[0] + (a[0] - b[0]) * r / ab, b[1] + (a[1] - b[1]) * r / ab], q = [b[0] + (c[0] - b[0]) * r / bc, b[1] + (c[1] - b[1]) * r / bc];
      const m = [p[0] + q[0] - b[0], p[1] + q[1] - b[1]], n = Math.ceil(r / 4) + 5;
      const s = Math.atan2(p[1] - m[1], p[0] - m[0]);
      let d = Math.atan2(q[1] - m[1], q[0] - m[0]) - s;
      if (Math.abs(Math.abs(d) - Math.PI) < .01) { out.push(b); continue; }     // straight on
      if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
      for (let k = 0; k <= n; k++) out.push([m[0] + r * Math.cos(s + d * k / n), m[1] + r * Math.sin(s + d * k / n)]);
    }
    out.push(points.at(-1));
    return out;
  };
  // Thin lines stay sharp on the middle of a pixel.
  const sharp = v => Math.round(v) + .5;
  const set = (name, points, radii) => {
    const w = wires[name];
    w.pts = lay(points.map(p => p.map(sharp)), radii);
    const xs = w.pts.map(p => p[0]), ys = w.pts.map(p => p[1]);
    w.box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  };
  const box = el => {
    let x = 0, y = 0;
    for (let e = el; e && e !== world; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
    const w = el.offsetWidth, h = el.offsetHeight;
    return { l: x, t: y, r: x + w, b: y + h, x: x + w / 2, y: y + h / 2 };
  };
  const boxes = () => Object.fromEntries(Object.entries(nodes).map(([k, el]) => [k, box(el)]));

  // Sideways: the sources drop into a river that runs along the foot of the map and grows with
  // every card, then climbs into Telemyr. On the other side a green one gets smaller with every window.
  const layAcross = () => {
    const u = R / 10, GAP = 9 * u, FOOT = (typeof RIVER === 'number' ? RIVER : 727) * u, B = boxes(), top = 100 * u;
    for (const { hub, columns: [near, ...far] } of CHAPTERS) {
      if (!hub) continue;                  // a chapter of one card needs no opening card
      const a = B[hub], m = a.r + 62 * u;
      for (const c of near) set(`${hub}>${c}`, Math.abs(B[c].t + 18 * u - a.y) < 3 * u ? [[a.r, a.y], [B[c].l, a.y]] : [[a.r, a.y], [m, a.y], [m, B[c].t + 18 * u], [B[c].l, B[c].t + 18 * u]]);
      // The other columns get their lines over the first cards. The lowest card of a column takes the inner line.
      let k = 0;
      for (const col of far) {
        const l = Math.min(...col.map(c => B[c].l));
        col.slice().reverse().forEach((c, i) => {
          const x = a.r + (44 - 9 * k) * u, y = top - k * GAP, down = l - (40 - 9 * i) * u, into = B[c].t + 18 * u;
          set(`${hub}>${c}`, [[a.r, a.y], [x, a.y], [x, y], [down, y], [down, into], [B[c].l, into]], [18 * u, (17 + 9 * k) * u, (17 + 9 * i) * u, 17 * u]);
          k++;
        });
      }
    }
    const T = B.tel, n = ids.length, first = T.t + 50 * u, step = Math.min(26 * u, (T.b - T.t - 88 * u) / (n - 1));
    let base = 0;
    for (const col of columns) {
      const g = col.flatMap(inside), right = Math.max(...col.map(c => B[c].r));
      g.forEach((s, j) => {
        const from = box(srcEl[s]), out = box(srcEl[s].closest('.node')).r, L = base + g.length - 1 - j;
        const x = right + 34 * u + (g.length - 1 - j) * GAP, y = FOOT - L * GAP, up = T.l - 40 * u - L * GAP, port = first + (n - 1 - L) * step;
        set(s, [[out, from.y], [x, from.y], [x, y], [up, y], [up, port], [T.l, port]], [14 * u, 14 * u + j * GAP, Math.min(14 * u + (n - 1 - L) * GAP, 100 * u), 14 * u]);
      });
      base += g.length;
    }
    const F = faces.length, port = Math.min(44 * u, (T.b - T.t - 80 * u) / (F - 1));
    faces.forEach((f, i) => {
      const w = B[f], y0 = T.y + (i - (F - 1) / 2) * port, into = w.t + 18 * u;
      if (!i) { const m = T.r + 95 * u; set(f, [[T.r, y0], [m, y0], [m, into], [w.l, into]]); return; }
      const k = F - 1 - i, x = T.r + 34 * u + k * GAP, y = FOOT - k * GAP, up = w.l - 44 * u;
      set(f, [[T.r, y0], [x, y0], [x, y], [up, y], [up, into], [w.l, into]], [14 * u, 14 * u + (i - 1) * GAP, 26 * u, 18 * u]);
    });
    const agent = B[faces[0]];
    if (maker) set('tool', [[B[maker].r, B.newtool.y], [B.newtool.l, B.newtool.y]]);
    set('back', [[agent.x + 60 * u, agent.t], [agent.x + 60 * u, top], [T.x, top], [T.x, T.t]]);
  };

  // Downwards: a bundle of lines runs beside the cards, on the free side. It grows with every card.
  // It changes sides behind a full card, or in the gap between two cards. New lines join on the
  // inner side, so lines never cross where you can see it.
  const layDown = () => {
    const u = R / 10, W = world.clientWidth, G = 13 * u, r0 = 10 * u, B = boxes(), T = B.tel;
    const P = {}, rad = {}, at = {};
    const start = (n, x, y) => { P[n] = [[x, y]]; rad[n] = []; at[n] = x; };
    const side = (n, from, y, x) => { P[n] = [[from, y], [x, y]]; rad[n] = [r0]; at[n] = x; };       // out of the side of a card
    const stop = (n, y) => { P[n].push([at[n], y]); set(n, P[n], rad[n]); };
    // Moves lines, listed from left to right, to new places. The first horizontal runs at y.
    // Behind a card the corners are sharp, because nobody sees them.
    const shift = (list, to, y, gap = 5 * u, hidden = false) => {
      const go = list.filter(n => Math.abs(to[n] - at[n]) > 1), N = go.length;
      const right = go.reduce((sum, n) => sum + to[n] - at[n], 0) > 0;
      go.forEach((n, i) => {
        const k = right ? N - 1 - i : i;
        P[n].push([at[n], y + k * gap], [to[n], y + k * gap]);
        rad[n].push(hidden ? 0 : r0 + k * gap, hidden ? 0 : r0 + (N - 1 - k) * gap);
        at[n] = to[n];
      });
    };
    const lanes = (list, middle, gap) => Object.fromEntries(list.map((n, i) => [n, middle + (i - (list.length - 1) / 2) * gap]));
    const byPlace = list => list.slice().sort((a, b) => at[a] - at[b]);

    // Everything above Telemyr, and the side on which its lines must run.
    const items = [];
    for (const el of world.children) {
      if (el === nodes.tel) break;
      if (!el.matches('.say,.node')) continue;
      const b = box(el), full = b.r - b.l > (W - 32 * u) * .97, title = el.matches('.say');
      items.push({ id: el.dataset.node, b, full, title, side: title || full ? '' : b.r > W - 20 * u ? 'left' : 'right' });
    }
    for (let i = items.length - 1, s = ''; i >= 0; i--) s = items[i].side ||= s;
    items.forEach((it, i) => { it.side ||= items[i - 1].side; });
    const runs = [];
    // A full card also starts a new run, because the lines can move behind it.
    items.forEach((it, i) => { if (!i || it.full || it.side !== items[i - 1].side) runs.push({ side: it.side, items: [] }); runs.at(-1).items.push(it); });

    const seen = [];                       // all sources so far, oldest first
    let before = null;                     // the card above
    for (const run of runs) {
      const left = run.side === 'left', old = seen.length;
      const all = [...seen, ...run.items.flatMap(it => it.id && !it.title ? inside(it.id) : [])], blocks = run.items.filter(it => !it.full).map(it => it.b);
      const lo = left ? 27 * u : Math.max(W * .45, ...blocks.map(b => b.r)) + 11 * u, hi = left ? Math.min(W * .55, ...blocks.map(b => b.l)) - 11 * u : W - 27 * u;
      let gap = Math.min(11 * u, (hi - lo) / Math.max(1, all.length - 1)), middle = (lo + hi) / 2;
      if (gap < 5 * u) {                   // many lines: close together, along the edge of the screen
        gap = Math.floor(4.1 * u);
        middle = left ? 19 * u + (all.length - 1) / 2 * gap : W - 19 * u - (all.length - 1) / 2 * gap;
      } else if (gap < 9 * u) gap = Math.floor(gap);
      const to = lanes(left ? all : all.slice().reverse(), middle, gap);
      const lead = run.items[0];
      if (old) lead.full ? shift(byPlace(seen), to, lead.b.t + 24 * u, 5 * u, true) : shift(byPlace(seen), to, before.b + G, Math.max(gap, 5 * u));
      for (const it of run.items) {
        if (it.title) continue;
        const { b, id } = it, chapter = CHAPTERS.find(c => c.hub === id);
        if (chapter) {
          // From the opening card straight down, behind the cards in between. A card out of reach gets its line in the gap.
          const span = c => [Math.max(b.l, B[c].l) + 22 * u, Math.min(b.r, B[c].r) - 22 * u], cards = cardsOf(chapter);
          const near = cards.filter(c => { const [x, y] = span(c); return x <= y; }), away = cards.filter(c => !near.includes(c));
          let x0 = Math.max(...near.map(c => span(c)[0])), x1 = Math.min(...near.map(c => span(c)[1]));
          if (away.length) x0 = Math.max(x0, ...inside(away[0]).map(s => (B[away[0]].r + W) / 2 + 14 * u));
          const xs = lanes(near.slice().reverse(), (x0 + x1) / 2, Math.min(11 * u, Math.max(0, x1 - x0) / Math.max(1, near.length - 1)));
          for (const c of near) { start(`${id}>${c}`, xs[c], b.b); stop(`${id}>${c}`, B[c].t); }
          away.forEach((c, i) => { const n = `${id}>${c}`; start(n, b.l + (40 + 11 * i) * u, b.b); shift([n], { [n]: B[c].x }, b.b + 22 * u); stop(n, B[c].t); });
        } else {
          const list = inside(id);
          if (!it.full) for (const s of list) side(s, left ? b.l : b.r, box(srcEl[s]).y, to[s]);
          else {
            const row = left ? list : list.slice().reverse(), edge = left ? Math.max(...row.map(s => to[s])) : Math.min(...row.map(s => to[s]));
            const tight = gap < 9 * u && row.length > 1;
            row.forEach((s, i) => start(s, tight ? edge + (left ? i : i - row.length + 1) * 11 * u : to[s], b.b));
            if (tight) shift(row, to, b.b + 14 * u, gap);
          }
          seen.push(...list);
        }
        before = b;
      }
    }

    // Into Telemyr, side by side
    const wide = Math.min(24 * u, (T.r - T.l - 50 * u) / (seen.length - 1)), row = byPlace(seen);
    shift(row, lanes(row, T.x, wide), before.b + 22 * u);
    for (const s of seen) stop(s, T.t);

    // Out to the interfaces. The windows stand left and right in turn. The lines of the others pass on the
    // free side: those for windows on the left come first, those for windows on the right last.
    const [f1, ...rest] = faces, isLeft = f => faces.indexOf(f) % 2 === 0, tight = 6 * u;
    let out = [...rest.filter(isLeft), ...rest.filter(f => !isLeft(f)).reverse()];
    const step = Math.min(13 * u, 47.5 * u / (out.length - 1)), first = T.r - 22 * u - (out.length - 1) * step;
    start(f1, first - 14 * u, T.b); stop(f1, B[f1].t);
    start('back', B[f1].l + 58 * u, B[f1].t); stop('back', T.b);
    out.forEach((n, i) => start(n, first + i * step, T.b));
    const beside = f => isLeft(f) ? (B[f].r + W) / 2 - 1 * u : B[f].l / 2 + 1 * u;
    shift(out, lanes(out, beside(f1), tight), T.b + 22 * u, tight);
    rest.forEach((f, i) => {
      const above = f === rest[0] ? f1 : rest[i - 1], end = above === maker ? B.newtool.b : B[above].b, others = out.filter(n => n !== f);
      shift(out, { ...lanes(others, beside(f), others.length > 2 ? tight : 8 * u), [f]: isLeft(f) ? B[f].l + 22 * u : B[f].r - 30 * u }, end + 20 * u, tight);
      stop(f, B[f].t);
      out = others;
      if (f === maker) { start('tool', B.newtool.x, B[f].b); stop('tool', B.newtool.t); }
    });
  };

  // The rings at both ends of every line, and the label on the way back.
  const ring = () => {
    $$('.port,.pillow', world).forEach(el => el.remove());
    const seen = new Set();
    for (const w of Object.values(wires)) for (const p of [w.pts[0], w.pts.at(-1)]) {
      const key = p.map(Math.round).join();
      if (seen.has(key)) continue;
      seen.add(key);
      const el = document.createElement('i');
      el.className = `port ${w.kind === 'go' ? 'go' : ''}`;
      el.style.left = `${p[0]}px`; el.style.top = `${p[1]}px`;
      world.append(el);
    }
    const label = document.createElement('span'), b = wires.back.box;
    label.className = 'pillow';
    label.textContent = BACK;
    label.style.left = `${column ? b[0] : lerp(b[0], b[2], .4)}px`; label.style.top = `${column ? lerp(b[1], b[3], .42) : b[1]}px`;
    world.append(label);
  };

  /* ---------- Measures ---------- */

  let span, dirty = true;
  const measure = () => {
    if (page.hidden) return;
    R = parseFloat(getComputedStyle(map).fontSize);
    column = phone.matches;
    vw = stage.clientWidth; vh = column ? innerHeight : stage.clientHeight;
    dpr = Math.min(2, devicePixelRatio || 1);
    if (column) { world.style.width = ''; world.style.transform = ''; map.style.height = ''; dots.style.transform = ''; end.style.opacity = ''; end.classList.add('on'); end.inert = false; intro.style.opacity = ''; }
    else world.style.width = `${WORLD_WIDTH * R / 10}px`;
    worldW = world.offsetWidth; worldH = world.offsetHeight;
    // The last thing on the map stops just right of the middle. The view from afar leaves out the opening words.
    const last = box($('[data-last]') || nodes[faces.at(-1)]);
    travel = column ? 0 : last.x - vw * .56;
    span = { l: (typeof WORLD_FROM === 'number' ? WORLD_FROM : 500) * R / 10, r: last.r };
    zoom = column ? 0 : vh * 1.3;
    if (!column) {
      map.style.height = `${travel + zoom + vh * 1.6}px`;
      canvas.width = Math.round(canvas.clientWidth * dpr); canvas.height = Math.round(canvas.clientHeight * dpr);
    }
    column ? layDown() : layAcross();
    lines.innerHTML = column ? Object.values(wires).map(w => `<path class="${w.kind}" d="M${w.pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}"/>`).join('') : '';
    ring();
    dirty = true;
    where();
    slid = aim;
    if (!column) small.measure({ R, full: Math.max(worldW, travel + vw), vw });
  };

  /* ---------- Scroll ---------- */

  let aim = 0, slid = 0, view = { z: 1, x: 0, y: 0 }, q = 0;
  const where = () => { aim = column ? 0 : clamp(-map.getBoundingClientRect().top, 0, travel + zoom); };
  const place = () => {
    const s = Math.min(slid, travel);
    q = zoom ? smooth((slid - travel) / zoom) : 0;
    const pad = Math.max(24, vw * .03), z = lerp(1, (vw - 2 * pad) / (span.r - span.l), 1 - (1 - q) ** 2.2);
    view = { z, x: q ? lerp(span.r - travel, vw - pad, q) - span.r * z : -s, y: Math.round(q ? lerp((vh - worldH) / 2, vh * .58 - worldH * z / 2, q) : (vh - worldH) / 2) };
    world.style.transform = `translate3d(${view.x}px,${view.y}px,0) scale(${z})`;
    dots.style.transform = `translate3d(${-(s % (1.965 * R))}px,0,0)`;
    end.style.opacity = smooth((q - .6) / .4); end.classList.toggle('on', q > .8); end.inert = q < .6;
    intro.style.opacity = 1 - smooth(q * 2);
    dock.style.opacity = 1 - smooth(q * 3);
  };

  /* ---------- Drawing (wide screens) ---------- */

  const trace = (c, w) => { c.beginPath(); w.pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); };
  const draw = () => {
    const { z, x, y } = view;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr * z, 0, 0, dpr * z, dpr * x, dpr * y);
    ctx.lineWidth = lerp(1, .7, q) / z;
    ctx.lineJoin = 'round';
    for (const w of Object.values(wires)) {
      if (w.box[2] < -x / z || w.box[0] > (vw - x) / z) continue;
      ctx.strokeStyle = w.kind === 'go' ? GO : INK;
      trace(ctx, w); ctx.stroke();
    }
  };
  // The whole map, small (overview.js). A click or a drag goes there.
  const small = overviewMap({
    dock, canvas: $('#mini'), world, wires, box,
    go: (x, glide) => page.scrollTo({ top: map.getBoundingClientRect().top + page.scrollTop + clamp(x, 0, travel), behavior: glide && !calm.matches ? 'smooth' : 'instant' })
  });

  /* ---------- Windows ---------- */

  let playing = null;
  const play = async f => {
    const el = nodes[f], c = { live: true };
    playing = { f, c };
    const one = (s, i = 0) => $$(s, el)[i], hand = $('.cursor', el);
    c.wait = ms => new Promise(go => setTimeout(() => { if (c.live) go(); }, ms));      // a window that is left never goes on
    c.show = (i, ms) => { one('[data-s]', i).classList.add('on'); return c.wait(ms + 250); };
    c.say = async i => { for (const w of $$('.w', one('[data-say]', i))) { w.classList.add('on'); await c.wait(55); } await c.wait(450); };
    c.type = async () => {
      const field = one('[data-type]'), text = field.dataset.type;
      field.style.color = 'inherit';
      for (let i = 1; i <= text.length; i++) { field.textContent = text.slice(0, i); field.scrollLeft = 1e4; await c.wait(32); }
      await c.wait(350);
      field.textContent = field.dataset.idle; field.style.color = '';
    };
    c.read = async () => { await c.wait(350); for (const s of $$('.reads span', el)) { s.classList.add('got'); await c.wait(260); } await c.wait(350); };
    c.tap = async i => {
      const t = one('[data-tap]', i), a = t.getBoundingClientRect(), b = el.getBoundingClientRect();
      hand.style.transform = `translate(${b.width * .7}px,${b.height * .95}px)`;
      hand.classList.add('on');
      await c.wait(80);
      hand.style.transform = `translate(${a.left - b.left + a.width * .62}px,${a.top - b.top + a.height * .5}px)`;
      await c.wait(1100);
      hand.classList.add('tap'); t.classList.add('press');
      await c.wait(170);
      hand.classList.remove('tap'); t.classList.remove('press');
      await c.wait(130);
      hand.classList.remove('on');
    };
    c.done = () => el.classList.add('done');
    c.mark = name => el.classList.add(name === 'in' ? 'in-shop' : name);
    c.set = (s, v) => { one(s).textContent = v; };
    c.each = (s, fn) => $$(s, el).forEach(fn);
    while (c.live) {
      el.classList.remove('done', 'in-shop');
      $$('.on,.got', el).forEach(e => e.classList.remove('on', 'got'));
      el.classList.add('play');
      await c.wait(500);
      await PLAYS[f](c);
      await c.wait(6500);
    }
  };
  const halt = () => {
    if (!playing) return;
    const { f, c } = playing, el = nodes[f];
    c.live = false; playing = null;
    // Left alone, a window shows how it ended.
    el.classList.remove('play', 'done', 'in-shop');
    $('.cursor', el).classList.remove('on', 'tap');
    $$('.press', el).forEach(e => e.classList.remove('press'));
    $$('[data-type]', el).forEach(e => { e.textContent = e.dataset.idle; e.style.color = ''; });
    $$('[data-status]', el).forEach(e => { e.textContent = 'online'; });
    $$('[data-end]', el).forEach(e => { e.textContent = e.dataset.end; });
  };
  // The window nearest the middle of the screen plays.
  const choose = () => {
    let best = null, near = Infinity;
    if (q < .05) for (const f of faces) {
      const b = nodes[f].getBoundingClientRect(), m = column ? (b.top + b.bottom) / 2 - innerHeight / 2 : (b.left + b.right) / 2 - vw / 2, size = column ? b.height : b.width;
      if (Math.abs(m) < Math.max(size * .55, (column ? innerHeight : vw) * .3) && Math.abs(m) < near) { near = Math.abs(m); best = f; }
    }
    if (best !== (playing?.f ?? null)) { halt(); if (best) play(best); }
  };
  // The logo makes a full turn now and then, as in the other diagrams.
  const spin = () => setTimeout(() => {
    if (!document.hidden && !page.hidden) $('.core .mark').animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${Math.random() < .5 ? -360 : 360}deg)` }], { duration: 1500, easing: 'cubic-bezier(.7,0,.2,1)' });
    spin();
  }, 3000 + Math.random() * 5000);

  /* ---------- The clock ---------- */

  let last = 0;
  let frame = null;
  const schedule = () => { if (frame === null) frame = requestAnimationFrame(tick); };
  const tick = t => {
    frame = null;
    if (page.hidden) { halt(); return; }
    const dt = Math.min(.1, (t - last) / 1000 || .016);
    last = t;
    if (!column) {
      where();
      const to = calm.matches || Math.abs(aim - slid) < .1 ? aim : slid + (aim - slid) * (1 - Math.exp(-dt / .15));
      if (to !== slid || dirty) { slid = to; dirty = false; place(); draw(); small.draw(Math.min(slid, travel)); }
    }
    if (!calm.matches) choose();
    schedule();
  };

  // Sideways swipes and the arrow keys move the map too.
  page.addEventListener('wheel', e => {
    if (column || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    page.scrollBy({ top: e.deltaX, behavior: 'instant' });
  }, { passive: false });
  addEventListener('keydown', e => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!by || column || page.hidden || document.activeElement.closest('#nav,input')) return;
    e.preventDefault();
    page.scrollBy({ top: by * vw * .5, behavior: calm.matches ? 'auto' : 'smooth' });
  });

  // Windows wait empty until they play, unless there is less motion.
  if (!calm.matches) { for (const f of faces) nodes[f].classList.add('play'); spin(); }
  measure();
  let size = '';
  new ResizeObserver(() => {
    if (page.hidden) return;
    const s = `${stage.clientWidth} ${column ? '' : stage.clientHeight} ${world.offsetHeight} ${phone.matches}`;
    if (s === size) return;
    size = s;
    measure();
  }).observe(stage);
  document.fonts?.ready.then(measure);
  schedule();
  // Closed, the map rests. Opened again, it starts at the beginning.
  page.addEventListener('opened', () => { measure(); schedule(); });
}
};
