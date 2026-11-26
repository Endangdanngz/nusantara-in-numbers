// Small SVG chart helpers for Nusantara in Numbers. No libraries, no network.
const NS = 'http://www.w3.org/2000/svg';

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
}

function niceMax(values) {
  const m = Math.max(...values);
  const pow = 10 ** Math.floor(Math.log10(m));
  return Math.ceil(m / pow) * pow;
}

// Line chart: points = [{label, value}], valueLabel formats a value for display.
export function lineChart(points, { width = 640, height = 260, color = '#0b5fa5', valueLabel = (v) => String(v), unit = '' } = {}) {
  const padL = 52, padR = 16, padT = 18, padB = 30;
  const max = niceMax(points.map((p) => p.value));
  const min = 0;
  const x = (i) => padL + ((width - padL - padR) * i) / (points.length - 1);
  const y = (v) => padT + ((height - padT - padB) * (max - v)) / (max - min);
  const svg = svgEl('svg', { viewBox: `0 0 ${width} ${height}`, class: 'chart', role: 'img', 'aria-label': 'Grafik garis' });
  for (let g = 0; g <= 4; g++) {
    const v = (max * g) / 4;
    const gy = y(v);
    svg.appendChild(svgEl('line', { x1: padL, y1: gy, x2: width - padR, y2: gy, stroke: '#e3e9ef', 'stroke-width': 1 }));
    const t = svgEl('text', { x: padL - 8, y: gy + 4, 'text-anchor': 'end', 'font-size': 11, fill: '#6b7a90' });
    t.textContent = valueLabel(v);
    svg.appendChild(t);
  }
  const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ');
  svg.appendChild(svgEl('path', { d: path, fill: 'none', stroke: color, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }));
  points.forEach((p, i) => {
    svg.appendChild(svgEl('circle', { cx: x(i), cy: y(p.value), r: 4, fill: color, stroke: '#fff', 'stroke-width': 1.5 }));
    const t = svgEl('text', { x: x(i), y: height - 8, 'text-anchor': 'middle', 'font-size': 11, fill: '#44536a' });
    t.textContent = p.label;
    svg.appendChild(t);
    const v = svgEl('text', { x: x(i), y: y(p.value) - 9, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 600, fill: '#14202e' });
    v.textContent = valueLabel(p.value) + unit;
    svg.appendChild(v);
  });
  return svg;
}

// Horizontal bar chart: rows = [{label, value, color?}], valueLabel formats the value.
export function barChart(rows, { width = 640, height = null, valueLabel = (v) => String(v), unit = '' } = {}) {
  const rowH = 34;
  const h = height ?? rows.length * rowH + 14;
  const max = niceMax(rows.map((r) => r.value));
  const labelW = 190, valW = 64, padR = 8;
  const svg = svgEl('svg', { viewBox: `0 0 ${width} ${h}`, class: 'chart', role: 'img', 'aria-label': 'Grafik batang' });
  rows.forEach((r, i) => {
    const y = 8 + i * rowH;
    const barW = ((width - labelW - valW - padR) * r.value) / max;
    const t = svgEl('text', { x: labelW - 10, y: y + 15, 'text-anchor': 'end', 'font-size': 12, fill: '#14202e' });
    t.textContent = r.label;
    svg.appendChild(t);
    svg.appendChild(svgEl('rect', { x: labelW, y: y + 3, width: Math.max(barW, 2), height: 16, rx: 4, fill: r.color ?? '#0b5fa5' }));
    const v = svgEl('text', { x: labelW + barW + 8, y: y + 15, 'font-size': 12, 'font-weight': 600, fill: '#14202e' });
    v.textContent = valueLabel(r.value) + unit;
    svg.appendChild(v);
  });
  return svg;
}
