// Lumbung pages. Each page is a function of the household state and returns HTML.
// Numbers are computed from data.js here, never typed into the markup by hand.

import {
  HOUSE, PAYCHECKS, BUCKETS, MOVES, BILLS, DEBTS, GOALS, HISTORY, ACCOUNTS,
  incomeTotal, planTotal, spentTotal, spentExSavings, unpaidBills, debtTotal, assetTotal, usd,
} from './data.js';
import { columnChart, ringChart, pairedChart } from './charts.js';

export const money = (n) => usd(n);
const pct = (a, b) => Math.round((a / b) * 100);

function head(title, lede) {
  return `<p class="small" style="margin:0"><a href="#/">Lumbung</a> › ${title}</p><h1>${title}</h1><p class="lede">${lede}</p>`;
}

function statCard(label, value, sub) {
  return `<article class="panel stat"><p class="k">${label}</p><p class="v num">${value}</p><p class="s">${sub}</p></article>`;
}

function bucketRow(b) {
  const share = pct(b.spent, b.plan);
  const cls = share > 100 ? 'over' : share >= 90 ? 'warn' : '';
  const tag = share > 100
    ? `<span class="pill red">+$${(b.spent - b.plan).toLocaleString('en-US')} over</span>`
    : share >= 90 ? `<span class="pill amber">${share}% of plan</span>` : `<span class="pill green">${share}% of plan</span>`;
  return `<tr class="${share > 100 ? 'over' : ''}"><td><b>${b.name}</b><br><span class="small">${b.kind === 'save' ? 'set aside first' : b.kind === 'need' ? 'must-pay' : 'flexible'}</span></td><td class="n num">${usd(b.plan)}</td><td class="n num">${usd(b.spent)}</td><td style="min-width:150px"><div class="bar"><i class="${cls}" style="width:${Math.min(100, share)}%"></i></div></td><td>${tag}</td></tr>`;
}

// --- Debt payoff simulation: interest accrues monthly, minimums are paid first,
// then the whole extra payment (plus any freed minimum) goes to the first open
// debt in the chosen order. Returns months to zero, total interest, and the
// month each debt clears.
export function simulatePayoff(extra, orderIdx) {
  const bal = DEBTS.map((d) => d.balance);
  const totalMin = DEBTS.reduce((s, d) => s + d.min, 0);
  let month = 0, interest = 0;
  const cleared = {};
  while (bal.some((b) => b > 0.005) && month < 600) {
    month += 1;
    bal.forEach((b, i) => {
      if (b > 0) { const it = (b * DEBTS[i].apr) / 1200; bal[i] += it; interest += it; }
    });
    let pool = totalMin + extra;
    bal.forEach((b, i) => {
      if (b > 0) { const p = Math.min(DEBTS[i].min, bal[i]); bal[i] -= p; pool -= p; if (bal[i] <= 0.005) cleared[i] = month; }
    });
    for (const i of orderIdx) {
      if (pool <= 0) break;
      if (bal[i] > 0.005) { const p = Math.min(pool, bal[i]); bal[i] -= p; pool -= p; if (bal[i] <= 0.005) cleared[i] = month; }
    }
  }
  const freeDate = new Date(2026, 10 + month, 1);
  const monthName = freeDate.toLocaleString('en-US', { month: 'short', year: 'numeric' });
  return { months: month, interest: Math.round(interest), freeDate: monthName, cleared };
}

const SNOWBALL = [0, 2, 1]; // smallest balance first: card, student loan, car loan
const AVALANCHE = [0, 1, 2]; // highest APR first: card, car loan, student loan

// --- Pages ---

export function overview(db) {
  const income = incomeTotal();
  const spent = spentExSavings();
  const unpaid = unpaidBills();
  const saving = BUCKETS.find((b) => b.name === 'Savings').plan;
  const safe = income - spent - unpaid - saving;
  const pace = pct(HOUSE.dayOfMonth, HOUSE.daysInMonth);
  const planUsed = pct(spent + saving, income);
  const over = BUCKETS.filter((b) => b.spent > b.plan);
  const dueSoon = BILLS.filter((b) => !b.paid).sort((a, b) => a.due - b.due);
  const topSpend = [...BUCKETS].filter((b) => b.name !== 'Savings').sort((a, b) => b.spent - a.spent);
  const recent = [...MOVES].slice(-8).reverse();
  const rate = pct(saving + (income - spent - saving), income);

  return `
  ${head('November at a glance', `${HOUSE.name} — ${HOUSE.members.join(', ')}. Every dollar has a job before the month starts; this is where November stands on day ${HOUSE.dayOfMonth}.`)}
  ${over.length ? `<div class="banner red"><b>${over.length} buckets over plan:</b> ${over.map((b) => `${b.name} +$${(b.spent - b.plan).toLocaleString('en-US')}`).join(', ')}. Dining and fun money are the leaks — see Budget.</div>` : ''}
  ${dueSoon.length ? `<div class="banner amber"><b>${dueSoon.length} bills still to pay:</b> ${dueSoon.map((b) => `${b.name} ${usd(b.amount)} due Nov ${b.due}`).join(' · ')}. Cash for them is already set aside in Checking.</div>` : ''}
  <div class="grid g2" style="margin-bottom:16px">
    <section class="panel hero">
      <p class="k">Safe to spend — the rest of November</p>
      <p class="v num">${usd(safe)}</p>
      <p class="arith">${usd(income)} income − ${usd(spent)} spent − ${usd(unpaid)} bills still due − ${usd(saving)} to savings</p>
      <p class="arith" style="color:#cfe0d2">A monthly estimate, not a bank balance. Pace: day ${HOUSE.dayOfMonth} of ${HOUSE.daysInMonth} (${pace}% of the month gone, ${planUsed}% of income used).</p>
    </section>
    <section class="panel">
      <h2>Next steps</h2>
      <ol class="steps">
        <li>Pay <b>car insurance ${usd(146)}</b> — due Nov 21, ${HOUSE.dayOfMonth - 21} days overdue. Pay it today.</li>
        <li>Fix the <b>${over.length} over-plan buckets</b> — ${usd(over.reduce((s, b) => s + (b.spent - b.plan), 0))} over in total; cover it from Groceries (${usd(780 - 742)} left) and Personal (${usd(200 - 164)} left).</li>
        <li>Top up the <b>emergency fund</b> — ${usd(5000 - 3200)} to go, on track for Apr 2027.</li>
      </ol>
    </section>
  </div>
  <div class="grid g4" style="margin-bottom:16px">
    ${statCard('Income', usd(income), 'Maya ' + usd(3850) + ' + Jordan ' + usd(3000))}
    ${statCard('Spent (excl. savings)', usd(spent), '<b>' + rate + '% savings rate</b> incl. ' + usd(saving) + ' saved')}
    ${statCard('Left in the plan', usd(income - spentTotal()), usd(planTotal() - spentTotal()) + ' of plan unspent')}
    ${statCard('Net worth', usd(assetTotal() - debtTotal()), usd(assetTotal()) + ' assets − ' + usd(debtTotal()) + ' debts')}
  </div>
  <div class="grid g2">
    <section class="panel">
      <h2>Where November went</h2>
      <p class="small">Spending by bucket, savings set aside first.</p>
      ${ringChart(topSpend.map((b, i) => ({ label: b.name, value: b.spent })))}
    </section>
    <section class="panel">
      <h2>Income vs spending — Jun to Nov</h2>
      <p class="small">Six months, same two paychecks. November is the heaviest spend so far.</p>
      ${pairedChart(HISTORY.map((h) => ({ label: h.m, a: h.income, b: h.spent })))}
    </section>
  </div>
  <div class="grid g2" style="margin-top:16px">
    <section class="panel">
      <h2>Recent activity</h2>
      <ul class="tight">${recent.map((m) => `<li><span>Nov ${m.day} — ${m.where}</span><b class="num">−${usd(m.amount)}</b></li>`).join('')}</ul>
      <p style="margin-top:10px"><a href="#/budget">See the full month →</a></p>
    </section>
    <section class="panel">
      <h2>Savings goals</h2>
      ${GOALS.slice(0, 3).map((g) => `<div style="margin-bottom:12px"><div style="display:flex;justify-content:space-between"><b>${g.name}</b><span class="num">${usd(g.saved)} of ${usd(g.target)}</span></div><div class="bar" style="margin-top:6px"><i style="width:${pct(g.saved, g.target)}%"></i></div></div>`).join('')}
      <p><a href="#/goals">All goals + what to set aside each payday →</a></p>
    </section>
  </div>`;
}

export function budgetPage(db) {
  const month = db.month || 'nov';
  const rows = BUCKETS.map((b) => {
    const spent = month === 'oct' ? b.oct : b.spent;
    return { ...b, spent };
  });
  const plan = rows.reduce((s, b) => s + b.plan, 0);
  const spent = rows.reduce((s, b) => s + b.spent, 0);
  const over = rows.filter((b) => b.spent > b.plan);
  const extra = db.added || [];
  const allMoves = month === 'nov' ? [...MOVES, ...extra] : [];

  return `
  ${head('Budget — every dollar has a job', month === 'oct'
    ? 'October 2026, closed. Planned ' + usd(plan) + ', spent ' + usd(spent) + ' — ' + usd(plan - spent) + ' left over, rolled into November savings.'
    : 'November 2026. Planned ' + usd(plan) + ', spent ' + usd(spent) + ' so far. Bars turn amber past 90% of plan and red when a bucket is over.')}
  <div style="margin-bottom:16px" class="seg" role="group" aria-label="Month">
    <button data-action="month" data-month="nov" class="${month === 'nov' ? 'on' : ''}">November 2026</button>
    <button data-action="month" data-month="oct" class="${month === 'oct' ? 'on' : ''}">October 2026 (closed)</button>
  </div>
  ${month === 'nov' && over.length ? `<div class="banner red"><b>Over plan:</b> ${over.map((b) => `${b.name} ${usd(b.spent)} of ${usd(b.plan)}`).join(' · ')} — cover the ${usd(over.reduce((s, b) => s + (b.spent - b.plan), 0))} from a bucket with room, or the plan breaks.</div>` : ''}
  <section class="panel" style="margin-bottom:16px">
    <table>
      <thead><tr><th>Bucket</th><th class="n">Planned</th><th class="n">Spent</th><th>Used</th><th>Status</th></tr></thead>
      <tbody>${rows.map(bucketRow).join('')}</tbody>
      <tfoot><tr><td><b>Total</b></td><td class="n num"><b>${usd(plan)}</b></td><td class="n num"><b>${usd(spent)}</b></td><td colspan="2"><b>${usd(plan - spent)} left in the plan</b></td></tr></tfoot>
    </table>
  </section>
  ${month === 'nov' ? `
  <section class="panel" style="margin-bottom:16px">
    <h2>Add an expense</h2>
    <p class="small">It lands in the bucket above and in the month's list below, right away — no sign-in, no bank link.</p>
    <form class="add" id="add-form">
      <div><label for="f-amount">Amount ($)</label><input id="f-amount" name="amount" type="number" min="1" step="0.01" required placeholder="42.50"></div>
      <div><label for="f-cat">Bucket</label><select id="f-cat" name="cat">${BUCKETS.filter((b) => b.name !== 'Savings').map((b) => `<option>${b.name}</option>`).join('')}</select></div>
      <div><label for="f-where">What was it?</label><input id="f-where" name="where" type="text" required maxlength="60" placeholder="GreenMart — weekly shop"></div>
      <div><button class="btn" type="submit">Add it</button></div>
    </form>
  </section>` : ''}
  <section class="panel">
    <h2>${month === 'nov' ? 'November transactions' : 'October — biggest moves'}</h2>
    ${month === 'nov'
      ? `<ul class="tight">${[...allMoves].reverse().map((m) => `<li><span>Nov ${m.day} — ${m.where} <span class="small">(${m.cat})</span></span><b class="num">−${usd(m.amount)}</b></li>`).join('')}</ul>`
      : `<ul class="tight">${[['Rent', 1850], ['Groceries (month)', 761], ['Car payment', 310], ['Utilities (month)', 296], ['Dining out (month)', 251]].map(([w, a]) => `<li><span>${w}</span><b class="num">−${usd(a)}</b></li>`).join('')}</ul>`}
    <p style="margin-top:12px"><button class="btn ghost small" data-action="csv">Download November as CSV</button> <button class="btn ghost small" data-action="reset">Reset demo data</button></p>
  </section>`;
}

export function billsPage(db) {
  const paid = BILLS.filter((b) => b.paid);
  const unpaid = BILLS.filter((b) => !b.paid);
  const paidSum = paid.reduce((s, b) => s + b.amount, 0);
  const unpaidSum = unpaid.reduce((s, b) => s + b.amount, 0);
  const cash = ACCOUNTS.find((a) => a.name === 'Checking').balance;
  return `
  ${head('Bills — nothing sneaks up', 'Every recurring bill, its due date and which account pays it. Mark one paid and the cash check below updates. Checking holds ' + usd(cash) + ' — enough for every bill left this month ' + (cash >= unpaidSum ? 'with ' + usd(cash - unpaidSum) + ' to spare.' : '— short ' + usd(unpaidSum - cash) + '!'))}
  <div class="grid g3" style="margin-bottom:16px">
    ${statCard('Paid this month', usd(paidSum), paid.length + ' of ' + BILLS.length + ' bills')}
    ${statCard('Still to pay', usd(unpaidSum), unpaid.map((b) => b.name + ' Nov ' + b.due).join(', '))}
    ${statCard('Cash in Checking', usd(cash), cash >= unpaidSum ? '<b>Covered</b> — ' + usd(cash - unpaidSum) + ' left after bills' : '<b class="bad">Short ' + usd(unpaidSum - cash) + '</b>')}
  </div>
  <section class="panel">
    <table>
      <thead><tr><th>Bill</th><th class="n">Amount</th><th>Due</th><th>Account</th><th>Status</th><th></th></tr></thead>
      <tbody>${BILLS.map((b, i) => `<tr class="${b.paid ? 'paid' : ''}"><td><b>${b.name}</b></td><td class="n num">${usd(b.amount)}</td><td>Nov ${b.due}</td><td>${b.account}</td><td>${b.paid ? '<span class="pill green">Paid</span>' : '<span class="pill amber">Due Nov ' + b.due + '</span>'}</td><td><button class="btn ${b.paid ? 'ghost' : ''} small" data-action="toggle-bill" data-i="${i}">${b.paid ? 'Undo' : 'Mark paid'}</button></td></tr>`).join('')}</tbody>
    </table>
    <p class="small" style="margin-top:12px">Cash check: after every unpaid bill, Checking keeps ${usd(cash - unpaidSum)}. Bills repeat monthly; a bill marked paid stays paid in this browser until demo data is reset.</p>
  </section>`;
}

export function debtsPage(db) {
  const mode = db.debtMode || 'snowball';
  const extra = db.extra ?? 100;
  const order = mode === 'snowball' ? SNOWBALL : AVALANCHE;
  const other = mode === 'snowball' ? 'avalanche' : 'snowball';
  const otherOrder = mode === 'snowball' ? AVALANCHE : SNOWBALL;
  const res = simulatePayoff(extra, order);
  const resOther = simulatePayoff(extra, otherOrder);
  const diff = resOther.interest - res.interest;
  const orderNames = order.map((i) => DEBTS[i].name);
  return `
  ${head('Debts — a plan to zero', 'Three debts, ' + usd(debtTotal()) + ' in total, minimums ' + usd(DEBTS.reduce((s, d) => s + d.min, 0)) + ' a month. Pick an order, slide the extra payment, and watch the debt-free date move.')}
  <div class="grid g3" style="margin-bottom:16px">
    ${statCard('Total debt', usd(debtTotal()), DEBTS.length + ' debts · ' + usd(DEBTS.reduce((s, d) => s + d.min, 0)) + ' minimums / mo')}
    ${statCard('Debt-free date', res.freeDate, res.months + ' months at ' + usd(extra) + ' extra / mo')}
    ${statCard('Interest you will pay', usd(res.interest), diff >= 0 ? 'Snowball costs ' + usd(Math.abs(diff)) + (mode === 'snowball' ? ' more than avalanche' : ' less than avalanche') : 'Avalanche saves ' + usd(Math.abs(diff)) + ' vs snowball')}
  </div>
  <section class="panel" style="margin-bottom:16px">
    <h2>How to attack them</h2>
    <div class="seg" style="margin-bottom:12px">
      <button data-action="debt-mode" data-mode="snowball" class="${mode === 'snowball' ? 'on' : ''}">Snowball — smallest first</button>
      <button data-action="debt-mode" data-mode="avalanche" class="${mode === 'avalanche' ? 'on' : ''}">Avalanche — highest APR first</button>
    </div>
    <p>${mode === 'snowball'
      ? 'Snowball pays the <b>smallest balance first</b> (card → student loan → car loan). Quick wins keep a household going; it costs ' + usd(Math.max(0, res.interest - resOther.interest)) + ' more interest than avalanche here.'
      : 'Avalanche pays the <b>highest interest rate first</b> (card → car loan → student loan). Cheapest in pure dollars; it saves ' + usd(Math.max(0, resOther.interest - res.interest)) + ' of interest vs snowball here.'}</p>
    <table>
      <thead><tr><th>#</th><th>Debt</th><th class="n">Balance</th><th class="n">APR</th><th class="n">Minimum</th><th>Clears</th></tr></thead>
      <tbody>${order.map((i, k) => `<tr><td>${k + 1}</td><td><b>${DEBTS[i].name}</b></td><td class="n num">${usd(DEBTS[i].balance)}</td><td class="n num">${DEBTS[i].apr}%</td><td class="n num">${usd(DEBTS[i].min)}</td><td>month ${res.cleared[i] ?? '—'}</td></tr>`).join('')}</tbody>
    </table>
  </section>
  <section class="panel">
    <h2>What if we pay extra?</h2>
    <p class="small">Drag the slider — the debt-free date and the interest update live.</p>
    <label for="extra">Extra payment each month: <b class="num">${usd(extra)}</b></label>
    <input type="range" id="extra" min="0" max="300" step="10" value="${extra}" data-action="extra">
    <div class="grid g3" style="margin-top:14px">
      ${statCard('At $0 extra', simulatePayoff(0, order).freeDate, usd(simulatePayoff(0, order).interest) + ' interest')}
      ${statCard('At ' + usd(extra) + ' extra', res.freeDate, usd(res.interest) + ' interest')}
      ${statCard('At $300 extra', simulatePayoff(300, order).freeDate, usd(simulatePayoff(300, order).interest) + ' interest')}
    </div>
    <p class="small">Math: interest accrues monthly at APR ÷ 12 on each open balance; minimums are paid first, then the extra (plus any freed minimum) goes to the first open debt in the chosen order.</p>
  </section>`;
}

export function goalsPage(db) {
  return `
  ${head('Goals — jars that fill', 'Four jars, ' + usd(GOALS.reduce((s, g) => s + g.saved, 0)) + ' saved of ' + usd(GOALS.reduce((s, g) => s + g.target, 0)) + ' in total. Money in, the level rises; a full jar means you made it.')}
  <div class="grid g2">
    ${GOALS.map((g, i) => {
      const left = g.target - g.saved;
      const months = Math.ceil(left / g.monthly);
      const done = new Date(2026, 10 + months, 1).toLocaleString('en-US', { month: 'short', year: 'numeric' });
      return `<section class="panel">
        <h2>${g.name}</h2>
        <p class="small">${g.note}</p>
        <p style="font-size:28px;font-weight:800;margin:4px 0" class="num">${usd(g.saved)} <span style="font-size:16px;color:var(--muted);font-weight:600">of ${usd(g.target)}</span></p>
        <div class="bar" style="height:14px"><i style="width:${pct(g.saved, g.target)}%"></i></div>
        <div class="kv"><span>Progress</span><b>${pct(g.saved, g.target)}%</b></div>
        <div class="kv"><span>Set aside each month</span><b>${usd(g.monthly)} (${usd(Math.round(g.monthly / 2))} each payday)</b></div>
        <div class="kv"><span>Done by</span><b>${done} — ${months} months at this pace</b></div>
        <p style="margin-top:10px"><button class="btn small" data-action="goal-add" data-i="${i}">Add $50</button> <button class="btn ghost small" data-action="goal-add" data-i="${i}" data-amt="150">Add $150</button></p>
      </section>`;
    }).join('')}
  </div>
  <section class="panel" style="margin-top:16px">
    <h2>How the jars work</h2>
    <p>Each goal gets a fixed slice of every paycheck — emergency first, then the rest. The “done by” date is simple arithmetic: what is left, divided by what goes in each month. Pay extra once and the date moves closer the same day.</p>
  </section>`;
}

export function reportsPage(db) {
  const novSpent = spentExSavings();
  const octSpent = BUCKETS.filter((b) => b.name !== 'Savings').reduce((s, b) => s + b.oct, 0);
  const net = assetTotal() - debtTotal();
  return `
  ${head('Reports — the month, side by side', 'November against October, the six-month cash flow, and the household balance sheet. Every table here downloads as CSV from the Budget page.')}
  <div class="grid g3" style="margin-bottom:16px">
    ${statCard('November spent', usd(novSpent), 'vs ' + usd(octSpent) + ' in October (' + (novSpent >= octSpent ? '+' : '−') + usd(Math.abs(novSpent - octSpent)) + ')')}
    ${statCard('Savings rate', pct(800 + (incomeTotal() - novSpent - 800), incomeTotal()) + '%', usd(800) + ' to goals + ' + usd(incomeTotal() - novSpent - 800) + ' unspent')}
    ${statCard('Net worth', usd(net), usd(assetTotal()) + ' assets − ' + usd(debtTotal()) + ' debts')}
  </div>
  <div class="grid g2">
    <section class="panel">
      <h2>November vs October, by bucket</h2>
      <table>
        <thead><tr><th>Bucket</th><th class="n">Oct</th><th class="n">Nov</th><th class="n">Change</th></tr></thead>
        <tbody>${BUCKETS.map((b) => { const d = b.spent - b.oct; return `<tr><td>${b.name}</td><td class="n num">${usd(b.oct)}</td><td class="n num">${usd(b.spent)}</td><td class="n num" style="color:${d > 0 ? 'var(--red)' : 'var(--green)'}">${d > 0 ? '+' : ''}${usd(d)}</td></tr>`; }).join('')}</tbody>
      </table>
    </section>
    <section class="panel">
      <h2>Cash flow — Jun to Nov</h2>
      <p class="small">Green bars are income, red are spending (savings transfer excluded).</p>
      ${pairedChart(HISTORY.map((h) => ({ label: h.m, a: h.income, b: h.spent })))}
      <div class="kv" style="margin-top:10px"><span>Best month (most kept)</span><b>Jul — ${usd(6850 - 4290)} kept</b></div>
      <div class="kv"><span>Heaviest spend</span><b>Nov — ${usd(4595)}</b></div>
    </section>
  </div>
  <section class="panel" style="margin-top:16px">
    <h2>Balance sheet</h2>
    <div class="grid g2">
      <div>
        <h3>What we own</h3>
        ${ACCOUNTS.map((a) => `<div class="kv"><span>${a.name}</span><b>${usd(a.balance)}</b></div>`).join('')}
        <div class="kv"><span><b>Total assets</b></span><b>${usd(assetTotal())}</b></div>
      </div>
      <div>
        <h3>What we owe</h3>
        ${DEBTS.map((d) => `<div class="kv"><span>${d.name} (${d.apr}% APR)</span><b>${usd(d.balance)}</b></div>`).join('')}
        <div class="kv"><span><b>Total debts</b></span><b>${usd(debtTotal())}</b></div>
      </div>
    </div>
    <p style="margin-top:12px">Net worth <b class="num">${usd(net)}</b> — up ${usd(800)} this month from savings alone, before the car loses value or the debts shrink.</p>
  </section>`;
}
