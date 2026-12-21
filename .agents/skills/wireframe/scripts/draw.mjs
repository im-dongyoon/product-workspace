// 그림 조각과 두 가지 출력(SVG, 피그마 플러그인 코드). 조각은 배열 하나로 적는다.
//   ['r',x,y,w,h,둥글기,채움,선,점선]  ['t',x,기준선y,크기,굵게,색,글]  ['l',[[x,y]…],색,점선]  ['p',[[x,y]…],채움]
//   ['g',이름,[조각…]]  ['f',이름,x,y,w,h,[조각…]]  ← f는 피그마 프레임. 안쪽 좌표는 프레임 기준
// 붙여 넣기에서 깨지기 쉬운 것(style, marker, text-anchor, foreignObject)은 쓰지 않는다.
const INK = '#222222', MID = '#8A8A8A', LINE = '#BDBDBD', SOFT = '#EFEFEF', WHITE = '#FFFFFF';
export const C = { INK, MID, LINE, SOFT, WHITE };

const cw = (ch) => ch === ' ' ? 0.27 : /[ᄀ-ᇿ　-힯豈-﫿＀-￯]/.test(ch) ? 0.93 : /[A-Z0-9→×]/.test(ch) ? 0.64 : 0.54;
export const textW = (s, size) => [...s].reduce((a, ch) => a + cw(ch), 0) * size;
export function wrap(s, size, max) {
  const lines = []; let cur = '';
  for (let w of s.split(/\s+/).filter(Boolean)) {
    if (textW(cur ? `${cur} ${w}` : w, size) <= max) { cur = cur ? `${cur} ${w}` : w; continue; }
    if (cur) lines.push(cur);
    while (textW(w, size) > max && w.length > 1) { let n = w.length; while (n > 1 && textW(w.slice(0, n), size) > max) n--; lines.push(w.slice(0, n)); w = w.slice(n); }
    cur = w;
  }
  if (cur) lines.push(cur);
  return lines.length ? lines : [''];
}
export const T = (x, y, size, str, o = {}) => ['t', o.center ? Math.round(x - textW(str, size) / 2) : o.right ? Math.round(x - textW(str, size)) : x, Math.round(y), size, o.bold ? 1 : 0, o.color || INK, str];
export const R = (x, y, w, h, o = {}) => ['r', x, y, w, h, o.r || 0, o.fill || null, o.stroke || null, o.dash ? 1 : 0];
export const L = (pts, o = {}) => ['l', pts, o.color || MID, o.dash ? 1 : 0];
export const P = (pts, fill = MID) => ['p', pts, fill];
export const G = (name, items) => ['g', name, items];
export const F = (name, x, y, w, h, items) => ['f', name, x, y, w, h, items];

const esc = (s) => String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// scope: 바깥 프레임 이름. 묶음 id 앞에 붙여 파일 안에서 겹치지 않게 한다 (S-010 상단바)
function node(i, used, scope = '') {
  const id = (name) => { const base = scope && !name.startsWith(scope) ? `${scope} ${name}` : name; let v = base, n = 2; while (used.has(v)) v = `${base} ${n++}`; used.add(v); return esc(v); };
  const pts = (a) => a.map(q => q.join(',')).join(' ');
  switch (i[0]) {
    case 'r': return `<rect x="${i[1]}" y="${i[2]}" width="${i[3]}" height="${i[4]}"${i[5] ? ` rx="${i[5]}"` : ''} fill="${i[6] || 'none'}"${i[7] ? ` stroke="${i[7]}" stroke-width="1"` : ''}${i[8] ? ' stroke-dasharray="4 4"' : ''}/>`;
    case 't': return `<text x="${i[1]}" y="${i[2]}" font-family="Noto Sans KR, sans-serif" font-size="${i[3]}" font-weight="${i[4] ? 700 : 400}" fill="${i[5]}">${esc(i[6])}</text>`;
    case 'l': return `<polyline points="${pts(i[1])}" fill="none" stroke="${i[2]}" stroke-width="1.5"${i[3] ? ' stroke-dasharray="5 5"' : ''}/>`;
    case 'p': return `<polygon points="${pts(i[1])}" fill="${i[2]}"/>`;
    case 'g': return `<g id="${id(i[1])}">\n${i[2].map(c => node(c, used, scope)).join('\n')}\n</g>`;
    case 'f': return `<g id="${id(i[1])}" transform="translate(${i[2]} ${i[3]})">\n${[R(0, 0, i[4], i[5], { fill: WHITE, stroke: LINE }), ...i[6]].map(c => node(c, used, i[1])).join('\n')}\n</g>`;
  }
}
export const svg = (w, h, items, bg, used = new Set()) => `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">\n${(bg ? [R(0, 0, w, h, { fill: bg })] : []).concat(items).map(c => node(c, used)).join('\n')}\n</svg>\n`;

// ---------- 피그마 플러그인 코드 ----------
// units: [{ name, items, box: [x,y,w,h] }]. 그릴 자리에 이미 다른 것이 있으면 이번에 그리는 것 전체를 맨 아래 빈 곳으로 옮긴다.
// name과 같은 이름의 프레임이 그 페이지에 이미 있으면 건너뛴다 (사람이 고친 것·코멘트를 덮지 않게).
const RUNTIME = `
let page = figma.root.children.find(p => p.name === PAGE);
if (!page) { page = figma.createPage(); page.name = PAGE; }
await figma.setCurrentPageAsync(page);
const fonts = await figma.listAvailableFontsAsync();
const has = (f, s) => fonts.some(x => x.fontName.family === f && x.fontName.style === s);
const FAMILY = ['Noto Sans KR', 'Pretendard', 'Inter'].find(f => has(f, 'Regular') && has(f, 'Bold'));
if (!FAMILY) throw new Error('쓸 수 있는 글꼴이 없어요');
await figma.loadFontAsync({ family: FAMILY, style: 'Regular' });
await figma.loadFontAsync({ family: FAMILY, style: 'Bold' });
const paint = (h) => h ? [{ type: 'SOLID', color: { r: parseInt(h.slice(1, 3), 16) / 255, g: parseInt(h.slice(3, 5), 16) / 255, b: parseInt(h.slice(5, 7), 16) / 255 } }] : [];
function path(pts, close) {
  const mx = Math.min(...pts.map(p => p[0])), my = Math.min(...pts.map(p => p[1]));
  const v = figma.createVector();
  v.vectorPaths = [{ windingRule: close ? 'NONZERO' : 'NONE', data: pts.map((p, i) => (i ? 'L ' : 'M ') + (p[0] - mx) + ' ' + (p[1] - my)).join(' ') + (close ? ' Z' : '') }];
  return [v, mx, my];
}
function draw(i, parent) {
  let n;
  if (i[0] === 'r') {
    n = figma.createRectangle(); parent.appendChild(n); n.resize(i[3], i[4]); n.x = i[1]; n.y = i[2]; n.cornerRadius = i[5];
    n.fills = paint(i[6]); n.strokes = paint(i[7]); if (i[8]) n.dashPattern = [4, 4];
  } else if (i[0] === 't') {
    n = figma.createText(); parent.appendChild(n); n.fontName = { family: FAMILY, style: i[4] ? 'Bold' : 'Regular' }; n.fontSize = i[3];
    n.lineHeight = { unit: 'PIXELS', value: i[3] * 1.4 }; n.characters = i[6]; n.fills = paint(i[5]); n.x = i[1]; n.y = i[2] - i[3] * 1.05;
  } else if (i[0] === 'l' || i[0] === 'p') {
    const [v, x, y] = path(i[1], i[0] === 'p'); n = v; parent.appendChild(n); n.x = x; n.y = y;
    if (i[0] === 'l') { n.fills = []; n.strokes = paint(i[2]); n.strokeWeight = 1.5; if (i[3]) n.dashPattern = [5, 5]; } else { n.fills = paint(i[2]); n.strokes = []; }
  } else if (i[0] === 'g') {
    n = figma.group(i[2].map(c => draw(c, parent)), parent); n.name = i[1];
  } else {
    n = figma.createFrame(); parent.appendChild(n); n.name = i[1]; n.resize(i[4], i[5]); n.x = i[2]; n.y = i[3];
    n.fills = paint('#FFFFFF'); n.strokes = paint('#BDBDBD'); i[6].forEach(c => draw(c, n)); frames.push({ name: i[1], id: n.id });
  }
  return n;
}
const frames = [], createdNodeIds = [], skipped = [];
const todo = UNITS.filter(u => page.children.some(c => c.name === u.name) ? (skipped.push(u.name), false) : true);
const before = page.children.map(c => [c.x, c.y, c.width, c.height]);
const hit = todo.some(u => before.some(b => u.box[0] < b[0] + b[2] && b[0] < u.box[0] + u.box[2] && u.box[1] < b[1] + b[3] && b[1] < u.box[1] + u.box[3]));
const dy = hit ? Math.ceil(Math.max(...before.map(b => b[1] + b[3])) + 200 - Math.min(...todo.map(u => u.box[1]))) : 0;
for (const u of todo) for (const i of u.items) { const n = draw(i, page); n.y += dy; createdNodeIds.push(n.id); }
return { page: page.id, frames, skipped, movedDown: dy, createdNodeIds };
`;
const LIMIT = 48000;   // use_figma의 code는 50,000자까지
export function figmaCode(pageName, units) {
  const chunks = []; let cur = [];
  const code = (us) => `// 생성물. 손으로 고치지 않는다 (build-figma.mjs)\nconst PAGE = ${JSON.stringify(pageName)};\nconst UNITS = ${JSON.stringify(us)};\n${RUNTIME}`;
  for (const u of units) {
    if (cur.length && code([...cur, u]).length > LIMIT) { chunks.push(cur); cur = []; }
    cur.push(u);
  }
  if (cur.length) chunks.push(cur);
  return chunks.map(code).map((c, i) => { if (c.length > LIMIT) throw new Error(`'${chunks[i][0].name}' 하나가 use_figma 한도(50,000자)를 넘어요. 플로우나 화면을 나눠 주세요`); return c; });
}
