// The data-analytics example: a map that moves with the scroll. work.js opens it.
// From use-case-maps/analytics-v3 by source/port_map.py. root is the shadow root it is drawn in, page scrolls,
// next is the button to the next example.
(window.USE_MAPS ||= {})['data-analytics'] = (root, page, next) => {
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
      <h2>Every team sees the same numbers.</h2>
      <p>28 sources. One engine. Seven ways to use it.</p>
      ${next}
      <p class="note">The names and figures are examples.</p>
    </div>
    <div class="dock">
      <canvas id="mini" aria-hidden="true"></canvas>
    </div>
  </div>
</div>`));
// Building blocks for every example map: icons, small pictures, trackers, cards and windows.
// The words and figures of one example are in content.js.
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
const head = (icon, title) => `<h3>${icon === 'mark' ? mark : glyph(icon)}<span>${title}</span></h3>`;

// Small pictures
const line = (...v) => `<svg class="mini" viewBox="0 0 76 22" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="M${v.map((y, i) => `${(i * 76 / (v.length - 1)).toFixed(1)} ${22 - y * 2.2}`).join('L')}"/></svg>`;
const thin = (list, dim = 0) => `<span class="cols">${list.map((v, i) => `<i class="${i < dim ? 'dim' : ''}" style="--v:${v}%"></i>`).join('')}</span>`;
const bars = (from, ...v) => thin(v.map(y => y * 10), from);      // the first ones are grey: they are the past
const bar = v => `<i class="bar" style="--v:${v}%"></i>`;
const days = on => `<span class="days">${Array.from({ length: 14 }, (_, i) => `<i class="${on.includes(i) ? 'on' : ''}"></i>`).join('')}</span>`;
const reps = (...v) => thin(v);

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

// A WhatsApp chat: the bar with the name on top, the line to write on at the foot. The first message is typed there.
const whatsapp = (typed, messages) => `<div class="wa">
      <div class="who"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 2.5 4.500 8l5.500 5.500"/></svg><svg class="face" aria-hidden="true"><use href="#mark"/></svg><p>Telemyr<small data-status>online</small></p>
        <svg class="call" viewBox="0 0 16 16" aria-hidden="true"><path d="M1.500 4h8.500v8H1.500zM10 7l4.500-2.500v7L10 9"/></svg><svg class="call" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.200 1.800 5.600 1.500l1.300 3.200-1.600 1.300a8.500 8.500 0 0 0 4.700 4.700l1.300-1.600 3.200 1.300-.3 2.400c-.1.900-.8 1.500-1.700 1.500A11.300 11.300 0 0 1 1.700 3.500c0-.9.600-1.600 1.500-1.700z"/></svg></div>
      <div class="chat"><p class="day">Today</p>
        ${messages}
      </div>
      <div class="write"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.500v11M2.500 8h11"/></svg><span data-type="${typed}" data-idle="Message">Message</span><span class="send"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M7 12V2.500M3 6.300l4-4 4 4"/></svg></span></div>
    </div>`;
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

// The Data analytics map: the cards from left to right (top to bottom on phones), the sources each
// interface reads, and what happens in each window. All words and figures live here.
// One card per department. The month is the same as on the S&OP and Business Controller maps, in thousands
// of euros: B2C 462, retail 312, B2B 549, distributors 153. Together 1,476 of 1,500.
// The sources, from left to right. Every source has its own line to Telemyr.
const SOURCES = {
  ads: 'Ads', eml: 'Email', soc: 'Social', cam: 'Campaigns',
  msg: 'Messages', ret: 'Returns', rvw: 'Reviews',
  col: 'Collection', pim: 'Product data', lif: 'Lifecycle',
  pur: 'Purchases', mak: 'Production', inb: 'Inbound freight', whs: 'Warehouses',
  ses: 'Sessions', cvr: 'CVR', ord: 'Orders',
  sts: 'Store sales', vis: 'Visitors',
  obk: 'Order book', kap: 'Key accounts', smt: 'Salesman targets',
  dor: 'Distributor orders', dst: 'Distributor stock', dso: 'Sell-out',
  rev: 'Revenue', cos: 'Costs', csh: 'Cash'
};

// The chapters: the card that opens each one, and its cards by column (top to bottom).
const CHAPTERS = [
  { hub: 'customers', columns: [['marketing'], ['service']] },
  { hub: 'products', columns: [['product'], ['supply']] },
  { hub: 'sales', columns: [['b2c'], ['shops'], ['b2b'], ['dist']] },
  { columns: [['finance']] }
];

// The interfaces, and the sources each one reads.
const FACES = {
  agent: { who: 'Analytics agent', reads: ['ord', 'ret', 'rev'] },
  dash: { who: 'Dashboards', reads: ['ads', 'cam', 'sts', 'vis'] },
  ahead: { who: 'Forecast', reads: ['ads', 'ord', 'sts', 'obk'] },
  whatsapp: { who: 'WhatsApp', reads: ['ads', 'ord'] },
  claude: { who: 'Claude', reads: ['sts', 'ord', 'obk', 'whs'] },
  codex: { who: 'Codex', reads: ['eml', 'ads', 'ord', 'sts'] },
  login: { who: 'Distributor', title: 'Distributor login', reads: ['dor', 'dst', 'dso'] }
};
const BACK = 'New definition';    // what the first interface sends back to Telemyr

const euros = n => `€${n.toLocaleString('en')}k`;
// One figure, three definitions: the team, what it counts, its own number, and its bar.
const DEFS = [['Marketing', 'Counts all orders', 489], ['B2C', 'Counts paid orders', 475], ['Finance', 'Takes out the returns', 462]];
// The last 12 months on the dashboard: what marketing spends, and what the stores sell, as bar heights in percent.
const MONTHS = [['N', 88, 86], ['D', 96, 98], ['J', 52, 70], ['F', 48, 62], ['M', 66, 68], ['A', 70, 72], ['M', 64, 74], ['J', 58, 76], ['J', 46, 72], ['A', 62, 74], ['S', 80, 80], ['O', 84, 84]];
// Sales this month, next month, and next month with 10% more ads.
const AHEAD = [['B2C', 462, 490, 514], ['Retail', 312, 330, 330], ['B2B', 549, 671, 671], ['Distributors', 153, 170, 170]];
const both = (a, b) => a === b ? `<span>${a}</span>` : `<span><span class="before">${a}</span><span class="after">${b}</span></span>`;
const tile = (a, name, b, name2) => `<p><b>${both(a, b)}</b>${both(name, name2)}</p>`;

const RIVER = 716;                // the height of the lowest line on wide screens
const WORLD = [
  `<header class="intro at" ${at(64, 232, 380)}>
    <p class="kind">Data analytics</p>
    <h1>Every team sees the same numbers.</h1>
    <p class="text">We bring every system in your business together. Our proprietary model opens them to AI and gives your team advanced analytics. Talk to it anywhere: in your messages, in our analytics engine or in your favourite LLM.</p>
    <p class="hint">Scroll<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M7 1.5v11M2.8 8.4 7 12.6l4.2-4.2"/></svg></p>
  </header>`,

  say(at(520, 223, 260), 'Who you reach.'),
  card('customers', at(520, 257, 170, 58, 16), 'right', head('people', 'Customers') + `<div class="panel">${fact('Departments', '2')}</div>`),
  card('marketing', at(790, 171, 310, 100), '', head('bars', 'Marketing')
    + `<div class="panel" data-src="ads">${list([['Meta ads', 100, '€48k'], ['Google ads', 54, '€26k'], ['TikTok ads', 21, '€10k']])}</div>`
    + row('eml', 'Email', line(4, 5, 5, 6, 6, 7), '38% read')
    + row('soc', 'Social', line(2, 3, 3, 5, 6, 8), '+6%')
    + row('cam', 'Campaigns', days([2, 3, 9, 10, 11]), '2 live')),
  card('service', at(1260, 214, 270, 72), 'narrow', head('chat', 'Customer service')
    + row('msg', 'Messages', bars(5, 4, 6, 5, 7, 6, 8), '214')
    + row('ret', 'Returns', bar(38), '46 open')
    + row('rvw', 'Reviews', bar(88), '4.4 of 5')),

  say(at(1725, 223, 280), 'What you make.'),
  card('products', at(1725, 257, 170, 58, 16), '', head('shirt', 'Products') + `<div class="panel">${fact('Departments', '2')}</div>`),
  card('product', at(1995, 165, 360, 100), '', head('shirt', 'Product')
    + `<div class="panel track" data-src="col" ${cols(4)}>${names(['Design', 'Sample', 'Approved', 'In production'])}
      ${job(4, 4, 'Work Jacket', 'Spring', 'Ships in 3 days')}${job(4, 3, 'Field Jacket', 'Spring', 'Ready to order')}${job(4, 2, 'Merino Crew Knit', 'Autumn', 'Second sample')}</div>`
    + row('pim', 'Product data', bar(100), '1,204')
    + row('lif', 'Lifecycle', bars(4, 9, 9, 7, 5, 3, 2), '3 ending')),
  card('supply', at(2505, 158, 270, 74), 'right narrow', head('ship', 'Supply Chain')
    + row('pur', 'Purchases', bars(4, 4, 6, 5, 7, 6, 8), '14 open')
    + `<div class="panel track" data-src="mak" ${cols(6)}>${job(6, 5.5, 'Work Jacket', 'Packing')}${job(6, 3.4, 'Boxy Tee', 'Finishing')}</div>`
    + `<div class="panel track" data-src="inb" ${cols(5)}>${job(5, 4, 'Tunis', 'Customs')}${job(5, 2, 'Mumbai', 'At sea')}</div>`
    + row('whs', 'Warehouses', bar(71), '42,180')),

  say(at(2970, 223, 280), 'Where you sell.'),
  card('sales', at(2970, 257, 170, 58, 16), 'right', head('branch', 'Sales') + `<div class="panel">${fact('Channels', '4')}</div>`),
  card('b2c', at(3240, 214, 270, 74, 48), 'right narrow', head('cart', 'B2C')
    + row('ses', 'Sessions', line(3, 5, 4, 7, 6, 8), '84,200')
    + row('cvr', 'CVR', line(4, 5, 4, 6, 5, 6), '3.1%')
    + row('ord', 'Orders', bars(5, 4, 5, 5, 6, 7, 8), '2,610')),
  card('shops', at(3665, 163, 310, 74, 48), 'right narrow', head('shop', 'Retail')
    + `<div class="panel track" data-src="sts"><p class="key budget"><span>Sales this month</span><span>Plan</span></p>
      ${versus('Oslo', 104, 95, 125)}${versus('Stockholm', 86, 80, 125)}${versus('Bergen', 64, 60, 125)}${versus('Berlin', 58, 65, 125)}</div>`
    + row('vis', 'Visitors', bars(5, 4, 5, 5, 6, 7, 8), '38,600')),
  card('b2b', at(4120, 214, 270, 100, 40), '', head('people', 'B2B')
    + row('obk', 'Order book', bar(78), '€1.24M')
    + row('kap', 'Key accounts', bar(75), '18 of 24')
    + row('smt', 'Salesman targets', reps(90, 70, 45, 85, 60, 40), '6 reps')),
  card('dist', at(4545, 214, 260, 64, 54), 'narrow', head('truck', 'Distributors')
    + row('dor', 'Orders', bars(4, 3, 4, 6, 5, 7, 8), '€410k')
    + row('dst', 'Stock', bar(44), '6 weeks')
    + row('dso', 'Sell-out', line(2, 4, 4, 5, 7, 7), '+6%')),

  say(at(5000, 159, 240), 'What stays.'),
  card('finance', at(5000, 193, 290, 66, 16), '', head('coin', 'Finance')
    + `<div class="panel track" data-src="rev"><p class="key budget"><span>Actual</span><span>Budget</span></p>${versus('Revenue', 1476, 1500, 1700, euros).replace('€1,476k of €1,500k', '€1,476k')}</div>`
    + `<div class="panel track" data-src="cos">${versus('Costs', 498, 495, 1700, euros).replace('€498k of €495k', '€498k')}</div>`
    + `<div class="panel" data-src="csh">${fact('Cash', '€1.9M')}</div>`),

  card('tel', at(5720, 119, 310, 100, 190), '', head('mark', 'Telemyr')
    + `<div class="core"><svg class="mark" aria-hidden="true"><use href="#mark"/></svg><p class="now">One source of truth<b>28 sources, always up to date</b></p></div>`
    + `<div class="panel">${fact('Data engine', 'One definition per figure')}${fact('Intelligence', 'Finds what changed')}${fact('Access', 'Each team sees its part')}</div>`),

  say(at(6195, 132, 240, 0, 104), 'The agent counts.', 'over'),
  win('agent', at(6195, 166, 550, 91, 14), 'app', `<div class="sop">
      <div class="panel defs">
        <p class="big">B2C sales this month</p>
        <ul>${DEFS.map(([team, what, n], i) => `<li style="--a:${n / 4.89}%;--b:${462 / 4.89}%;--i:${i}"><p><span>${team}</span>${both(`€${n}k`, '€462k')}</p><span class="muted">${both(what, 'Paid orders, without returns')}</span><i></i></li>`).join('')}</ul>
      </div>
      <div class="panel talk">
        <p data-say>${words('Three teams have three numbers. Each team counts orders in its own way.')}</p>
        <div class="offer" data-s>
          <p class="muted">Suggested definition</p>
          <p class="big">B2C sales</p>
          ${fact('Paid orders', 'Yes')}${fact('Returns', 'Taken out')}
          <div class="btns"><span class="btn line">Change</span><span class="btn ok" data-tap><span class="before">Approve</span><span class="after">Approved</span></span></div>
        </div>
        <p data-s>Now every team sees €462k.</p>
      </div>
    </div>`),

  say(at(6905, 132, 360, 0, 84), 'One view for every team.', 'over'),
  win('dash', at(6905, 166, 390, 86, 14), 'bars', `<div class="panel months dash">
      <p class="tabs"><span class="t1">Marketing</span><span>Supply</span><span>B2C</span><span class="t2" data-tap>Retail</span><span>B2B</span></p>
      <div class="tiles">${tile('€142k', 'Spent', '€312k', 'Sales')}${tile('1,840', 'New customers', '38,600', 'Visitors')}${tile('€77', 'Per customer', '6 weeks', 'Stock')}</div>
      <ol>${MONTHS.map(([t, a, b], i) => `<li><i style="--a:${a}%;--b:${b}%;--i:${i}"></i>${t}</li>`).join('')}</ol>
    </div>
    <div class="panel talk"><p data-say>${words('Three stores are over plan. Berlin is 11% under.')}</p></div>`, 'right'),

  say(at(7455, 132, 340, 0, 84), 'See next month.', 'over'),
  win('ahead', at(7455, 166, 360, 84, 14), 'app', `<div class="panel ahead">
      <p class="tabs"><span class="t1">As planned</span><span class="t2" data-tap>10% more ads</span></p>
      <p class="big">${both('€1,661k next month', '€1,685k next month')}</p>
      <p class="key"><span>This month</span><span style="--c:var(--go)">Growth</span></p>
      <ul>${AHEAD.map(([name, now, a, b]) => `<li><p><span>${name}</span>${both(`€${a}k`, `€${b}k`)}</p><div class="bar2" style="--n:${now / 7.2}%;--a:${(a - now) / 7.2}%;--b:${(b - now) / 7.2}%"><i></i><i></i></div></li>`).join('')}</ul>
    </div>
    <div class="panel talk"><p data-say>${words('10% more ads cost €8k. They bring €24k more sales.')}</p></div>`),

  say(at(7975, 132, 340, 0, 84), 'Talk to all apps directly.', 'over'),
  win('whatsapp', at(7975, 166, 340, 84, 14), 'chat', whatsapp('Which ads work best?', `<p class="msg me" data-s>Which ads work best?${stamp('09:41', true)}</p>
        <div class="msg bill" data-s>${fact('Sales for every €1', '')}${fact('Google ads', '€5.10')}${fact('Meta ads', '€3.40')}${fact('TikTok ads', '€1.90')}${fact('Best', 'Google ads').replace('class="fact"', 'class="fact sum"')}${stamp('09:41')}</div>
        <p class="msg me" data-s>Send me this every Monday.${stamp('09:42', true)}</p>
        <p class="msg" data-s>Done. You get it every Monday at 08:00.${stamp('09:42')}</p>`), 'right'),

  say(at(8485, 132, 360, 0, 74), 'Connect to Claude.', 'over'),
  win('claude', at(8485, 166, 360, 80, 14), 'code', `<div class="term">
      <p class="ask"><i>&gt;</i><span data-say>${words('Tell the team when a number moves more than 10%.')}</span></p>
      <p class="do" data-s>Read the numbers from Telemyr<small>Every store, product and account</small></p>
      <p class="do" data-s>Write the automation<small>send-alerts.ts <span class="plus">+58 lines</span></small></p>
      <p class="do" data-s>Test it<small>5 of 5 passed</small></p>
      <p class="do" data-s>Start it<small>Every hour</small></p>
      <p class="so" data-s>Done. Two numbers moved today.</p>
    </div>`),
  card('newtool', at(8935, 253, 230, 64, 40), '', head('mail', 'Alerts') + `<div class="panel">${fact('Berlin store', '−11%')}${fact('Merino Crew Knit', '+14%')}</div><div class="panel">${fact('Sent to', 'Retail, Product')}</div>`),

  say(at(9335, 132, 360, 0, 64), 'Connect to Codex.', 'over'),
  win('codex', at(9335, 166, 360, 84, 14), 'code', `<div class="panel"><p class="me" data-say>${words('Build a tool for Marketing. Show which customers buy again.')}</p>
    <div class="steps"><p data-s><span>Read the sources</span><span>4</span></p><p data-s><span>Build the page</span><span>+286 lines</span></p><p data-s><span>Run the checks</span><span>All passed</span></p></div>
    <div class="tool" data-s>
      <div class="head"><span class="big">Who buys again</span><span class="muted">In 90 days</span></div>
      <ul>
        <li><span>From stores</span><i class="left" style="--v:46%"></i><span>46%</span></li>
        <li><span>From email</span><i class="left" style="--v:41%"></i><span>41%</span></li>
        <li><span>From Google ads</span><i class="left" style="--v:28%"></i><span>28%</span></li>
        <li><span>From TikTok ads</span><i class="left" style="--v:19%"></i><span>19%</span></li>
      </ul>
      <footer>Store customers come back most.</footer>
    </div></div>`, 'right'),

  say(at(9865, 132, 340, 0, 60), 'Partners see their numbers.', 'over'),
  win('login', at(9865, 166, 340, 80, 14), 'lock', `<div class="panel shop">
      <div class="login"><p class="big">Welcome back.</p><p class="muted">Sign in to see your numbers.</p>
        <div class="field"><small>Email</small>sales@distributor.example</div><div class="field"><small>Password</small>••••••••••</div><span class="btn" data-tap="in">Sign in</span></div>
      <div class="stock"><p class="big">Hello, Nordic Trade.</p>
        <div class="offer track">${versus('Orders', 153, 170, 190)}${fact('Stock', '6 weeks')}${fact('Sell-out', '+6%')}</div>
        <div class="offer"><p class="muted">This week</p>${fact('Sold in your stores', '1,240 units').replace('class="fact"', 'class="fact sum"')}<span class="btn ok" data-tap="order"><span class="before">Share your sell-out</span><span class="after">Shared with the brand</span></span></div></div>
    </div>`)
];
const WORLD_WIDTH = 10285;       // units

// What happens in each window. c.read ticks off its sources one by one.
const PLAYS = {
  async agent(c) {
    await c.read();
    await c.say(0);
    await c.show(0, 700);
    await c.tap(0);
    c.done();
    await c.wait(1100);
    await c.show(1, 0);
  },
  async dash(c) {
    await c.read();
    await c.wait(900);
    await c.tap(0);
    c.done();
    await c.wait(1300);
    await c.say(0);
  },
  async ahead(c) {
    await c.read();
    await c.wait(900);
    await c.tap(0);
    c.done();
    await c.wait(1300);
    await c.say(0);
  },
  async whatsapp(c) {
    await c.type();
    await c.show(0, 300);
    c.set('[data-status]', 'typing…');
    await c.read();
    await c.show(1, 1700);
    c.set('[data-status]', 'online');
    await c.show(2, 500);
    c.set('[data-status]', 'typing…');
    await c.wait(900);
    await c.show(3, 0);
    c.set('[data-status]', 'online');
  },
  async claude(c) {
    await c.say(0);
    await c.read();
    await c.show(0, 700);
    await c.show(1, 900);
    await c.show(2, 800);
    await c.show(3, 700);
    await c.show(4, 300);
  },
  async codex(c) {
    await c.say(0);
    await c.read();
    await c.show(0, 700);
    await c.show(1, 900);
    await c.show(2, 700);
    await c.show(3, 0);
  },
  async login(c) {
    await c.wait(900);
    await c.tap(0);
    c.mark('in');
    await c.read();
    await c.wait(1200);
    await c.tap(1);
    c.done();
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
  const ids = Object.keys(SOURCES), faces = Object.keys(FACES);
  const maker = nodes.newtool.previousElementSibling.dataset.node;      // the window that makes the card "newtool"
  const inside = id => $$('[data-src]', nodes[id]).map(el => el.dataset.src);      // the sources in a card, top to bottom
  const columns = CHAPTERS.flatMap(c => c.columns), cardsOf = c => c.columns.flat();

  /* ---------- Lines ---------- */

  let R = 10, vw = 0, vh = 0, dpr = 1, column = false, worldW = 0, worldH = 0, travel = 0, zoom = 0;
  const wires = {};                        // name: { kind, pts, box }
  const add = (name, kind) => { wires[name] = { kind, pts: [] }; };
  for (const c of CHAPTERS) if (c.hub) for (const id of cardsOf(c)) add(`${c.hub}>${id}`, 'in');
  for (const s of ids) add(s, 'in');
  for (const f of faces) add(f, 'go');
  add('tool', 'go');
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
    // The river lies as high as the cards above it allow.
    let under = 0;
    const BED = Math.min(FOOT, columns.reduce((low, col) => { const y = Math.max(...col.map(c => B[c].b)) + 34 * u + under * GAP; under += col.flatMap(inside).length; return Math.max(low, y); }, T.b + 16 * u));
    let base = 0;
    for (const col of columns) {
      const g = col.flatMap(inside), right = Math.max(...col.map(c => B[c].r));
      g.forEach((s, j) => {
        const from = box(srcEl[s]), out = box(srcEl[s].closest('.node')).r, L = base + g.length - 1 - j;
        const x = right + 34 * u + (g.length - 1 - j) * GAP, y = BED - L * GAP, up = T.l - 40 * u - L * GAP, port = first + (n - 1 - L) * step;
        set(s, [[out, from.y], [x, from.y], [x, y], [up, y], [up, port], [T.l, port]], [14 * u, 14 * u + j * GAP, Math.min(14 * u + (n - 1 - L) * GAP, 100 * u), 14 * u]);
      });
      base += g.length;
    }
    const LOW = Math.min(FOOT, Math.max(T.b, ...faces.map(f => B[f].b)) + 30 * u + (faces.length - 2) * GAP);     // the green river, under the windows
    const F = faces.length, port = Math.min(44 * u, (T.b - T.t - 80 * u) / (F - 1));
    faces.forEach((f, i) => {
      const w = B[f], y0 = T.y + (i - (F - 1) / 2) * port, into = w.t + 18 * u;
      if (!i && Math.abs(y0 - into) < 4 * u) { set(f, [[T.r, into], [w.l, into]]); return; }      // almost level: straight
      if (!i) { const m = T.r + 95 * u; set(f, [[T.r, y0], [m, y0], [m, into], [w.l, into]]); return; }
      const k = F - 1 - i, x = T.r + 34 * u + k * GAP, y = LOW - k * GAP, up = w.l - 44 * u;
      set(f, [[T.r, y0], [x, y0], [x, y], [up, y], [up, into], [w.l, into]], [14 * u, 14 * u + (i - 1) * GAP, 26 * u, 18 * u]);
    });
    const agent = B[faces[0]];
    set('tool', [[B[maker].r, B.newtool.y], [B.newtool.l, B.newtool.y]]);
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

  // At the end the cards gather on one screen (gather.js).
  const gather = gatherCards({ stage, world, nodes, wires, chapters: CHAPTERS, faces, inside, box, lay, end, groups: END_GROUPS['data-analytics'], glyph });
  let right = 0, dirty = true;
  const measure = () => {
    if (page.hidden) return;
    R = parseFloat(getComputedStyle(map).fontSize);
    column = phone.matches;
    vw = stage.clientWidth; vh = column ? innerHeight : stage.clientHeight;
    dpr = Math.min(2, devicePixelRatio || 1);
    if (column) { world.style.width = ''; world.style.transform = ''; map.style.height = ''; dots.style.transform = ''; end.style.opacity = ''; end.classList.add('on'); end.inert = false; intro.style.opacity = ''; }
    else world.style.width = `${WORLD_WIDTH * R / 10}px`;
    worldW = world.offsetWidth; worldH = world.offsetHeight;
    // The last thing on the map stops just right of the middle.
    const last = box($('[data-last]') || nodes[faces.at(-1)]);
    travel = column ? 0 : last.x - vw * .56;
    right = last.r;
    zoom = column ? 0 : vh * 2;
    if (!column) {
      map.style.height = `${travel + zoom + vh * 1.6}px`;
      canvas.width = Math.round(canvas.clientWidth * dpr); canvas.height = Math.round(canvas.clientHeight * dpr);
    }
    column ? layDown() : layAcross();
    lines.innerHTML = column ? Object.values(wires).map(w => `<path class="${w.kind}" d="M${w.pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}"/>`).join('') : '';
    ring();
    if (column) gather.clear(); else gather.measure({ R, vw, vh, right });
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
    q = smooth((slid - travel) / zoom);
    const high = (vh - worldH) / 2, far = clamp((slid - travel) / zoom, 0, 1);
    view = gather.show(far, right - travel, high) || { z: 1, x: -s, y: Math.round(high) };
    const { z } = view;
    world.style.transform = `translate3d(${view.x}px,${view.y}px,0) scale(${z})`;
    dots.style.transform = `translate3d(${-(s % (1.965 * R))}px,0,0)`;
    end.style.opacity = smooth((far - .74) / .16); end.classList.toggle('on', far > .85); end.inert = far < .74;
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
    ctx.lineWidth = lerp(1, .8, q) / z;
    ctx.lineJoin = 'round';
    for (const w of Object.values(wires)) {
      if (w.alpha === 0) continue;
      if (w.box[2] < -x / z || w.box[0] > (vw - x) / z) continue;
      ctx.strokeStyle = w.kind === 'go' ? GO : INK;
      ctx.globalAlpha = w.alpha ?? 1;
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
    if (q >= .05) for (const f of faces) nodes[f].classList.remove('play');      // at the end every window shows how it ended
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
  const send = flowLines({ stage, world, wires, page, view: () => view, column: () => column });
  wakeCards({ nodes, faces, chapters: CHAPTERS, sources: Object.values(SOURCES), page, send });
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
