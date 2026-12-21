// 검사·생성 스크립트가 함께 쓰는 읽기 도구. 외부 의존성 없음 (node만으로 돈다).
import fs from 'node:fs';
import path from 'node:path';

export const stripComments = (t) => t.replace(/<!--[\s\S]*?-->/g, '');
export const none = (v) => !v || v === '-' || v === '—';
// 글자나 숫자가 있는 진짜 내용인가. 공백, '-', [추정]만 있는 칸은 빈 칸으로 본다
export const filled = (v) => /[\p{L}\p{N}]/u.test((v || '').replace(/\[(추정|미확인|사실)\]/g, ''));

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
      const text = unq(h[1]); const sid = (text.match(/^S-\d{3}(?![\w-])/) || [])[0];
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
export const pressName = (label) => { const n = ((label.match(/['‘’]([^'‘’]+)['‘’]/) || [])[1] || '').trim(); return filled(n) ? n : null; };

// ---------- 유저플로우 규칙 (P-08, P-09). 검사와 그리기가 함께 쓴다 ----------
const VAGUE = /자연스럽|자연히|알아서|저절로|자동으로\s*(이동|넘어)|(으)?로 (이동|넘어감|넘어간다|전환)$|(화면|페이지)(이|가)? (바뀜|전환됨|넘어감)$|^(다음|다음으로|이동|넘어감|넘어간다|진행|계속)$/;
const ACT = /누르|누름|눌러|고르|고름|골라|선택|켜|켬|끄|끔|밀|넘김|당기|당김|끌|입력/;   // 이름 뒤에 오는 행동
export function checkFlows(flows) {
  const found = []; const byFeature = new Map();
  for (const f of flows) {
    const add = (rule, level, msg) => found.push({ rule, level, target: f.file, msg: msg.replace(/\|/g, '¦') });
    if (byFeature.has(f.feature)) add('P-08', 'error', `${f.feature}의 플로우가 이미 ${byFeature.get(f.feature)}에 있어요. 기능 하나에 플로우 파일 하나만 둬요`); else byFeature.set(f.feature, f.file);
    if (!f.edges.length) add('P-08', 'error', 'Mermaid 플로우에서 연결선을 찾지 못했어요');
    for (const l of f.unread) add('P-08', 'error', `읽지 못한 줄이 있어요: ${l}`);
    for (const n of f.nodes.values()) {
      const has = (k) => f.edges.some(e => e[k] === n.id);
      if (n.bare) add('P-08', 'error', `노드 ${n.id}에 이름이 없어요`);
      else if (n.kind === 'box' || n.kind === 'candidate' || (n.kind !== 'screen' && /화면$/.test(n.text)) || (n.kind === 'start' && has('from') && has('to')))
        add('P-08', 'error', `'${n.text}': 화면인지 알 수 없어요. 화면은 [S-000 이름], IA에 없으면 [[새 화면 후보: 이름]], 앱이 하는 일은 [/이름/], 조건은 {이름}으로 적어요`);
      else if (!filled(n.text)) add('P-08', 'error', `노드 ${n.id}의 이름이 비어 있어요`);
    }
    for (const e of f.edges) {
      const a = f.nodes.get(e.from), b = f.nodes.get(e.to); const at = `${a.text} → ${b.text}`; const label = filled(e.label) ? e.label.trim() : '';
      if (label && VAGUE.test(label)) { add('P-08', 'error', `${at}: '${label}'로는 무엇을 누르는지 알 수 없어요`); continue; }
      if (a.kind === 'screen') {
        if (e.dotted) { if (!/Q-\d{3}(?!\d)/.test(label)) add('P-08', 'error', `${at}: 점선(정하지 않은 연결)에는 질문 번호를 적어요`); }
        else if (!label) add('P-08', 'error', `${at}: 연결선에 누르는 버튼·행동 이름이 없어요`);
        else if (!pressName(label)) add('P-08', 'error', `${at}: 누르는 것의 이름을 작은따옴표로 적어요. 예: '완료' 누름 (지금: ${label})`);
        else if (!ACT.test(label.replace(/['‘’][^'‘’]+['‘’]/g, ''))) add('P-08', 'error', `${at}: 이름 뒤에 행동을 적어요. 예: '완료' 누름 (지금: ${label})`);
      } else if (!label && (a.kind === 'decision' || (a.kind !== 'start' && f.edges.filter(x => x.from === e.from).length > 1))) add('P-08', 'error', `${at}: 갈라지는 선에 조건이 없어요`);
    }
    if (!f.memos.length) { add('P-09', 'error', "'예외 화면 메모' 표가 없거나 비어 있어요"); continue; }
    const names = new Set([...f.nodes.values()].map(n => n.screen || n.candidate).filter(Boolean));
    for (const m of f.memos) {
      if (!names.has(m.screen)) add('P-09', 'error', `예외 메모의 화면 '${m.screen}'이 플로우에 없어요`);
      if (!filled(m.when) || !filled(m.show)) add('P-09', 'error', `${m.screen} 예외 메모의 상황 또는 보여 줄 것이 비어 있어요`);
    }
    for (const k of ['입력 실수', '결과 없음', '서버 오류']) if (!f.memos.some(m => m.when.includes(k))) add('P-09', 'warn', `'${k}' 메모가 없어요. 이 흐름에 정말 없는지 한 번 더 봐요`);
  }
  return found;
}
