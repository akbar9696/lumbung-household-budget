// Small SVG chart builders for Lumbung. All charts are pure functions of data:
// they take plain arrays and return an <svg> string. No libraries, no network.

const PALETTE = ['#1d4d3a', '#d99a2b', '#2e7d5b', '#b3402e', '#7a9e8f', '#e8b64c', '#4a6b8a', '#c96f4a'];

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
}

// Vertical bars with a value label above each bar and a category label below.
export function columnChart(items, { height = 220, money = true } = {}) {
  const W = 640, H = height, padL = 46, padB = 26, padT = 26;
  const max = Math.max(...items.map((i) => i.value), 1);
  const slot = (W - padL - 12) / items.length;
  const bw = Math.min(64, slot * 0.62);
  const fmt = (v) => (money ? '$' + Math.round(v).toLocaleString('en-US') : Math.round(v) + '%');
  let out = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Bar chart">`;
  [0, 0.5, 1].forEach((f) => {
    const y = padT + (1 - f) * (H - padT - padB);
    out += `<line x1="${padL}" y1="${y}" x2="${W - 8}" y2="${y}" stroke="#e3dcc9" stroke-width="1"/><text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="#6b7a72">${fmt(max * f)}</text>`;
  });
  items.forEach((it, i) => {
    const x = padL + i * slot + (slot - bw) / 2;
    const bh = Math.max(2, ((H - padT - padB) * it.value) / max);
    const y = H - padB - bh;
    const color = it.color || PALETTE[i % PALETTE.length];
    out += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="4" fill="${color}"/>`;
    out += `<text x="${(x + bw / 2).toFixed(1)}" y="${(y - 7).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="700" fill="#22302a">${fmt(it.value)}</text>`;
    out += `<text x="${(x + bw / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="11" fill="#6b7a72">${esc(it.label)}</text>`;
  });
  return out + '</svg>';
}

// Donut built from stroked circles (dasharray slices). Labels sit beside each slice
// with name + dollars, so nothing is unreadable at feed size.
export function ringChart(slices, { size = 184 } = {}) {
  const r = 74, cx = 92, cy = 92, circ = 2 * Math.PI * r;
  const total = slices.reduce((s, x) => s + x.value, 0) || 1;
  let offset = 0;
  let rings = '';
  slices.forEach((s, i) => {
    const frac = s.value / total;
    const len = Math.max(0, frac * circ - 2);
    rings += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${s.color || PALETTE[i % PALETTE.length]}" stroke-width="30" stroke-dasharray="${len.toFixed(1)} ${circ.toFixed(1)}" stroke-dashoffset="${(-offset).toFixed(1)}" transform="rotate(-90 ${cx} ${cy})"/>`;
    offset += frac * circ;
  });
  const pct = Math.round((slices[0] ? slices[0].value / total : 0) * 100);
  let legend = `<div style="display:flex;flex-direction:column;gap:8px;justify-content:center">`;
  slices.forEach((s, i) => {
    const share = Math.round((s.value / total) * 100);
    legend += `<div style="display:flex;align-items:baseline;gap:8px;font-size:14px"><span style="width:12px;height:12px;border-radius:3px;background:${s.color || PALETTE[i % PALETTE.length]};display:inline-block;flex:none"></span><span>${esc(s.label)}</span><b style="margin-left:auto" class="num">$${Math.round(s.value).toLocaleString('en-US')} · ${share}%</b></div>`;
  });
  legend += '</div>';
  return `<div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap"><svg class="chart" style="width:184px;flex:none" viewBox="0 0 184 184" role="img" aria-label="Donut chart">${rings}<text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="21" font-weight="800" fill="#22302a">$${Math.round(total).toLocaleString('en-US')}</text><text x="${cx}" y="${cy + 18}" text-anchor="middle" font-size="12" fill="#6b7a72">spent in Nov</text></svg>${legend}</div>`;
}

// Grouped two-series columns (e.g. income vs spending by month).
export function pairedChart(rows, { height = 230 } = {}) {
  const W = 640, H = height, padL = 46, padB = 26, padT = 26;
  const max = Math.max(...rows.flatMap((r) => [r.a, r.b]), 1);
  const slot = (W - padL - 12) / rows.length;
  const bw = Math.min(30, slot * 0.3);
  let out = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Income versus spending">`;
  [0, 0.5, 1].forEach((f) => {
    const y = padT + (1 - f) * (H - padT - padB);
    out += `<line x1="${padL}" y1="${y}" x2="${W - 8}" y2="${y}" stroke="#e3dcc9" stroke-width="1"/><text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="#6b7a72">$${Math.round((max * f) / 1000 * 10) / 10}k</text>`;
  });
  rows.forEach((r, i) => {
    const cx = padL + i * slot + slot / 2;
    const ha = ((H - padT - padB) * r.a) / max;
    const hb = ((H - padT - padB) * r.b) / max;
    out += `<rect x="${(cx - bw - 3).toFixed(1)}" y="${(H - padB - ha).toFixed(1)}" width="${bw}" height="${ha.toFixed(1)}" rx="3" fill="#2e7d5b"/>`;
    out += `<rect x="${(cx + 3).toFixed(1)}" y="${(H - padB - hb).toFixed(1)}" width="${bw}" height="${hb.toFixed(1)}" rx="3" fill="#b3402e"/>`;
    out += `<text x="${cx.toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="11" fill="#6b7a72">${esc(r.label)}</text>`;
  });
  out += `<g font-size="12" fill="#22302a"><rect x="${padL}" y="6" width="12" height="12" rx="3" fill="#2e7d5b"/><text x="${padL + 18}" y="16">Income</text><rect x="${padL + 92}" y="6" width="12" height="12" rx="3" fill="#b3402e"/><text x="${padL + 110}" y="16">Spent</text></g>`;
  return out + '</svg>';
}
