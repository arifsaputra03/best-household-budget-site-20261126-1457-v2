// Hearthhold charts: hand-rolled SVG, no library. Each builder takes plain
// numbers and returns an SVG string the view drops into the page.

function polar(cx, cy, radius, angleDeg) {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + radius * Math.cos(a), cy + radius * Math.sin(a)];
}

function arcPath(cx, cy, radius, startAngle, endAngle) {
  const [sx, sy] = polar(cx, cy, radius, startAngle);
  const [ex, ey] = polar(cx, cy, radius, endAngle);
  const large = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${sx.toFixed(2)} ${sy.toFixed(2)} A ${radius} ${radius} 0 ${large} 1 ${ex.toFixed(2)} ${ey.toFixed(2)}`;
}

// A donut of spending by category. Zero-value slices are skipped so a
// category with no spending leaves no sliver.
export function donutChart(slices, size = 220) {
  const total = slices.reduce((s, x) => s + x.value, 0);
  const cx = size / 2;
  const cy = size / 2;
  const radius = size / 2 - 14;
  const thickness = 34;
  if (total <= 0) {
    return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="No spending yet"><circle cx="${cx}" cy="${cy}" r="${radius - thickness / 2}" fill="none" stroke="#e7dfd2" stroke-width="${thickness}"/></svg>`;
  }
  let angle = 0;
  const paths = slices
    .filter((x) => x.value > 0)
    .map((x) => {
      const sweep = (x.value / total) * 360;
      const d = arcPath(cx, cy, radius - thickness / 2, angle, angle + Math.max(sweep - 1.5, 0.5));
      angle += sweep;
      return `<path d="${d}" fill="none" stroke="${x.color}" stroke-width="${thickness}" stroke-linecap="butt"><title>${x.label}: $${x.value.toFixed(2)}</title></path>`;
    })
    .join('');
  return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category">${paths}<text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-center-big">$${total.toLocaleString('en-US', { maximumFractionDigits: 0 })}</text><text x="${cx}" y="${cy + 18}" text-anchor="middle" class="donut-center-small">spent in November</text></svg>`;
}

// A ring gauge: a thin arc filled to `value` (0–100) with a label in the middle.
export function ringGauge(value, label, size = 170) {
  const cx = size / 2;
  const cy = size / 2;
  const radius = size / 2 - 12;
  const thickness = 16;
  const sweep = Math.max(0, Math.min(100, value)) * 3.6;
  const filled = sweep > 0 ? arcPath(cx, cy, radius, 0, Math.max(sweep, 0.5)) : '';
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" class="ring-svg" role="img" aria-label="${label}: ${value} out of 100"><circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="#e7dfd2" stroke-width="${thickness}"/>${filled ? `<path d="${filled}" fill="none" stroke="#2e6f5e" stroke-width="${thickness}" stroke-linecap="round"/>` : ''}<text x="${cx}" y="${cy + 2}" text-anchor="middle" class="ring-big">${Math.round(value)}%</text><text x="${cx}" y="${cy + 22}" text-anchor="middle" class="ring-small">${label}</text></svg>`;
}

// Grouped bars: income beside spending for each month. `months` is an array
// of { month, income, spent }; the tallest bar sets the scale.
export function groupedBarChart(months, width = 640, height = 300) {
  const padLeft = 56;
  const padBottom = 30;
  const padTop = 16;
  const plotW = width - padLeft - 16;
  const plotH = height - padTop - padBottom;
  const max = Math.max(...months.map((m) => Math.max(m.income, m.spent)), 1);
  const niceMax = Math.ceil(max / 2000) * 2000;
  const groupW = plotW / months.length;
  const barW = Math.min(30, (groupW - 18) / 2);
  const y = (v) => padTop + plotH - (v / niceMax) * plotH;

  const grid = [0, 0.25, 0.5, 0.75, 1]
    .map((f) => {
      const gy = padTop + plotH * (1 - f);
      const val = niceMax * f;
      return `<line x1="${padLeft}" y1="${gy}" x2="${width - 16}" y2="${gy}" class="grid-line"/><text x="${padLeft - 8}" y="${gy + 4}" text-anchor="end" class="axis-label">$${(val / 1000).toFixed(0)}k</text>`;
    })
    .join('');

  const bars = months
    .map((m, i) => {
      const gx = padLeft + i * groupW + groupW / 2;
      const ih = plotH - (y(m.income) - padTop);
      const sh = plotH - (y(m.spent) - padTop);
      return `<rect x="${(gx - barW - 2).toFixed(1)}" y="${y(m.income).toFixed(1)}" width="${barW}" height="${Math.max(ih, 0).toFixed(1)}" rx="3" fill="#2e6f5e"><title>${m.label} income: $${m.income.toLocaleString('en-US')}</title></rect><rect x="${(gx + 2).toFixed(1)}" y="${y(m.spent).toFixed(1)}" width="${barW}" height="${Math.max(sh, 0).toFixed(1)}" rx="3" fill="#c65d3b"><title>${m.label} spending: $${m.spent.toLocaleString('en-US')}</title></rect><text x="${gx.toFixed(1)}" y="${height - 10}" text-anchor="middle" class="axis-label">${m.month}</text>`;
    })
    .join('');

  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Income versus spending, June to November 2026">${grid}${bars}</svg>`;
}

// A thin horizontal progress bar: `value` against `max`, with an over state
// that turns the fill terracotta once the limit is passed.
export function progressBar(value, max, over = false) {
  const ratio = max > 0 ? Math.min(value / max, 1) : 0;
  const cls = over ? 'bar-fill over' : 'bar-fill';
  return `<div class="bar-track" role="progressbar" aria-valuenow="${Math.round(ratio * 100)}" aria-valuemin="0" aria-valuemax="100"><div class="${cls}" style="width:${(ratio * 100).toFixed(1)}%"></div></div>`;
}

// A compact sparkline of monthly spending, drawn as a stepped line so the
// Reports page can show the trend at a glance beside the totals.
export function sparkline(values, width = 220, height = 48) {
  if (values.length < 2) return '';
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const span = max - min || 1;
  const stepX = width / (values.length - 1);
  const point = (v, i) => `${(i * stepX).toFixed(1)},${(height - 4 - ((v - min) / span) * (height - 8)).toFixed(1)}`;
  const pts = values.map(point).join(' ');
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Spending trend"><polyline points="${pts}" fill="none" stroke="#c65d3b" stroke-width="2" stroke-linejoin="round"/>${values.map((v, i) => `<circle cx="${(i * stepX).toFixed(1)}" cy="${(height - 4 - ((v - min) / span) * (height - 8)).toFixed(1)}" r="3" fill="#c65d3b"/>`).join('')}</svg>`;
}
