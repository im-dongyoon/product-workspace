// 유저플로우(Mermaid + 예외 화면 메모) → 그림 조각. 위에서 아래로 층을 나눠 그린다.
import { C, T, R, L, P, G, F, wrap, textW } from './draw.mjs';
const NW = 230, MW = 200, GAPX = 50;

export function flowUnit(flow, name, x0 = 0, y0 = 0) {
  const ids = [...flow.nodes.keys()]; const out = new Map(ids.map(i => [i, []]));
  flow.edges.forEach((e, k) => out.get(e.from).push(k));
  // 1. 되돌아가는 선 찾기 (깊이 우선)
  const back = new Set(), st = new Map();
  const visit = (id) => { st.set(id, 1); for (const k of out.get(id)) { const t = flow.edges[k].to; if (st.get(t) === 1) back.add(k); else if (!st.get(t)) visit(t); } st.set(id, 2); };
  const inCount = new Map(ids.map(i => [i, 0])); flow.edges.forEach(e => inCount.set(e.to, inCount.get(e.to) + 1));
  [...ids.filter(i => !inCount.get(i)), ...ids].forEach(i => { if (!st.get(i)) visit(i); });
  // 2. 층
  const layer = new Map(ids.map(i => [i, 0]));
  for (let n = 0; n < ids.length; n++) flow.edges.forEach((e, k) => { if (!back.has(k)) layer.set(e.to, Math.max(layer.get(e.to), layer.get(e.from) + 1)); });
  // 3. 칸. 여러 층을 건너는 선은 중간 층에 빈 칸을 둔다
  const cells = new Map(); const memoDone = new Set();
  for (const id of ids) {
    const n = flow.nodes.get(id); const key = n.screen || n.candidate;
    const memos = key && !memoDone.has(key) ? flow.memos.filter(m => m.screen === key) : []; if (key) memoDone.add(key);
    const text = n.candidate ? `새 화면 후보: ${n.candidate}` : n.screen ? n.text.replace(/^S-\d{3}\s*/, '') : n.text;
    const lines = wrap(text, 14, NW - 28); const h = (n.screen ? 44 : 24) + lines.length * 20;
    const notes = memos.map(m => { const ls = wrap(m.show, 11, MW - 20); return { m, ls, h: 28 + ls.length * 16 }; });
    const nh = notes.reduce((a, b) => a + b.h + 6, 0);
    cells.set(id, { id, n, lines, h, notes, H: Math.max(h, nh), w: NW + (notes.length ? 14 + MW : 0), ax: NW / 2, layer: layer.get(id) });
  }
  const segs = []; const routes = flow.edges.map(() => []);
  flow.edges.forEach((e, k) => {
    if (back.has(k)) return;
    let prev = e.from;
    for (let l = layer.get(e.from) + 1; l < layer.get(e.to); l++) { const id = `~${k}~${l}`; cells.set(id, { id, dummy: true, w: 180, ax: 90, H: 0, h: 0, layer: l }); segs.push({ a: prev, b: id, k }); routes[k].push(segs.at(-1)); prev = id; }
    segs.push({ a: prev, b: e.to, k }); routes[k].push(segs.at(-1));
  });
  const maxOf = (n) => n > 1 ? Math.max(40, NW / (n + 1) - 14) : 170;   // 한 화면으로 선이 여럿 모이면 이름 폭을 줄인다
  const inN = new Map(); flow.edges.forEach(e => inN.set(e.to, (inN.get(e.to) || 0) + 1));
  const labelH = (l) => Math.max(0, ...flow.edges.filter((e, k) => e.label && (layer.get(e.to) === l + 1 || (!back.has(k) && layer.get(e.from) === l))).map(e => wrap(e.label, 12, maxOf(inN.get(e.to))).length * 16));
  const rows = []; for (const c of cells.values()) (rows[c.layer] ||= []).push(c);
  // 4. 줄 안 순서와 가로 위치
  const near = (c, side) => segs.filter(s => side === 'up' ? s.b === c.id : s.a === c.id).map(s => cells.get(side === 'up' ? s.a : s.b));
  const pack = (row) => { let x = 0; for (const c of row) { c.x = x; x += c.w + GAPX; } };
  rows.forEach(pack);
  const mean = (a, f) => a.reduce((s, v) => s + f(v), 0) / a.length;
  for (let it = 0; it < 8; it++) for (const row of it % 2 ? [...rows].reverse() : rows) {
    const key = new Map(row.map(c => { const nb = near(c, it % 2 ? 'down' : 'up'); return [c, nb.length ? mean(nb, v => v.x + v.ax) : c.x + c.ax]; }));
    row.sort((a, b) => key.get(a) - key.get(b)); pack(row);
  }
  for (let it = 0; it < 40; it++) for (const row of it % 2 ? [...rows].reverse() : rows) {
    row.forEach(c => { const nb = [...near(c, 'up'), ...near(c, 'down')]; if (nb.length) c.want = mean(nb, v => v.x + v.ax) - c.ax; else c.want = c.x; });
    for (let i = 0; i < row.length; i++) row[i].x = Math.max(row[i].want, i ? row[i - 1].x + row[i - 1].w + GAPX : -1e9);
    const sh = mean(row, c => c.want - c.x); row.forEach(c => { c.x += sh; });
  }
  // 마지막으로 아래에서 위로: 부모를 자식들 가운데에 맞춰 곧은 줄을 만든다
  for (const row of [...rows].reverse()) for (let i = 0; i < row.length; i++) { const nb = near(row[i], 'down'); const want = nb.length ? mean(nb, v => v.x + v.ax) - row[i].ax : row[i].x; row[i].x = Math.max(want, i ? row[i - 1].x + row[i - 1].w + GAPX : -1e9); }
  const backs = [...back]; const minX = Math.min(...[...cells.values()].map(c => c.x)); const pad = 40 + backs.length * 16;
  cells.forEach(c => { c.x = Math.round(c.x - minX + pad); });
  // 5. 세로 위치. 줄 사이 = 꺾는 자리 + 버튼 이름 자리
  const lanes = rows.map((_, l) => segs.filter(s => cells.get(s.a).layer === l).length + backs.filter(k => layer.get(flow.edges[k].from) === l || layer.get(flow.edges[k].to) - 1 === l).length);
  const head = 70; const top = head + (backs.some(k => layer.get(flow.edges[k].to) === 0) ? 90 : 0); let y = top; const rowY = [], rowB = [];
  rows.forEach((row, l) => { rowY[l] = y; rowB[l] = y + Math.max(...row.map(c => c.H)); row.forEach(c => { c.y = y; }); y = rowB[l] + 28 + lanes[l] * 9 + 46 + labelH(l); });
  const laneN = rows.map(() => 0); const laneY = (l) => l < 0 ? top - 76 : rowB[l] + 14 + 9 * laneN[l]++;
  const inOf = (id) => [...segs.filter(s => s.b === id), ...backs.filter(k => flow.edges[k].to === id).map(k => ({ b: id, a: null, k }))].sort((p, q) => (p.a ? cells.get(p.a).x : -1) - (q.a ? cells.get(q.a).x : -1));
  const outOf = (id) => [...segs.filter(s => s.a === id), ...backs.filter(k => flow.edges[k].from === id).map(k => ({ a: id, b: null, k }))].sort((p, q) => (p.b ? cells.get(p.b).x : -1) - (q.b ? cells.get(q.b).x : -1));
  const port = (id, list, k) => { const c = cells.get(id); if (c.dummy) return c.x + c.ax; const i = list.findIndex(s => s.k === k); return Math.round(c.x + NW * (i + 1) / (list.length + 1)); };
  // 같은 줄 사이에서 다른 선이 내려오는 자리와 겹치면 나가는 자리를 옆으로 비킨다
  const downX = (l, k) => [...segs.filter(s => s.k !== k && cells.get(s.a).layer === l).map(s => { const c = cells.get(s.b); return c.dummy ? c.x + c.ax : port(s.b, inOf(s.b), s.k); }), ...backs.filter(b => b !== k && layer.get(flow.edges[b].to) - 1 === l).map(b => port(flow.edges[b].to, inOf(flow.edges[b].to), b))];
  const outPort = (id, k, l) => { let x = port(id, outOf(id), k); if (cells.get(id).dummy) return x; const xs = downX(l, k); while (xs.some(v => Math.abs(v - x) < 10)) x += 14; return x; };
  const lines = [], labels = [];
  const label = (e, x, yb, max) => { if (!e.label) return; const ls = wrap(e.label, 12, max); const w = Math.round(Math.max(...ls.map(s => textW(s, 12))) + 10); const h = ls.length * 16 + 4; const yt = Math.round(yb - h); labels.push(R(Math.round(x - w / 2), yt, w, h, { fill: C.WHITE }), ...ls.map((s, i) => T(x, yt + 14 + i * 16, 12, s, { center: true, bold: true }))); };
  const arrow = (x, yy) => P([[x - 5, yy - 9], [x + 5, yy - 9], [x, yy]], C.MID);
  flow.edges.forEach((e, k) => {
    const pts = []; const b = cells.get(e.to);
    const ins = inOf(e.to); const tx = port(e.to, ins, k); const max = maxOf(ins.length);
    if (back.has(k)) {
      const a = cells.get(e.from); const lx = 16 + backs.indexOf(k) * 16; const sx = outPort(e.from, k, a.layer);
      const y1 = laneY(a.layer), y2 = laneY(b.layer - 1);
      pts.push([sx, a.y + a.h], [sx, y1], [lx, y1], [lx, y2], [tx, y2], [tx, b.y]); label(e, tx, b.y - 14, max);
    } else routes[k].forEach((s, i) => {
      const a = cells.get(s.a), c = cells.get(s.b); const sx = outPort(s.a, k, a.layer), ex = c.dummy ? c.x + c.ax : tx;
      if (!i) pts.push([sx, a.y + a.h]);
      if (Math.abs(sx - ex) > 1) { const ly = laneY(a.layer); pts.push([sx, ly], [ex, ly]); } else laneN[a.layer]++;
      pts.push([ex, c.y]);
      if (!i) label(e, ex, c.y - 14, c.dummy ? 170 : max);
    });
    lines.push(L(pts, { dash: e.dotted }), arrow(pts.at(-1)[0], pts.at(-1)[1]));
  });
  // 6. 칸 그리기
  const boxes = [];
  for (const c of cells.values()) {
    if (c.dummy) continue; const { x, y: cy, h, n } = c;
    const kind = n.candidate ? 'cand' : n.kind;
    const it = [R(x, cy, NW, h, { r: kind === 'start' ? Math.round(h / 2) : kind === 'system' ? 0 : 8, fill: kind === 'system' || kind === 'decision' ? C.SOFT : C.WHITE, stroke: kind === 'screen' ? C.INK : C.MID, dash: kind === 'cand' || kind === 'decision' })];
    let ty = cy + 26; if (n.screen) { it.push(T(x + 14, ty, 12, n.screen, { color: C.MID })); ty += 22; }
    c.lines.forEach((s, i) => it.push(n.screen ? T(x + 14, ty + i * 20, 14, s, { bold: true }) : T(x + NW / 2, ty + i * 20, 14, s, { center: true, color: kind === 'system' ? '#555555' : C.INK })));
    boxes.push(G(n.screen ? `${n.text}` : n.text, it));
    let my = cy; const notes = [];
    for (const m of c.notes) { notes.push(R(x + NW + 14, my, MW, m.h, { r: 4, fill: C.WHITE, stroke: C.LINE, dash: true }), T(x + NW + 24, my + 18, 11, `예외 · ${m.m.when}`, { bold: true }), ...m.ls.map((s, i) => T(x + NW + 24, my + 34 + i * 16, 11, s))); my += m.h + 6; }
    if (notes.length) boxes.push(G(`예외 메모 ${n.screen || n.candidate}`, notes));
  }
  const title = T(24, 36, 20, flow.title, { bold: true });
  const w = Math.max(textW(flow.title, 20) + 48, ...[...cells.values()].map(c => c.x + c.w)) + 40, h = Math.max(...rowB) + 40;
  const legend = T(24, 56, 12, '굵은 테두리: 화면 · 회색: 앱이 하는 일 · 점선 상자: 예외 메모, 조건, 정하지 않은 화면', { color: C.MID });
  const W = Math.round(Math.max(w, 24 + textW(legend[6], 12) + 24));
  return { name, w: W, h, items: [F(name, x0, y0, W, h, [title, legend, G('연결선', lines), ...(labels.length ? [G('누르는 버튼·행동', labels)] : []), ...boxes])] };
}
