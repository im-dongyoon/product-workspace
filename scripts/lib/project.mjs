// 검사·생성 스크립트가 함께 쓰는 읽기 도구. 외부 의존성 없음 (node만으로 돈다).
import fs from 'node:fs';
import path from 'node:path';

export const stripComments = (t) => t.replace(/<!--[\s\S]*?-->/g, '');
export const none = (v) => !v || v === '-' || v === '—';

export function open(rootArg) {
  const root = path.resolve(rootArg || '.');
  const rd = (p) => { try { return fs.readFileSync(path.join(root, p), 'utf8').replace(/\r\n/g, '\n'); } catch { return null; } };
  const ls = (dir) => { try { return fs.readdirSync(path.join(root, dir)).filter(f => f.endsWith('.md') && !f.startsWith('_')).sort(); } catch { return []; } };
  return { root, rd, ls };
}

export function frontmatter(text) {
  const m = (text || '').match(/^---\n([\s\S]*?)\n---/);
  const o = {};
  if (!m) return o;
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^(\w+):\s*(.*?)\s*(#.*)?$/);
    if (!kv) continue;
    let v = kv[2];
    if (/^\[.*\]$/.test(v)) v = v.slice(1, -1).split(',').map(s => s.trim()).filter(Boolean);
    o[kv[1]] = v;
  }
  return o;
}
export const body = (text) => (text || '').replace(/^---\n[\s\S]*?\n---\n?/, '');

export function tableRows(text) {
  return (text || '').split('\n').filter(l => l.trim().startsWith('|'))
    .map(l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim()))
    .filter((r, i) => i > 0 && !r.every(c => /^:?-+:?$/.test(c)));
}
// '## 제목'으로 나눈 칸. 제목 뒤 괄호 설명은 떼고 찾는다 ("기간 (appetite)" → "기간")
export function sections(text) {
  const o = {};
  for (const s of stripComments(body(text)).split(/^## /m).slice(1)) {
    const [t, ...rest] = s.split('\n');
    o[t.replace(/\s*\(.*\)\s*$/, '').trim()] = rest.join('\n').trim();
  }
  return o;
}

export function config(p) {
  const cfg = p.rd('project.config') || '';
  const get = (k) => ((cfg.match(new RegExp(`^${k}:[ \\t]*(.*?)[ \\t]*(#.*)?$`, 'm')) || [])[1] || '').replace(/^"|"$/g, '');
  return { name: get('name'), platform: get('platform') || 'app', figmaFile: get('figma_file') };
}

export function readIa(p) {
  const text = p.rd('design/ia.md');
  if (!text) return null;
  const s = sections(text);
  const nav = tableRows(s['이동 구조']).map(r => ({ where: r[0], name: r[1], first: r[3] }));
  const screens = tableRows(s['화면 목록']).map(r => ({ id: r[0], name: r[1], where: r[2], parent: r[3], kind: r[4], feature: r[5] || '', access: r[6], entry: r[7] || '' }));
  return { nav, screens, byId: new Map(screens.map(x => [x.id, x])) };
}

// ---------- 유저플로우 (Mermaid flowchart의 우리가 쓰는 부분만) ----------
const SHAPES = [
  [/^\(\[(.*?)\]\)/, 'start'], [/^\[\[(.*?)\]\]/, 'candidate'], [/^\[\/(.*?)[/\\]\]/, 'system'],
  [/^\{(.*?)\}/, 'decision'], [/^\(\((.*?)\)\)/, 'start'], [/^\[(.*?)\]/, 'box'], [/^\((.*?)\)/, 'box'],
];
const LINKS = [
  [/^(-\.+->?|==+>?|--+>?)\s*\|([^|]*)\|/, (m) => ({ op: m[1], label: m[2] })],
  [/^-\.\s+(.+?)\s+\.+->/, (m) => ({ op: '-.->', label: m[1] })],
  [/^--\s+(.+?)\s+--+>/, (m) => ({ op: '-->', label: m[1] })],
  [/^==\s+(.+?)\s+==+>/, (m) => ({ op: '==>', label: m[1] })],
  [/^(-\.+->?|==+>?|--+>?)/, (m) => ({ op: m[1], label: '' })],
];
const unq = (s) => s.trim().replace(/^"(.*)"$/, '$1').trim();

export function parseMermaid(code) {
  const nodes = new Map(); const edges = []; const unread = [];
  const readNode = (s) => {
    const m = s.match(/^([A-Za-z0-9_]+)/); if (!m) return null;
    let rest = s.slice(m[1].length); const id = m[1];
    for (const [re, shape] of SHAPES) {
      const h = rest.match(re); if (!h) continue;
      const text = unq(h[1]); const sid = (text.match(/^S-\d{3}\b/) || [])[0];
      const cand = (text.match(/^새 화면 후보:\s*(.+)$/) || [])[1];
      nodes.set(id, { id, text, kind: sid || cand ? 'screen' : shape, screen: sid || null, candidate: cand || null });
      rest = rest.slice(h[0].length); break;
    }
    if (!nodes.has(id)) nodes.set(id, { id, text: id, kind: 'box', screen: null, candidate: null, bare: true });
    return { id, rest: rest.trimStart() };
  };
  const readGroup = (s) => {
    const ids = []; let r = readNode(s); if (!r) return null; ids.push(r.id);
    while (r.rest.startsWith('&')) { r = readNode(r.rest.slice(1).trimStart()); if (!r) return null; ids.push(r.id); }
    return { ids, rest: r.rest };
  };
  for (const raw of code.split('\n')) {
    let line = raw.trim().replace(/;$/, '');
    if (!line || line.startsWith('%%') || /^(flowchart|graph|subgraph|end|direction|classDef|class|style|linkStyle)\b/.test(line)) continue;
    let left = readGroup(line);
    if (!left) { unread.push(raw.trim()); continue; }
    while (left.rest) {
      let hit = null;
      for (const [re, f] of LINKS) { const m = left.rest.match(re); if (m) { hit = { ...f(m), len: m[0].length }; break; } }
      const right = hit && readGroup(left.rest.slice(hit.len).trimStart());
      if (!right) { unread.push(raw.trim()); break; }
      for (const a of left.ids) for (const b of right.ids) edges.push({ from: a, to: b, label: unq(hit.label), dotted: hit.op.startsWith('-.') });
      left = right;
    }
  }
  return { nodes, edges, unread };
}

export function readFlows(p) {
  return p.ls('product/flows').map(file => {
    const text = p.rd(`product/flows/${file}`); const h = frontmatter(text);
    const code = [...stripComments(text).matchAll(/```mermaid\s*\n([\s\S]*?)```/g)].map(m => m[1]).join('\n');
    const memoText = sections(text)['예외 화면 메모'];
    const memos = tableRows(memoText).map(r => ({ screen: r[0], when: r[1] || '', show: r[2] || '' }));
    return { file, feature: h.feature, title: (text.match(/^# (.+)$/m) || [])[1] || file, hasMemoSection: memoText !== undefined, memos, ...parseMermaid(code) };
  });
}
// 라벨 속 누르는 것의 이름: 'OO'
export const pressName = (label) => (label.match(/['‘’]([^'‘’]+)['‘’]/) || [])[1] || null;
