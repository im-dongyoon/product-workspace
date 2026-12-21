#!/usr/bin/env node
// 와이어프레임 원본과 유저플로우 → 피그마에 그릴 재료. 외부 의존성 없음.
// 사용: node build-figma.mjs [프로젝트 루트] [--check]     --check: 다시 만들지 않고 생성물이 최신인지만 확인
//       node build-figma.mjs [프로젝트 루트] --prune       원본을 일부러 모두 없앴을 때, 남은 생성물 정리
//       node build-figma.mjs [프로젝트 루트] --links       기록된 피그마 프레임의 전체 주소 보기
// 만드는 것 (exports/): wireframes/S-000.svg, wireframes/board.svg, flows/F-000.svg, figma/*.js (use_figma에 넣는 코드)
// 만든 파일은 exports/figma-files.json에 적어 두고, 거기 적힌 것만 정리한다. 사람이 넣은 파일은 건드리지 않는다.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { open, config, readIa, readFlows, checkFlows } from '../../../../scripts/lib/project.mjs';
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
const stop = (lines) => { console.log(lines.join('\n')); process.exit(1); };

// 지난번에 만든 것
const outDir = path.join(p.root, 'exports'), listFile = path.join(outDir, 'figma-files.json');
let made = {};
if (fs.existsSync(listFile)) { try { made = JSON.parse(fs.readFileSync(listFile, 'utf8')).files || {}; } catch { stop(['exports/figma-files.json을 읽을 수 없어요. git에서 되돌린 뒤 다시 돌려요']); } }
made = Object.fromEntries(Object.entries(made).filter(([f]) => /^(wireframes|flows|figma)\/[^/\\]+\.(svg|js)$/.test(f)));
const gone = [['design/wireframes', wfs, /^wireframes\//], ['product/flows', flows, /^flows\//]].filter(([, src, re]) => !src.length && Object.keys(made).some(f => re.test(f)));
if (gone.length && !args.includes('--prune')) stop(gone.map(([d]) => `${d}에 원본이 하나도 없어요. 지난번 생성물은 그대로 두고 멈췄어요. 일부러 없앤 것이면 --prune을 붙여요`));
if (!wfs.length && !flows.length && !Object.keys(made).length) { console.log('그릴 원본이 아직 없어요 (design/wireframes, product/flows)'); process.exit(0); }

// 검사에 걸리는 원본으로는 만들지 않는다
const bad = checkFlows(flows).filter(x => x.level === 'error');
if (bad.length) stop(['플로우 검사에 걸려 만들지 않았어요', ...bad.map(x => `- ${x.rule} ${x.target}: ${x.msg}`)]);
if (wfs.length) { const r = spawnSync(process.execPath, [path.join(path.dirname(fileURLToPath(import.meta.url)), 'check-wireframe.mjs'), p.root], { encoding: 'utf8' }); if (r.status !== 0) stop(['와이어프레임 검사에 걸려 만들지 않았어요', ...((r.stdout || '') + (r.stderr || '')).split('\n').filter(l => /\| error \||Error/.test(l))]); }


if (wfs.length) {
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

const hash = (t) => crypto.createHash('sha256').update(t.replace(/\r\n/g, '\n')).digest('hex').slice(0, 16);
const now = (f) => { try { return fs.readFileSync(path.join(outDir, f), 'utf8').replace(/\r\n/g, '\n'); } catch { return null; } };
const foreign = Object.keys(files).filter(f => !made[f] && now(f) !== null && now(f) !== files[f]);
if (foreign.length) stop(['이 스크립트가 만들지 않은 파일이 같은 이름으로 있어 멈췄어요. 옮기거나 이름을 바꿔요', ...foreign.map(f => `- exports/${f}`)]);
let diff = 0;
for (const [f, t] of Object.entries(files)) {
  if (now(f) === t) continue; diff++;
  if (check) console.log(`오래됨: exports/${f}`); else { const full = path.join(outDir, f); fs.mkdirSync(path.dirname(full), { recursive: true }); fs.writeFileSync(full, t); }
}
for (const f of Object.keys(made)) {
  if (files[f] || now(f) === null) continue;
  if (hash(now(f)) !== made[f]) { notes.push(`exports/${f}는 이제 만들지 않지만, 만든 뒤 고친 흔적이 있어 남겨 뒀어요`); continue; }
  diff++; if (check) console.log(`원본 없음: exports/${f}`); else fs.rmSync(path.join(outDir, f));
}
const list = `${JSON.stringify({ '설명': 'build-figma.mjs가 만든 파일 목록. 손으로 고치지 않는다', files: Object.fromEntries(Object.keys(files).sort().map(f => [f, hash(files[f])])) }, null, 2)}\n`;
if (now('figma-files.json') !== list) { if (check) { diff++; console.log('오래됨: exports/figma-files.json'); } else { fs.mkdirSync(outDir, { recursive: true }); fs.writeFileSync(listFile, list); } }
for (const n of notes) console.log(`알림: ${n}`);
console.log(check ? (diff ? `생성물 ${diff}개가 원본과 달라요. --check 없이 다시 돌려요` : `피그마 재료 ${Object.keys(files).length}개가 최신이에요`) : `피그마 재료 ${Object.keys(files).length}개 (바뀐 것 ${diff}개) → exports/`);
process.exit(check && diff ? 1 : 0);
