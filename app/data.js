// Lumbung seed data — the Rivera household, November 2026 (demo figures, USD).
// Every number on the site derives from these tables; nothing is hard-coded in the views.

export const HOUSE = {
  name: 'The Rivera household',
  members: ['Maya (nurse)', 'Jordan (teacher)', 'Sofia (9)', 'Leo (6)'],
  month: 'November 2026',
  monthKey: '2026-11',
  dayOfMonth: 27,
  daysInMonth: 30,
};

export const PAYCHECKS = [
  { earner: 'Maya', job: 'Registered nurse', amount: 3850, when: '1st + 15th' },
  { earner: 'Jordan', job: 'High-school teacher', amount: 3000, when: '1st + 15th' },
];

// Buckets: planned vs spent for Nov; Oct spent for the comparison page.
export const BUCKETS = [
  { name: 'Housing', plan: 1850, spent: 1850, oct: 1850, kind: 'need' },
  { name: 'Groceries', plan: 780, spent: 742, oct: 761, kind: 'need' },
  { name: 'Utilities', plan: 310, spent: 288, oct: 296, kind: 'need' },
  { name: 'Transport', plan: 420, spent: 395, oct: 411, kind: 'need' },
  { name: 'Dining out', plan: 240, spent: 268, oct: 251, kind: 'want' },
  { name: 'Entertainment', plan: 180, spent: 193, oct: 172, kind: 'want' },
  { name: 'Kids & school', plan: 350, spent: 312, oct: 298, kind: 'need' },
  { name: 'Health', plan: 220, spent: 187, oct: 203, kind: 'need' },
  { name: 'Subscriptions', plan: 96, spent: 96, oct: 96, kind: 'want' },
  { name: 'Personal', plan: 200, spent: 164, oct: 189, kind: 'want' },
  { name: 'Giving', plan: 100, spent: 100, oct: 100, kind: 'want' },
  { name: 'Savings', plan: 800, spent: 800, oct: 800, kind: 'save' },
];

// Individual spending events, Nov 2026. Category sums equal BUCKETS spent (except Savings, a transfer).
export const MOVES = [
  { day: 1, where: 'Maple Court Apartments — rent', cat: 'Housing', amount: 1850 },
  { day: 1, where: 'Moved to emergency fund', cat: 'Savings', amount: 400 },
  { day: 2, where: 'GreenMart — weekly shop', cat: 'Groceries', amount: 186 },
  { day: 3, where: 'City Power — electric bill', cat: 'Utilities', amount: 132 },
  { day: 4, where: 'Shell — fuel', cat: 'Transport', amount: 48 },
  { day: 5, where: 'Luigi’s — family dinner', cat: 'Dining out', amount: 74 },
  { day: 6, where: 'GreenMart — weekly shop', cat: 'Groceries', amount: 164 },
  { day: 7, where: 'Pharmacy — Sofia inhaler', cat: 'Health', amount: 42 },
  { day: 8, where: 'Metro Transit — bus passes', cat: 'Transport', amount: 96 },
  { day: 9, where: 'GreenMart — weekly shop', cat: 'Groceries', amount: 171 },
  { day: 10, where: 'Cinema — movie night', cat: 'Entertainment', amount: 58 },
  { day: 11, where: 'School — Leo field trip', cat: 'Kids & school', amount: 64 },
  { day: 12, where: 'NorthNet — internet', cat: 'Utilities', amount: 79 },
  { day: 13, where: 'Shell — fuel', cat: 'Transport', amount: 52 },
  { day: 14, where: 'Sofia — dance class', cat: 'Kids & school', amount: 110 },
  { day: 15, where: 'City Water — water bill', cat: 'Utilities', amount: 48 },
  { day: 15, where: 'Moved to holiday fund', cat: 'Savings', amount: 150 },
  { day: 16, where: 'GreenMart — weekly shop', cat: 'Groceries', amount: 158 },
  { day: 17, where: 'Taco truck — lunch', cat: 'Dining out', amount: 36 },
  { day: 18, where: 'Mobile — family plan', cat: 'Utilities', amount: 29 },
  { day: 19, where: 'Bookshop — Leo birthday gift', cat: 'Kids & school', amount: 58 },
  { day: 20, where: 'Streaming bundle', cat: 'Subscriptions', amount: 96 },
  { day: 21, where: 'Bistro Verde — date night', cat: 'Dining out', amount: 92 },
  { day: 22, where: 'Dentist — Jordan checkup', cat: 'Health', amount: 145 },
  { day: 23, where: 'GreenMart — weekly shop', cat: 'Groceries', amount: 63 },
  { day: 24, where: 'Concert tickets — 2', cat: 'Entertainment', amount: 135 },
  { day: 25, where: 'Shell — fuel', cat: 'Transport', amount: 199 },
  { day: 26, where: 'Food bank — monthly gift', cat: 'Giving', amount: 100 },
  { day: 26, where: 'Dining out — pizza night', cat: 'Dining out', amount: 66 },
  { day: 27, where: 'Haircut — Maya', cat: 'Personal', amount: 48 },
  { day: 27, where: 'Kids clothes — winter coats', cat: 'Kids & school', amount: 80 },
  { day: 27, where: 'Moved to new-car fund', cat: 'Savings', amount: 250 },
  { day: 27, where: 'Pharmacy — vitamins', cat: 'Personal', amount: 116 },
];

export const BILLS = [
  { name: 'Rent', amount: 1850, due: 1, account: 'Checking', paid: true },
  { name: 'Electric — City Power', amount: 132, due: 8, account: 'Checking', paid: true },
  { name: 'Internet — NorthNet', amount: 79, due: 12, account: 'Checking', paid: true },
  { name: 'Water — City Water', amount: 48, due: 15, account: 'Checking', paid: true },
  { name: 'Mobile — family plan', amount: 29, due: 18, account: 'Checking', paid: true },
  { name: 'Car insurance', amount: 146, due: 21, account: 'Checking', paid: false },
  { name: 'Credit card — minimum', amount: 95, due: 25, account: 'Checking', paid: false },
  { name: 'Gym — family membership', amount: 35, due: 28, account: 'Checking', paid: false },
];

export const DEBTS = [
  { name: 'Credit card', balance: 2412, apr: 24.99, min: 95 },
  { name: 'Car loan', balance: 8940, apr: 7.9, min: 310 },
  { name: 'Student loan', balance: 5180, apr: 5.5, min: 120 },
];

export const GOALS = [
  { name: 'Emergency fund', saved: 3200, target: 5000, monthly: 400, note: '3 months of essentials' },
  { name: 'Family holiday', saved: 940, target: 1800, monthly: 150, note: 'Beach week, July 2027' },
  { name: 'New car', saved: 2150, target: 6000, monthly: 250, note: 'Replace the 2012 sedan' },
  { name: 'Christmas', saved: 620, target: 900, monthly: 120, note: 'Gifts + travel home' },
];

// Jun–Nov 2026 cash flow (spent excludes the savings transfer).
export const HISTORY = [
  { m: 'Jun', income: 6600, spent: 4410 },
  { m: 'Jul', income: 6850, spent: 4290 },
  { m: 'Aug', income: 6850, spent: 4520 },
  { m: 'Sep', income: 6850, spent: 4380 },
  { m: 'Oct', income: 6850, spent: 4627 },
  { m: 'Nov', income: 6850, spent: 4595 },
];

export const ACCOUNTS = [
  { name: 'Checking', balance: 4280 },
  { name: 'Savings', balance: 12400 },
  { name: 'Car (value)', balance: 14500 },
];

export const incomeTotal = () => PAYCHECKS.reduce((s, p) => s + p.amount, 0);
export const planTotal = () => BUCKETS.reduce((s, b) => s + b.plan, 0);
export const spentTotal = () => BUCKETS.reduce((s, b) => s + b.spent, 0);
export const spentExSavings = () => BUCKETS.filter((b) => b.name !== 'Savings').reduce((s, b) => s + b.spent, 0);
export const unpaidBills = () => BILLS.filter((b) => !b.paid).reduce((s, b) => s + b.amount, 0);
export const debtTotal = () => DEBTS.reduce((s, d) => s + d.balance, 0);
export const assetTotal = () => ACCOUNTS.reduce((s, a) => s + a.balance, 0);
export const usd = (n) => '$' + Math.round(n).toLocaleString('en-US');
export const usd2 = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
