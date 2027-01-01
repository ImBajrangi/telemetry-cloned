// The business-controller example: a map that moves with the scroll. work.js opens it.
// From use-case-maps/control-v5 by source/port_map.py. root is the shadow root it is drawn in, page scrolls,
// next is the button to the next example.
(window.USE_MAPS ||= {})['business-controller'] = (root, page, next) => {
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
      <h2>Numbers everyone trusts.</h2>
      <p>12 sources. One engine. Seven ways to use it.</p>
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

// The Business Controller map: the cards from left to right (top to bottom on phones), the sources each
// interface reads, and what happens in each window. All words and figures live here.
// One month runs through all of it, in thousands of euros: revenue 1,476 of 1,500, product cost 673 of 686,
// costs 498 of 495, profit 305 of 319. Revenue by channel is the same as on the S&OP map.
// The sources, from left to right. Every source has its own line to Telemyr.
const SOURCES = {
  rev: 'Revenue', fct: 'Forecast', mar: 'Margins', pro: 'Profit',
  cos: 'Costs', sup: 'Supplier invoices', ppl: 'People',
  cap: 'Capex', ass: 'Assets', csh: 'Cash',
  rec: 'Reconciliations', clo: 'Month close'
};

// The chapters: the card that opens each one, and its cards by column (top to bottom).
const CHAPTERS = [
  { hub: 'earn', columns: [['revenue'], ['margins', 'profit']] },
  { hub: 'spend', columns: [['suppliers', 'team'], ['costs']] },
  { hub: 'own', columns: [['capex'], ['assets', 'cash']] },
  { hub: 'match', columns: [['recon'], ['close']] }
];

// The interfaces, and the sources each one reads.
const FACES = {
  control: { who: 'Business controller', reads: ['rev', 'fct', 'cos', 'pro'] },
  report: { who: 'Business reporting', reads: ['rev', 'mar', 'cos', 'pro'] },
  analytics: { who: 'Analytics', reads: ['rev', 'mar', 'cos'] },
  whatsapp: { who: 'WhatsApp', reads: ['cos', 'fct'] },
  claude: { who: 'Claude', reads: ['rec', 'csh'] },
  codex: { who: 'Codex', reads: ['cap', 'ass', 'pro'] },
  login: { who: 'Department', title: 'Department login', reads: ['cos', 'ppl', 'sup'] }
};
const BACK = 'New forecast';      // what the first interface sends back to Telemyr

const key = '<p class="key budget"><span>Actual</span><span>Budget</span></p>';
// A gap to the budget: the bar goes left or right of the line at 60%. Full width is 110k.
const gap = (name, n) => `<li class="${n > 0 ? 'up' : ''}"><span>${name}</span><i style="--l:${60 + Math.min(n, 0) / 1.1}%;--w:${Math.abs(n) / 1.1}%"></i><span>${n > 0 ? '+' : '−'}€${Math.abs(n)}k</span></li>`;
// The last 12 months: revenue and margin, as bar heights in percent.
const MONTHS = [['N', 84, 83], ['D', 88, 83], ['J', 72, 85], ['F', 66, 81], ['M', 75, 85], ['A', 76, 85], ['M', 78, 83], ['J', 74, 80], ['J', 66, 85], ['A', 72, 86], ['S', 82, 86], ['O', 76, 88]];

const RIVER = 716;                // the height of the lowest line on wide screens
const WORLD = [
  `<header class="intro at" ${at(64, 232, 380)}>
    <p class="kind">Business Controller</p>
    <h1>Numbers everyone trusts.</h1>
    <p class="text">It starts with what you earn and spend. It ends with a decision. Follow the data.</p>
    <p class="hint">Scroll<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M7 1.5v11M2.8 8.4 7 12.6l4.2-4.2"/></svg></p>
  </header>`,

  say(at(520, 257, 260), 'What you earn.'),
  card('earn', at(520, 291, 170, 52, 16), 'right', head('coin', 'Revenue') + `<div class="panel">${fact('This month', '€1,476k')}</div>`),
  card('revenue', at(790, 184, 330, 100), '', head('bars', 'Revenue vs budget')
    + `<div class="panel track" data-src="rev">${key}${versus('B2C', 462, 420, 660)}${versus('Retail', 312, 300, 660)}${versus('B2B', 549, 610, 660)}${versus('Distributors', 153, 170, 660)}</div>`
    + `<div class="panel" data-src="fct">${fact('Full year forecast', '€17.9M')}${fact('Full year budget', '€17.7M')}</div>`),
  card('margins', at(1265, 128, 270, 64), '', head('pie', 'Margins') + `<div class="panel" data-src="mar">
      ${list([['B2C', 68, '68%'], ['Retail', 64, '64%'], ['B2B', 44, '44%'], ['Distributors', 31, '31%']])}${fact('All channels', '54%')}</div>`),
  card('profit', at(1265, 357, 270, 72), '', head('coin', 'Profitability') + `<div class="panel" data-src="pro">
      ${fall([['Revenue', '€1,476k', 0, 100], ['Products', '−€673k', 54.4, 100, 'less'], ['Costs', '−€498k', 20.7, 54.4, 'less'], ['Profit', '€305k', 0, 20.7]])}</div>`),

  say(at(1730, 257, 280), 'What you spend.'),
  card('spend', at(1730, 291, 170, 58, 16), '', head('note', 'Costs') + `<div class="panel">${fact('This month', '€498k')}</div>`),
  card('costs', at(2450, 199, 330, 100), '', head('bars', 'Costs vs budget') + `<div class="panel track" data-src="cos">
      ${key}${versus('Marketing', 142, 130, 190)}${versus('Operations', 96, 100, 190)}${versus('Stores', 168, 170, 190)}${versus('Product', 52, 55, 190)}${versus('Office', 40, 40, 190)}</div>`),
  card('suppliers', at(2030, 138, 270, 66), 'right', head('note', 'Supplier invoices') + `<div class="panel track" data-src="sup" ${cols(4)}>
      ${job(4, 1, 'Photo studio', 'Received')}${job(4, 2, 'Nordic Knit Mill', 'Matched')}${job(4, 3, 'Freight', 'Approved')}${job(4, 4, 'Store rent', 'Paid')}</div>`),
  card('team', at(2030, 366, 270, 60), 'right', head('people', 'People costs') + `<div class="panel" data-src="ppl">
      ${fact('Team', '62 people')}${fact('This month', '€268k')}${fact('Budget', '€270k')}</div>`),

  say(at(2975, 257, 280), 'What you own.'),
  card('own', at(2975, 291, 170, 58, 16), 'right', head('building', 'Assets') + `<div class="panel">${fact('Value', '€1.27M')}</div>`),
  card('capex', at(3265, 199, 330, 100), '', head('building', 'Capex engine') + `<div class="panel track" data-src="cap" ${cols(4)}>
      ${names(['Asked', 'Approved', 'Ordered', 'In use'])}
      ${job(4, 1, 'Photo studio', '€26k', 'Needs approval')}${job(4, 2, 'Paris store', '€180k', 'Starts in May')}${job(4, 3, 'Scanners', '€42k', 'Arrive in 2 weeks')}${job(4, 4, 'Delivery vans', '€88k', 'Since March')}
      ${fact('Used of the year budget', '€310k of €450k')}</div>`),
  card('assets', at(3740, 142, 270, 72), '', head('box', 'Assets engine') + `<div class="panel" data-src="ass">
      ${list([['Stores', 100, '€840k'], ['Machines', 37, '€310k'], ['Computers', 14, '€120k']], 4)}${fact('Depreciation this month', '−€28k')}</div>`),
  card('cash', at(3740, 346, 270, 66), '', head('bank', 'Cash') + `<div class="panel" data-src="csh">
      ${fact('In the bank', '€1.9M')}<div class="cols past">${[100, 92, 84, 78, 70, 63, 74, 88, 96, 100].map((v, i) => `<i class="${i === 5 ? 'now' : ''}" style="--v:${v}%"></i>`).join('')}</div>${fact('Lowest in week 6', '€1.2M')}</div>`),

  say(at(4200, 257, 290), 'What must match.'),
  card('match', at(4200, 291, 170, 58, 16), '', head('match', 'Checks') + `<div class="panel">${fact('Open', '10')}</div>`),
  card('recon', at(4490, 227, 330, 100), '', head('match', 'Reconciliations') + `<div class="panel track" data-src="rec" ${cols(1)}>
      ${job(1, .97, 'Bank', '1,282 of 1,284', '2 open')}${job(1, 1, 'Card payments', '3,412 of 3,412', 'Matched')}${job(1, .9, 'Marketplaces', '612 of 620', '8 open')}${job(1, 1, 'Stock value', '3 of 3 warehouses', 'Matched')}</div>`),
  card('close', at(4965, 232, 290, 78), 'right', head('check', 'Month close') + `<div class="panel track" data-src="clo" ${cols(5)}>
      ${names(['Sales', 'Stock', 'Costs', 'Payroll', 'Report'])}
      ${job(5, 5, 'Norway', 'Closed')}${job(5, 4, 'Sweden', 'Report is open')}${job(5, 3, 'Germany', 'Payroll is open')}</div>`),

  card('tel', at(5665, 153, 310, 100, 130), '', head('mark', 'Telemyr')
    + `<div class="core"><svg class="mark" aria-hidden="true"><use href="#mark"/></svg><p class="now">One source of truth<b>12 sources, always up to date</b></p></div>`
    + `<div class="panel">${fact('Data engine', 'One definition per figure')}${fact('Intelligence', 'Finds and explains gaps')}${fact('Access', 'Each team sees its costs')}</div>`),

  say(at(6145, 141, 240, 0, 104), 'The agent checks.', 'over'),
  win('control', at(6145, 175, 550, 91, 14), 'check', `<div class="sop">
      <div class="panel gaps">
        <p class="big">Gaps to budget</p>
        <ul>${gap('B2C', 42)}${gap('Retail', 12)}${gap('B2B', -61)}${gap('Distributors', -17)}${gap('Product cost', 13)}${gap('Costs', -3)}</ul>
        <div class="fact sum"><span>Profit</span><span>−€14k</span></div>
      </div>
      <div class="panel talk">
        <p data-say>${words('B2B is €61k under budget. Two key accounts moved their orders to next month.')}</p>
        <div class="offer" data-s>
          <p class="muted">Suggested forecast</p>
          <p class="big">Move €61k to next month</p>
          ${fact('Full year', '€17.9M, as before')}
          <div class="btns"><span class="btn line">Change</span><span class="btn ok" data-tap><span class="before">Approve</span><span class="after">Approved</span></span></div>
        </div>
        <p data-s>The forecast is updated. Every report shows it now.</p>
      </div>
    </div>`),

  say(at(6855, 132, 340, 0, 84), 'Reports write themselves.', 'over'),
  win('report', at(6855, 166, 360, 86, 14), 'note', `<div class="panel talk">
      <p class="big">Monthly report</p>
      <div class="table" data-s><span>In thousands</span><span>Budget</span><span>Actual</span><span></span>
        <span>Revenue</span><span>€1,500</span><span>€1,476</span><span>−2%</span>
        <span>Product cost</span><span>€686</span><span>€673</span><span>−2%</span>
        <span>Costs</span><span>€495</span><span>€498</span><span>+1%</span>
        <span class="sum">Profit</span><span class="sum">€319</span><span class="sum">€305</span><span class="sum">−4%</span></div>
      <p data-say>${words('Profit is €14k under budget. B2B orders came late. B2C and retail are over budget.')}</p>
    </div>
    <div class="send-row"><span class="muted">Management team, 6 people</span><span class="btn ok" data-tap><span class="before">Send report</span><span class="after">Report sent</span></span></div>`, 'right'),

  say(at(7375, 134, 340, 0, 84), 'See every number.', 'over'),
  win('analytics', at(7375, 168, 400, 86, 14), 'bars', `<div class="panel months">
      <p class="tabs"><span class="t1">Revenue</span><span class="t2" data-tap>Margin</span><span>Costs</span></p>
      <p class="big"><span class="before">€1,476k this month</span><span class="after">54% margin this month</span></p>
      <p class="muted"><span class="before">11% more than last year</span><span class="after">3 points more than last year</span></p>
      <ol>${MONTHS.map(([t, a, b], i) => `<li><i style="--a:${a}%;--b:${b}%;--i:${i}"></i>${t}</li>`).join('')}</ol>
    </div>
    <div class="panel talk"><p data-say>${words('B2C sells more now. B2C has the best margin.')}</p></div>`),

  say(at(7940, 132, 340, 0, 84), 'Talk to all apps directly.', 'over'),
  win('whatsapp', at(7940, 166, 340, 84, 14), 'chat', whatsapp('Can Marketing spend €15k more this month?', `<p class="msg me" data-s>Can Marketing spend €15k more this month?${stamp('09:41', true)}</p>
        <div class="msg bill" data-s>${fact('Budget', '€130k')}${fact('Spent', '€142k')}${fact('Over budget', '€12k')}${fact('Left next month', '€46k')}${fact('This month', 'No').replace('class="fact"', 'class="fact sum"')}${stamp('09:41')}</div>
        <p class="msg me" data-s>Plan it for next month.${stamp('09:42', true)}</p>
        <p class="msg" data-s>Done. Marketing sees it in their budget.${stamp('09:42')}</p>`), 'right'),

  say(at(8450, 132, 360, 0, 74), 'Connect to Claude.', 'over'),
  win('claude', at(8450, 166, 360, 80, 14), 'code', `<div class="term">
      <p class="ask"><i>&gt;</i><span data-say>${words('Match the bank with our sales every night. Tell me what does not fit.')}</span></p>
      <p class="do" data-s>Read the bank and the sales from Telemyr<small>1,284 bank lines</small></p>
      <p class="do" data-s>Write the automation<small>match-bank.ts <span class="plus">+74 lines</span></small></p>
      <p class="do" data-s>Test it<small>6 of 6 passed</small></p>
      <p class="do" data-s>Start it<small>Every night at 02:00</small></p>
      <p class="so" data-s>Done. Two lines do not fit.</p>
    </div>`),
  card('newtool', at(8900, 249, 230, 64, 40), '', head('match', 'Nightly check') + `<div class="panel">${fact('Matched', '1,282')}${fact('Open', '2')}</div><div class="panel">${fact('Order 10391', '€86')}${fact('Card fee', '€12')}</div>`),

  say(at(9300, 132, 360, 0, 64), 'Connect to Codex.', 'over'),
  win('codex', at(9300, 166, 360, 84, 14), 'code', `<div class="panel"><p class="me" data-say>${words('Build a tool for the management team. Show how much of each store is paid back.')}</p>
    <div class="steps"><p data-s><span>Read the sources</span><span>3</span></p><p data-s><span>Build the page</span><span>+264 lines</span></p><p data-s><span>Run the checks</span><span>All passed</span></p></div>
    <div class="tool" data-s>
      <div class="head"><span class="big">Store payback</span><span class="muted">Paid back</span></div>
      <ul>
        <li><span>Oslo</span><i class="left" style="--v:96%"></i><span>96%</span></li>
        <li><span>Bergen</span><i class="left" style="--v:82%"></i><span>82%</span></li>
        <li><span>Stockholm</span><i class="left" style="--v:54%"></i><span>54%</span></li>
        <li><span>Berlin</span><i class="left" style="--v:31%"></i><span>31%</span></li>
      </ul>
      <footer>Oslo is paid back in 1 month. Berlin needs 2 more years.</footer>
    </div></div>`, 'right'),

  say(at(9830, 137, 340, 0, 60), 'Every team runs its costs.', 'over'),
  win('login', at(9830, 171, 340, 80, 14), 'lock', `<div class="panel shop">
      <div class="login"><p class="big">Welcome back.</p><p class="muted">Sign in to see the costs of your team.</p>
        <div class="field"><small>Email</small>marketing@brand.example</div><div class="field"><small>Password</small>••••••••••</div><span class="btn" data-tap="in">Sign in</span></div>
      <div class="stock"><p class="big">Hello, Marketing.</p>
        <div class="offer track">${versus('This month', 142, 130, 160)}${fact('Campaigns', '€84k')}${fact('Photos', '€31k')}${fact('Agencies', '€27k')}</div>
        <div class="offer"><p class="muted">New request</p>${fact('Spring photo shoot', '€15k').replace('class="fact"', 'class="fact sum"')}<span class="btn ok" data-tap="order"><span class="before">Ask for approval</span><span class="after">Sent to the controller</span></span></div></div>
    </div>`)
];
const WORLD_WIDTH = 10250;       // units

// What happens in each window. c.read ticks off its sources one by one.
const PLAYS = {
  async control(c) {
    await c.read();
    await c.say(0);
    await c.show(0, 700);
    await c.tap(0);
    c.done();
    await c.wait(1100);
    await c.show(1, 0);
  },
  async report(c) {
    await c.read();
    await c.show(0, 900);
    await c.say(0);
    await c.tap(0);
    c.done();
  },
  async analytics(c) {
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
  const gather = gatherCards({ stage, world, nodes, wires, chapters: CHAPTERS, faces, inside, box, lay, end, groups: END_GROUPS['business-controller'], glyph });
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
