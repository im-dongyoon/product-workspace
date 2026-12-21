// 와이어프레임 원본 → 그림 조각. 흑백 저해상도: 상자, 글자, 버튼까지만.
import { C, T, R, L, G, F, wrap, textW } from './draw.mjs';
import { goIds } from './source.mjs';

export const SIZES = { app: [{ suffix: '', w: 390, h: 844 }], web: [{ suffix: '', w: 1440, h: 1024 }] };
SIZES.both = [...SIZES.app, { ...SIZES.web[0], suffix: ' web' }];

const cross = (x, y, w, h) => [R(x, y, w, h, { fill: C.SOFT, stroke: C.LINE }), L([[x, y], [x + w, y + h]], { color: C.LINE }), L([[x + w, y], [x, y + h]], { color: C.LINE })];

function element(e, y, X, W, ctx) {
  const ids = goIds(e.go); const tag = ids.length ? `→ ${ids.join(' / ')}` : e.go === '이전 화면' ? '→ 이전 화면' : '';
  const tagT = (ty, color = C.MID) => tag ? [T(X + W - 12, ty, 11, tag, { right: true, color })] : [];
  const room = W - 24 - (tag ? textW(tag, 11) + 12 : 0);
  const items = []; let h = 0;
  const fit = (need, max) => { if (need > max) ctx.warn.push(`${e.kind} '${e.text}'의 글이 길어 잘리거나 겹쳐요. 글을 줄여요`); };
  const lines = (size, max, x, y0, o) => { const ls = wrap(e.text, size, max); ls.forEach((s, i) => items.push(T(x, y0 + i * size * 1.45, size, s, o))); return ls.length * size * 1.45; };
  switch (e.kind) {
    case '제목': h = lines(20, W, X, y + 20, { bold: true }) + 2; break;
    case '글': h = lines(14, W, X, y + 14, {}) + 2; break;
    case '링크': { const n = lines(14, room, X, y + 14, {}); items.push(L([[X, y + 19], [X + Math.min(room, textW(e.text, 14)), y + 19]], { color: C.INK }), ...tagT(y + 14)); h = n + 6; break; }
    case '안내': { const n = wrap(e.text, 13, W - 24).length * 13 * 1.45; items.push(R(X, y, W, Math.round(n + 20), { r: 6, stroke: C.MID, dash: true })); lines(13, W - 24, X + 12, y + 24, {}); h = n + 20; break; }
    case '입력': fit(textW(e.text, 12), W); items.push(T(X, y + 12, 12, e.text, { color: C.MID }), R(X, y + 20, W, 44, { r: 6, fill: C.WHITE, stroke: C.LINE })); h = 64; break;
    case '선택': {
      let x = X, yy = y;
      e.text.split(/\s+\/\s+/).forEach((o, i) => { fit(textW(o, 13) + 28, W); const w = Math.min(W, Math.round(textW(o, 13) + 28)); if (x + w > X + W && x > X) { x = X; yy += 44; }
        items.push(R(x, yy, w, 36, { r: 18, fill: i ? C.WHITE : C.SOFT, stroke: C.MID }), T(x + w / 2, yy + 23, 13, o, { center: true, bold: !i })); x += w + 8; });
      h = yy - y + 36; break;
    }
    case '사진': case '지도': { const ph = e.kind === '지도' ? 220 : 170; items.push(...cross(X, y, W, ph)); const s = `${e.kind}: ${e.text}`; const w = Math.round(textW(s, 12) + 16); fit(w, W); items.push(R(Math.round(X + W / 2 - w / 2), y + ph / 2 - 12, w, 24, { fill: C.WHITE }), T(X + W / 2, y + ph / 2 + 4, 12, s, { center: true }), ...tagT(y + ph - 10)); h = ph; break; }
    case '카드': fit(textW(e.text, 14), room - 72); for (let i = 0; i < e.times; i++) { const yy = y + i * 96; items.push(R(X, yy, W, 84, { r: 8, fill: C.WHITE, stroke: C.LINE }), ...cross(X + 12, yy + 12, 60, 60), T(X + 84, yy + 32, 14, wrap(e.text, 14, room - 72)[0], { bold: true }), R(X + 84, yy + 46, Math.round(W * 0.4), 8, { r: 4, fill: C.SOFT }), R(X + 84, yy + 60, Math.round(W * 0.25), 8, { r: 4, fill: C.SOFT }), ...tagT(yy + 32)); } h = e.times * 96 - 12; break;
    case '목록': fit(textW(e.text, 14), room); for (let i = 0; i < e.times; i++) { const yy = y + i * 52; items.push(T(X + 4, yy + 31, 14, wrap(e.text, 14, room)[0]), ...tagT(yy + 31), L([[X, yy + 51], [X + W, yy + 51]], { color: C.LINE })); } h = e.times * 52; break;
    case '버튼': fit(textW(e.text, 15) + 2 * (textW(tag, 11) + 24), W); items.push(R(X, y, W, 52, { r: 8, fill: C.INK }), T(X + W / 2, y + 31, 15, e.text, { center: true, bold: true, color: C.WHITE }), ...tagT(y + 31, '#D0D0D0')); h = 52; break;
    case '보조 버튼': fit(textW(e.text, 15) + 2 * (textW(tag, 11) + 24), W); items.push(R(X, y, W, 52, { r: 8, fill: C.WHITE, stroke: C.INK }), T(X + W / 2, y + 31, 15, e.text, { center: true, bold: true }), ...tagT(y + 31)); h = 52; break;
    default: throw new Error(`모르는 요소 종류: ${e.kind}`);
  }
  return { items: G(`${e.kind} ${e.text}`.trim(), items), h: Math.round(h) };
}

export function screenFrame(wf, ia, size, x = 0, y = 0) {
  const warn = [];
  const { w } = size; const web = w > 800; const meta = ia.byId.get(wf.id);
  const W = web ? 720 : w - 40, X = web ? (w - W) / 2 : 20;
  const over = /시트|모달/.test(meta.kind || '');
  const px = over && web ? X - 40 : 0, pw = over && web ? W + 80 : w;   // 시트·모달 판
  const out = []; let yy = 0;
  const tab = wf.elements.some(e => e.kind === '탭바') && ia.nav.length;
  const tabBar = (ty) => { const cell = w / ia.nav.length; return G('탭바', [R(0, ty, w, 72, { fill: C.WHITE, stroke: C.LINE }), ...ia.nav.flatMap((n, i) => { const on = n.where === meta.where; const cx = cell * (i + 0.5); return [R(Math.round(cx - 10), ty + 12, 20, 20, { r: 4, fill: on ? C.INK : C.SOFT, stroke: C.MID }), T(cx, ty + 50, 11, n.name, { center: true, bold: on }), T(cx, ty + 64, 9, `→ ${n.first}`, { center: true, color: C.MID })]; })]); };
  const bar = wf.elements.find(e => e.kind === '상단바'), acts = wf.elements.filter(e => e.kind === '상단 버튼');
  if (web && tab) { out.push(tabBar(0)); yy = 72; }
  if (!web && !over) yy = 44;   // 기기 상태 표시줄 자리
  if (bar || acts.length) {
    const it = []; const back = bar && bar.go;
    if (back) it.push(T(px + 16, yy + 34, 14, bar.go === '닫기' ? '✕ 닫기' : `← ${bar.go}`, { color: C.MID }));
    if (bar) it.push(T(px + pw / 2, yy + 34, 16, bar.text, { center: true, bold: true }));
    let rx = px + pw - 16;
    for (const a of acts) { const s = `${a.text} → ${goIds(a.go).join(' / ') || a.go}`; const aw = Math.round(textW(s, 11) + 16); it.push(R(rx - aw, yy + 14, aw, 28, { r: 14, stroke: C.MID }), T(rx - aw / 2, yy + 32, 11, s, { center: true })); rx -= aw + 8; }
    it.push(L([[px, yy + 56], [px + pw, yy + 56]], { color: C.LINE }));
    if (bar && textW(bar.text, 16) + 2 * Math.max(back ? 80 : 0, px + pw - 16 - rx + 8) > pw) warn.push(`상단바 '${bar.text}'의 글이 길어 양옆 버튼과 겹쳐요. 글을 줄여요`);
    out.push(G('상단바', it)); yy += 56;
  }
  yy += 20;
  for (const e of wf.elements) { if (['상단바', '상단 버튼', '탭바'].includes(e.kind)) continue; const r = element(e, yy, X, W, { warn }); out.push(r.items); yy += r.h + 16; }
  yy += 8;
  const need = yy + (tab && !web ? 72 : 0);
  const h = Math.max(size.h, need);
  if (tab && !web) out.push(tabBar(h - 72));
  let items = out;
  if (over) {
    const dy = web ? Math.round((h - yy) / 2) : h - yy;
    items = [R(0, 0, w, h, { fill: '#D9D9D9' }), T(w / 2, Math.max(24, dy / 2), 12, `(뒤에 ${meta.parent} 화면)`, { center: true, color: C.MID }), G(meta.kind, [R(px, dy, pw, yy, { r: 12, fill: C.WHITE, stroke: C.LINE }), ...out.map(i => shift(i, dy))])];
  }
  return { frame: F(`${wf.id}${size.suffix}`, x, y, w, h, items), h, warn, overflow: need > size.h };
}
function shift(i, dy) {
  const c = [...i];
  if (c[0] === 'r' || c[0] === 't') c[2] += dy;
  else if (c[0] === 'l' || c[0] === 'p') c[1] = c[1].map(([x, y]) => [x, y + dy]);
  else if (c[0] === 'g') c[2] = c[2].map(k => shift(k, dy));
  return c;
}

// 화면 옆 메모: 할 일(위), 예외와 확인할 것(오른쪽)
export function screenUnit(wf, ia, size, memos, x, y) {
  // 프레임 밖 글은 흰 상자 위에 둔다. 피그마 캔버스 배경이 어두워도 읽히게
  const words = []; let hy = y + 8;
  for (const s of wrap(`${wf.id}${size.suffix} ${ia.byId.get(wf.id).name}`, 20, size.w - 24)) { words.push(T(x + 12, hy + 20, 20, s, { bold: true })); hy += 28; }
  for (const s of wrap(`할 일: ${wf.action}`, 14, size.w - 24)) { words.push(T(x + 12, hy + 15, 14, s)); hy += 20; }
  const headH = hy + 6 - y; const head = [R(x, y, size.w, headH, { r: 4, fill: C.WHITE, stroke: C.LINE }), ...words];
  const top = y + Math.max(92, headH + 10); const f = screenFrame(wf, ia, size, x, top);
  const notes = []; let ny = top; const nx = x + size.w + 16;
  const note = (title, str, dash) => {
    const ts = wrap(title, 12, 192), ls = wrap(str, 12, 196); const nh = 12 + ts.length * 17 + ls.length * 17 + 8;
    notes.push(R(nx, ny, 220, nh, { r: 4, fill: dash ? C.WHITE : C.SOFT, stroke: C.LINE, dash }));
    ts.forEach((s, i) => notes.push(T(nx + 12, ny + 20 + i * 17, 12, s, { bold: true }))); ls.forEach((s, i) => notes.push(T(nx + 12, ny + 21 + (ts.length + i) * 17, 12, s))); ny += nh + 8;
  };
  for (const m of memos) note(`예외 · ${m.when}`, m.show, false);
  for (const e of wf.elements) {
    if (!e.memo.replace(/\b[A-Z]{1,2}-[F\d.-]+/g, '').trim() && !/Q-\d{3}/.test(e.memo)) continue;   // 근거 ID만 있는 메모는 레포에서만 본다
    note(`${/\[추정\]|Q-\d{3}/.test(e.memo) ? '확인' : '메모'} · ${e.text}`, e.memo, true);
  }
  return { unit: { name: `${wf.id}${size.suffix}`, box: [x, y, size.w + 236, Math.max(top + f.h, ny) - y], items: [G(`${wf.id}${size.suffix} 할 일`, head), f.frame, ...(notes.length ? [G(`${wf.id}${size.suffix} 메모`, notes)] : [])] }, h: Math.max(top + f.h, ny) - y, warn: f.warn, overflow: f.overflow };
}
