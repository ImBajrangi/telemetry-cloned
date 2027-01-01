// What the end of each example shows (gather.js): four groups on the left and four on the right. The figures are the
// ones of the example itself. `from` names the cards that go into a group, `figure` stands beside its name, and
// `art` is its picture (charts.js) with the data of it.
{
  const YEAR = [.98, 1.02, .9, .84, .92, .95, .97, .93, .86, .92, 1.02, 1], UP = [.52, .55, .54, .6, .63, .68, .7, .76, .8, .88, .94, 1], DOWN = [1.02, 1.1, 1.06, 1, 1.05, 1.12, 1.08, 1.02, 1.1, 1.05, 1.02, 1];
  const CHANNELS = [['B2C', '€462k', 462, UP], ['Retail', '€312k', 312, YEAR], ['B2B', '€549k', 549, DOWN], ['Distributors', '€153k', 153, YEAR]];
  const PROFIT = [['Products', '€673k', 673], ['Costs', '€498k', 498], ['Profit', '€305k', 305, true]];
  const chat = (ask, answer) => ({ ask, answer });
  const code = (...jobs) => ({ jobs });
  window.END_GROUPS = {
    'data-analytics': {
      left: [
        { from: ['marketing', 'service'], over: 'Who you reach.', icon: 'people', name: 'Customers', figure: '€84k on ads', art: ['rings', [['Meta ads', '€48k', 1], ['Google ads', '€26k', .54], ['TikTok ads', '€10k', .21]]] },
        { from: ['product', 'supply'], over: 'What you make.', icon: 'shirt', name: 'Products', figure: '42,180 units', art: ['skyline', { names: ['1,204 styles', '14 open orders'] }] },
        { from: ['b2c', 'shops', 'b2b', 'dist'], over: 'Where you sell.', icon: 'cart', name: 'Sales', figure: '€1,476k', art: ['flow', CHANNELS] },
        { from: ['finance'], over: 'What stays.', icon: 'coin', name: 'Finance', figure: '€1,476k', art: ['split', PROFIT] }
      ],
      right: [
        { from: ['agent', 'dash', 'ahead'], over: 'One view for every team.', icon: 'app', name: 'Analytics agent', figure: 'Next month', art: ['ahead', { past: [84, 88, 72, 66, 75, 76, 78, 74, 66, 72, 82, 76], next: 86.8, now: '€1,476k', then: '€1,685k' }] },
        { from: ['whatsapp'], over: 'Talk to all apps directly.', icon: 'chat', name: 'WhatsApp', ...chat('Which ads work best?', 'Google ads. €5.10 for every €1.') },
        { from: ['claude', 'newtool', 'codex'], over: 'Connect to Claude and Codex.', icon: 'code', name: 'Claude and Codex', ...code(['Tell the team when a number moves.', 'Two numbers moved today.'], ['Show which customers buy again.', 'Store customers come back most.']) },
        { from: ['login'], over: 'Partners see their numbers.', icon: 'lock', name: 'Distributor login', figure: 'Sell-out +6%', art: ['weeks', { now: [52, 58, 55, 61, 66, 63, 70, 74, 72, 80, 84, 90], before: [50, 54, 53, 57, 62, 60, 66, 69, 69, 75, 79, 84], names: ['Orders €153k', 'Stock for 6 weeks'] }] }
      ]
    },
    sop: {
      left: [
        { from: ['pur', 'prod', 'inb'], over: 'What you make.', icon: 'factory', name: 'Supply', figure: '5 shipments', art: ['route', { stops: [['Shanghai', .42], ['Mumbai', .66], ['Izmir', .3], ['Tunis', .74], ['Porto', .5]] }] },
        { from: ['inv', 'stores'], over: 'What you have.', icon: 'box', name: 'Stock', figure: '5,900 units in stores', art: ['lasts', [['Oslo', 4], ['Stockholm', 5, 0], ['Bergen', 6, 1], ['Berlin', 9]]] },
        { from: ['dtc', 'shops', 'b2b', 'dist'], over: 'What sells.', icon: 'cart', name: 'Demand', figure: '€1,476k', art: ['flow', CHANNELS] },
        { from: ['product'], over: 'What is next.', icon: 'shirt', name: 'Product', figure: 'Next launch 2 March', art: ['lives', { names: ['3 ending', 'Today', 'Launching'] }] }
      ],
      right: [
        { from: ['sop'], over: 'The agent plans.', icon: 'app', name: 'S&amp;OP agent', figure: 'Merino Crew Knit', art: ['runs', { stock: [1260, 940, 620, 300, 0], buy: [[3, 1200], [4, 1180], [5, 860], [6, 540], [7, 220]], out: 'Out in week 4', add: 'Buy 1,200 units', names: ['Today', 'Week 8'] }] },
        { from: ['whatsapp'], over: 'Talk to all apps directly.', icon: 'chat', name: 'WhatsApp', ...chat('Are we on plan this month?', 'Almost. Sales are 2% under plan.') },
        { from: ['claude', 'newtool', 'codex'], over: 'Connect to Claude and Codex.', icon: 'code', name: 'Claude and Codex', ...code(['Send our stock to the planning tool.', 'The first stock file is there.'], ['Show the stock left at season end.', '440 units left.']) },
        { from: ['retail'], over: 'Retailers help themselves.', icon: 'lock', name: 'Retailer login', figure: '380 free to sell', art: ['sizes', [['XS', 40, .36], ['S', 90, .82], ['M', 110, 1], ['L', 90, .82], ['XL', 50, .45]]] }
      ]
    },
    crm: {
      left: [
        { from: ['stock', 'data'], over: 'What you sell.', icon: 'shirt', name: 'Products', figure: '1,204 of 1,204 clean', art: ['tidy', { names: ['Messy names', 'Clean names'] }] },
        { from: ['customers', 'pages'], over: 'Who buys.', icon: 'people', name: 'Customers', figure: '188 shops', art: ['shops', [['Key', 24], ['Growing', 86], ['New', 41], ['Quiet', 37]]] },
        { from: ['pricing', 'promos', 'quotes'], over: 'What you offer.', icon: 'tag', name: 'Offers', figure: 'Harbour Store pays €34.20', art: ['steps', [['€40.00', 'List price', 1], ['€36.00', 'Key account', .42], ['€34.20', 'Over 100 units', .16]]] },
        { from: ['wh', 'tracking', 'invoices'], over: 'What you deliver.', icon: 'truck', name: 'Orders', figure: '38 open', art: ['belt', { stops: [['Received', 19], ['Picked', 12], ['Packed', 7], ['Shipped', 14]] }] }
      ],
      right: [
        { from: ['crm'], over: 'The CRM sells.', icon: 'people', name: 'CRM', figure: '14 new shops won', art: ['funnel', [['New', 86], ['Called', 52], ['Quoted', 31], ['Won', 14]]] },
        { from: ['whatsapp'], over: 'Talk to all apps directly.', icon: 'chat', name: 'WhatsApp', ...chat('What can I offer Harbour Store?', '120 Boxy Tees for €4,104.') },
        { from: ['claude', 'newtool', 'codex'], over: 'Connect to Claude and Codex.', icon: 'code', name: 'Claude and Codex', ...code(['Make a page for the early order.', 'The first lead is in the CRM.'], ['Show the shops that went quiet.', 'Call Old Mill Store first.']) },
        { from: ['login'], over: 'Customers help themselves.', icon: 'lock', name: 'Customer login', figure: 'Order 2038', art: ['map', { names: ['Out for delivery', 'Your store'] }] }
      ]
    },
    'customer-service': {
      left: [
        { from: ['inbox', 'questions'], over: 'What they ask.', icon: 'chat', name: 'Messages', figure: '214 today', art: ['split', [['Where is my order', '38%', 38, true], ['Returns', '24%', 24], ['Sizes and care', '15%', 15], ['Broken and other', '23%', 23]]] },
        { from: ['customer', 'stores', 'delivery'], over: 'What they bought.', icon: 'box', name: 'Orders', figure: '412 on their way', art: ['arcs', { names: ['Warehouse', '1,204 orders this week'] }] },
        { from: ['returns', 'refunds', 'repairs'], over: 'What comes back.', icon: 'back', name: 'Returns', figure: '€3,860 paid back', art: ['blocks', [['Too small', '€1,930', 1930], ['Did not like it', '€1,160', 1160], ['Broken', '€770', 770]]] },
        { from: ['saved', 'guide', 'rules'], over: 'How you answer.', icon: 'note', name: 'Answers', figure: '6 languages', art: ['rings', [['Order on its way', '412', 1], ['Return label', '288', .7], ['Refund approved', '96', .23], ['We ship there', '74', .18]]] }
      ],
      right: [
        { from: ['desk'], over: 'The agent answers.', icon: 'chat', name: 'Helpdesk', figure: '153 of 214', art: ['dots', { all: 214, done: 153, names: ['Answered', 'Waiting'] }] },
        { from: ['whatsapp'], over: 'Talk to all apps directly.', icon: 'chat', name: 'WhatsApp', ...chat('Can we repair the jacket?', 'Yes, for free. It takes 5 days.') },
        { from: ['claude', 'newtool', 'codex'], over: 'Connect to Claude and Codex.', icon: 'code', name: 'Claude and Codex', ...code(['Write to customers with late parcels.', 'The first 6 customers know.'], ['Show which products come back.', 'Most Boxy Tees are too small.']) },
        { from: ['login'], over: 'Customers help themselves.', icon: 'lock', name: 'Customer login', figure: 'Jacket on hold', art: ['map', { names: ['Your home', 'Oslo store'] }] }
      ]
    },
    'business-controller': {
      left: [
        { from: ['revenue', 'margins', 'profit'], over: 'What you earn.', icon: 'coin', name: 'Revenue', figure: '€1,476k', art: ['split', PROFIT] },
        { from: ['suppliers', 'team', 'costs'], over: 'What you spend.', icon: 'note', name: 'Costs', figure: '€498k', art: ['blocks', [['Stores', '€168k', 168], ['Marketing', '€142k', 142], ['Operations', '€96k', 96], ['Product', '€52k', 52], ['Office', '€40k', 40]]] },
        { from: ['capex', 'assets', 'cash'], over: 'What you own.', icon: 'building', name: 'Assets', figure: '€1.9M in the bank', art: ['dip', { weeks: [100, 92, 84, 78, 70, 63, 74, 88, 96, 100], low: 5, label: '€1.2M in week 6', names: ['Today', 'Week 10'] }] },
        { from: ['recon', 'close'], over: 'What must match.', icon: 'match', name: 'Checks', figure: '1,282 of 1,284', art: ['match', { names: ['Bank and sales', '2 open'] }] }
      ],
      right: [
        { from: ['control', 'report', 'analytics'], over: 'The agent checks.', icon: 'check', name: 'Business controller', figure: 'Gaps to budget', art: ['gaps', [['B2C', 42], ['Retail', 12], ['B2B', -61], ['Distributors', -17]]] },
        { from: ['whatsapp'], over: 'Talk to all apps directly.', icon: 'chat', name: 'WhatsApp', ...chat('Can Marketing spend €15k more?', 'Not this month. €46k is left next month.') },
        { from: ['claude', 'newtool', 'codex'], over: 'Connect to Claude and Codex.', icon: 'code', name: 'Claude and Codex', ...code(['Match the bank with our sales.', 'Two lines do not fit.'], ['Show how each store pays back.', 'Oslo is paid back in 1 month.']) },
        { from: ['login'], over: 'Every team runs its costs.', icon: 'lock', name: 'Department login', figure: '€142k this month', art: ['spent', { days: [6, 11, 17, 24, 29, 36, 44, 49, 57, 63, 70, 78, 83, 90, 98, 104, 111, 119, 126, 133, 138, 142], plan: 130, over: 'Budget €130k', names: ['Campaigns €84k', 'Photos €31k', 'Agencies €27k'] }] }
      ]
    }
  };
}
