#!/usr/bin/env node
// 와이어프레임 원본 검사. 사용: node check-wireframe.mjs [프로젝트 루트]
// 읽는 파일: design/wireframes/*.md, design/ia.md, product/features·flows, design/figma-links.md. 오류가 있으면 종료 코드 1.
import path from 'node:path';
import { open, config, readIa, readFlows, frontmatter, none, filled, pressName } from '../../../../scripts/lib/project.mjs';
import { readWireframes, readLinks, goIds, KINDS, MUST_GO, CAN_GO, STAY, WORDS } from './source.mjs';

const p = open(process.argv[2]); const ia = readIa(p);
if (!ia) { console.log('# 와이어프레임 검사\n\n`design/ia.md`가 없어요. `ia` 스킬로 먼저 만들어 주세요.'); process.exit(1); }
const wfs = readWireframes(p), flows = readFlows(p), links = readLinks(p);
const findings = []; const add = (rule, level, target, msg) => findings.push({ rule, level, target, msg: msg.replace(/\|/g, '¦') });
const byId = new Map();
if (!wfs.length) add('W-01', 'error', 'design/wireframes', '와이어프레임 원본이 하나도 없어요');

for (const w of wfs) {
  const t = w.id || w.file; const s = ia.byId.get(w.id);
  if (byId.has(w.id)) add('W-01', 'error', t, '같은 화면 ID의 원본이 둘이에요'); byId.set(w.id, w);
  if (w.file !== `${w.id}.md`) add('W-01', 'error', w.file, `파일 이름이 화면 ID(${w.id || '빈 값'})와 달라요`);
  if (!s) { add('W-01', 'error', t, '화면 ID가 IA에 없어요'); continue; }
  if (w.heading !== `${s.id} ${s.name}`) add('W-01', 'error', t, `제목이 IA의 '${s.id} ${s.name}'과 달라요`);
  if (!filled(w.action)) add('W-02', 'error', t, "'주요 행동'이 비어 있어요");
  if (!w.elements.length) add('W-03', 'error', t, "'요소' 표가 비어 있어요");
  for (const e of w.elements) {
    const at = `${e.kind} '${e.text}'`;
    if (e.cells !== 4) add('W-03', 'error', t, `${at}: 표의 칸이 4개가 아니에요 (${e.cells}개)`);
    if (!KINDS.includes(e.kind)) { add('W-03', 'error', t, `'${e.kind}'는 쓸 수 없는 종류예요 (${KINDS.join('·')})`); continue; }
    if (!filled(e.text) && e.kind !== '탭바') add('W-03', 'error', t, `${e.kind}의 글이 비어 있어요`);
    if (!e.go) { if (MUST_GO.includes(e.kind)) add('W-04', 'error', t, `${at}: 누르면 어디로 가는지 없어요`); continue; }
    const ids = goIds(e.go);
    if (!ids.length && !WORDS.includes(e.go)) add('W-04', 'error', t, `${at}: '${e.go}'는 화면 ID(S-000)도 ${WORDS.join('·')}도 아니에요`);
    else if (e.kind === '상단바' ? !['뒤로', '닫기', '이전 화면'].includes(e.go) : STAY.includes(e.kind) ? e.go !== '그대로' : !CAN_GO.includes(e.kind)) add('W-04', 'error', t, `${at}: ${e.kind}에는 도착 '${e.go}'를 적을 수 없어요. 누르면 다른 화면으로 가는 것은 ${CAN_GO.join('·')} 중 하나로 적어요`);
    for (const id of ids) {
      if (!ia.byId.has(id)) add('W-04', 'error', t, `${at}: 도착 화면 ${id}가 IA에 없어요`);
      else if (!wfs.some(x => x.id === id)) add('W-04', 'warn', t, `${at}: 도착 화면 ${id}의 와이어프레임이 아직 없어요`);
    }
    if (ids.length > 1 && !ids.every(id => e.memo.includes(id))) add('W-04', 'error', t, `${at}: 도착 화면이 여럿이면 언제 어디로 가는지 메모에 적어요`);
  }
  if (w.elements.some(e => e.kind === '상단바' && e.go === '뒤로') && none(s.parent) && !w.elements.some(e => /이전 화면/.test(e.memo))) add('W-04', 'warn', t, "'뒤로'가 있는데 IA에 상위 화면이 없어요");
  if (!w.elements.some(e => e.go && e.go !== '그대로') && !w.elements.some(e => e.kind === '탭바')) add('W-05', 'warn', t, '이 화면에서 나갈 길이 없어요');
}
// 첫 출시 기능마다 화면
const feats = p.ls('product/features').map(f => frontmatter(p.rd(`product/features/${f}`)));
for (const f of feats.filter(f => f.release === '첫 출시')) if (!wfs.some(w => (ia.byId.get(w.id)?.feature || '').includes(f.id))) add('W-06', 'error', f.id, `첫 출시 기능 '${f.name}'의 와이어프레임이 없어요`);
// 플로우 ↔ 와이어프레임
for (const f of flows) {
  for (const id of new Set([...f.nodes.values()].map(n => n.screen).filter(Boolean))) if (!byId.has(id)) add('W-07', 'error', f.file, `플로우의 ${id}에 와이어프레임이 없어요`);
  for (const e of f.edges) {
    const a = f.nodes.get(e.from), b = f.nodes.get(e.to); const press = pressName(e.label); const w = a.screen && byId.get(a.screen);
    if (!press || !w) continue;
    const via = w.elements.some(x => x.go === press && ['뒤로', '닫기'].includes(press));   // 상단바의 뒤로·닫기는 IA의 상위 화면으로 간다
    if (via) { const up = ia.byId.get(a.screen)?.parent; if (b.screen && !none(up) && b.screen !== up) add('W-07', 'error', f.file, `${a.screen} '${press}': 플로우는 ${b.screen}, IA의 상위 화면은 ${up}예요`); continue; }
    const same = w.elements.filter(x => x.text === press), el = same.filter(x => CAN_GO.includes(x.kind) || STAY.includes(x.kind));
    const tab = w.elements.some(x => x.kind === '탭바') && ia.nav.find(n => n.name === press);
    if (tab && !el.length) { if (b.screen && b.screen !== tab.first) add('W-07', 'error', f.file, `${a.screen} '${press}' 탭: 플로우는 ${b.screen}, IA는 ${tab.first}예요`); continue; }
    if (!el.length) add('W-07', 'error', f.file, `플로우는 ${a.screen}에서 '${press}'를 누르는데 와이어프레임에 ${same.length ? `'${same[0].kind}'로만 있어 누를 수 없어요` : '그런 요소가 없어요'}`);
    else if (!el.some(x => x.go)) add('W-07', 'error', f.file, `플로우는 ${a.screen}에서 '${press}'를 누르는데 와이어프레임에 도착 화면이 없어요`);
    else if (b.screen && !el.some(x => goIds(x.go).includes(b.screen))) add('W-07', 'error', f.file, `${a.screen} '${press}': 플로우는 ${b.screen}, 와이어프레임은 ${el[0].go || '(없음)'}로 가요`);
    else if (!b.screen) {
      // 사이에 앱이 하는 일·조건이 있으면 그 너머에서 처음 만나는 화면들과 비교
      const reach = new Set(), seen = new Set(), go = (id) => { if (seen.has(id)) return; seen.add(id); const n = f.nodes.get(id); if (n.kind === 'screen') { if (n.screen) reach.add(n.screen); return; } f.edges.filter(x => x.from === id).forEach(x => go(x.to)); };
      go(e.to); const ids = el.flatMap(x => goIds(x.go));
      if (ids.length && reach.size && !ids.some(i => reach.has(i))) add('W-07', 'warn', f.file, `${a.screen} '${press}': 와이어프레임은 ${ids.join(', ')}로 가는데 플로우에서는 ${[...reach].join(', ')}만 나와요. 누른 사람이 볼 화면이 플로우에 빠졌는지 봐요`);
    }
  }
}
// 피그마 기록
if (links) {
  if (/figma\.com/.test(links.text)) add('W-08', 'error', 'figma-links.md', '피그마 파일 주소는 project.config의 figma_file에만 적어요. 여기에는 node-id만');
  const okS = (id) => ia.byId.has(id.replace(/ web$/, '')), okF = (id) => flows.some(f => f.feature === id);
  for (const [rows, ok, what] of [[links.screens, okS, 'IA'], [links.flows, okF, '유저플로우']]) for (const r of rows) {
    if (!ok(r.id)) add('W-08', 'error', 'figma-links.md', `${r.id}가 ${what}에 없어요`);
    if (r.node && !/^\d+[:-]\d+$/.test(r.node)) add('W-08', 'error', 'figma-links.md', `${r.id}의 node-id '${r.node}' 형식이 달라요 (예: 12:345)`);
  }
}
const drawn = links ? links.screens.filter(r => r.node).length : 0;
const missing = ia.screens.filter(s => !byId.has(s.id)).map(s => s.id);
const errors = findings.filter(f => f.level === 'error').length, warns = findings.length - errors;
const out = ['# 와이어프레임 검사 결과', '', `- 대상: \`${path.relative(process.cwd(), p.root) || '.'}\` · platform \`${config(p).platform}\``, `- **오류 ${errors} · 경고 ${warns}**`,
  `- 정보: 원본 ${wfs.length}개 / IA 화면 ${ia.screens.length}개${missing.length ? ` (없는 것: ${missing.join(', ')})` : ''} · 플로우 ${flows.length}개 · 피그마에 기록된 화면 ${drawn}개`, ''];
if (findings.length) { out.push('| 규칙 | 수준 | 대상 | 내용 |', '|-|-|-|-|'); findings.sort((a, b) => a.level === b.level ? a.rule.localeCompare(b.rule) : a.level === 'error' ? -1 : 1).forEach(f => out.push(`| ${f.rule} | ${f.level} | ${f.target} | ${f.msg} |`)); } else out.push('걸린 규칙이 없어요.');
out.push('', '규칙 설명: `.agents/skills/wireframe/references/wireframe-knowledge.md` 5절');
console.log(out.join('\n')); process.exit(errors ? 1 : 0);
