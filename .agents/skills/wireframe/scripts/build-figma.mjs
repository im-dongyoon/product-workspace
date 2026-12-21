#!/usr/bin/env node
// 와이어프레임 원본과 유저플로우 → 피그마에 그릴 재료. 외부 의존성 없음.
// 사용: node build-figma.mjs [프로젝트 루트] [--check]     --check: 다시 만들지 않고 생성물이 최신인지만 확인
//       node build-figma.mjs [프로젝트 루트] --links       기록된 피그마 프레임의 전체 주소 보기
// 만드는 것 (exports/): wireframes/S-000.svg, wireframes/board.svg, flows/F-000.svg, figma/*.js (use_figma에 넣는 코드)
import fs from 'node:fs';
import path from 'node:path';
import { open, config, readIa, readFlows } from '../../../../scripts/lib/project.mjs';
import { readWireframes, readLinks } from './source.mjs';
import { svg, figmaCode } from './draw.mjs';
import { SIZES, screenFrame, screenUnit } from './screens.mjs';
import { flowUnit } from './flowchart.mjs';

const args = process.argv.slice(2); const check = args.includes('--check');
const p = open(args.find(a => !a.startsWith('--')));
const cfg = config(p); const ia = readIa(p);
if (args.includes('--links')) {
  const l = readLinks(p); const base = cfg.figmaFile.split('?')[0];
  if (!l || !base) { console.log(!base ? 'project.config의 figma_file이 비어 있어요' : 'design/figma-links.md가 없어요'); process.exit(1); }
  for (const r of [...l.screens, ...l.flows].filter(r => r.node)) console.log(`${r.id}  ${base}?node-id=${r.node.replace(':', '-')}`);
  process.exit(0);
}
const wfs = readWireframes(p), flows = readFlows(p); const sizes = SIZES[cfg.platform];
if (!sizes) { console.log(`platform '${cfg.platform}'을 몰라요 (app | web | both)`); process.exit(1); }
if (!ia && wfs.length) { console.log('design/ia.md가 없어요. ia 스킬을 먼저 돌려요'); process.exit(1); }
const files = {}; const notes = [];

if (wfs.length) {
  for (const w of wfs) if (!ia.byId.has(w.id)) { console.log(`${w.file}: ${w.id}가 IA에 없어요. check-wireframe.mjs를 먼저 통과시켜요`); process.exit(1); }
  const memosOf = (id) => { const seen = new Set(); return flows.flatMap(f => f.memos).filter(m => m.screen === id && !seen.has(m.when + m.show) && seen.add(m.when + m.show)); };
  // 사용 순서대로: 플로우마다 한 줄, 나머지 화면은 IA 순서로 다음 줄
  const placed = new Set(); const groups = [];
  for (const f of flows) { const g = [...new Set([...f.nodes.values()].map(n => n.screen))].filter(id => id && !placed.has(id) && wfs.some(w => w.id === id)); g.forEach(id => placed.add(id)); if (g.length) groups.push(g); }
  const rest = ia.screens.map(s => s.id).filter(id => !placed.has(id) && wfs.some(w => w.id === id));
  for (let i = 0; i < rest.length; i += 9) groups.push(rest.slice(i, i + 9));
  const units = []; let y = 40, bw = 0;
  for (const size of sizes) for (const g of groups) {
    let x = 40, rh = 0;
    for (const id of g) { const wf = wfs.find(w => w.id === id); const u = screenUnit(wf, ia, size, memosOf(id), x, y); units.push(u.unit); for (const s of new Set(u.warn)) notes.push(`${id}${size.suffix}: ${s}`); if (u.overflow) notes.push(`${id}${size.suffix}: 내용이 한 화면(${size.h})보다 길어 프레임을 늘렸어요`); rh = Math.max(rh, u.h); x += size.w + 16 + 220 + 60; }
    y += rh + 100; bw = Math.max(bw, x);
  }
  files['wireframes/board.svg'] = svg(bw, y, units.flatMap(u => u.items), '#FAFAFA');
  for (const size of sizes) for (const wf of wfs) { const f = screenFrame(wf, ia, size); files[`wireframes/${wf.id}${size.suffix.replace(' ', '-')}.svg`] = svg(size.w, f.h, [f.frame]); }
  figmaCode('와이어프레임', units).forEach((c, i) => { files[`figma/wireframes-${String(i + 1).padStart(2, '0')}.js`] = c; });
}
for (const f of flows) {
  const u = flowUnit(f, `플로우 ${f.feature}`);
  files[`flows/${f.feature}.svg`] = svg(u.w, u.h, u.items);
  files[`figma/flow-${f.feature}.js`] = figmaCode(`플로우 차트 ${f.feature}`, [{ name: u.name, items: u.items, box: [0, 0, u.w, u.h] }])[0];
}

const outDir = path.join(p.root, 'exports'); let diff = 0;
const have = ['wireframes', 'flows', 'figma'].flatMap(d => { try { return fs.readdirSync(path.join(outDir, d)).filter(f => /\.(svg|js)$/.test(f)).map(f => `${d}/${f}`); } catch { return []; } });
for (const [f, t] of Object.entries(files)) {
  const full = path.join(outDir, f); if (fs.existsSync(full) && fs.readFileSync(full, 'utf8') === t) continue; diff++;
  if (check) console.log(`오래됨: exports/${f}`); else { fs.mkdirSync(path.dirname(full), { recursive: true }); fs.writeFileSync(full, t); }
}
for (const f of have) if (!files[f]) { diff++; if (check) console.log(`원본 없음: exports/${f}`); else fs.rmSync(path.join(outDir, f)); }
for (const n of notes) console.log(`알림: ${n}`);
console.log(check ? (diff ? `생성물 ${diff}개가 원본과 달라요. --check 없이 다시 돌려요` : `피그마 재료 ${Object.keys(files).length}개가 최신이에요`) : `피그마 재료 ${Object.keys(files).length}개 (바뀐 것 ${diff}개) → exports/`);
process.exit(check && diff ? 1 : 0);
