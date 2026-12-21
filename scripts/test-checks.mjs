#!/usr/bin/env node
// 회귀 시험. 산책메이트의 사본을 일부러 깨뜨려, 검사·생성 스크립트가 잡아내는지 본다. 원본은 건드리지 않는다.
// 사용: node scripts/test-checks.mjs      실패가 있으면 종료 코드 1
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { textW } from '../.agents/skills/wireframe/scripts/draw.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pw-test-'));
const SK = path.join(repo, '.agents/skills');
const CMD = {
  기획: ['scripts/check-product.mjs'], IA: [`${SK}/ia/scripts/check-ia.mjs`], 와이어: [`${SK}/wireframe/scripts/check-wireframe.mjs`],
  그림: [`${SK}/wireframe/scripts/build-figma.mjs`], PRD: [`${SK}/prd/scripts/build-prd.mjs`], 다음질문: [`${SK}/refine/scripts/next-questions.mjs`],
};
let n = 0, fail = 0, dir;
const run = (cmd, ...args) => { const r = spawnSync(process.execPath, [path.resolve(repo, CMD[cmd][0]), dir, ...args], { encoding: 'utf8' }); return { code: r.status, out: r.stdout + r.stderr }; };
const P = (f) => path.join(dir, f);
const get = (f) => fs.readFileSync(P(f), 'utf8');
const put = (f, t) => { fs.mkdirSync(path.dirname(P(f)), { recursive: true }); fs.writeFileSync(P(f), t); };
const edit = (f, a, b) => { const t = get(f), u = t.replace(a, b); if (t === u) throw new Error(`시험이 낡았어요. ${f}에서 바꿀 곳을 못 찾음: ${a}`); put(f, u); };
const must = (ok, why) => { if (!ok) throw new Error(why); };
// 오류로 멈추고, 그 이유가 예상한 규칙인지까지 본다
const caught = (cmd, re, ...args) => { const r = run(cmd, ...args); const line = r.out.split('\n').find(l => re.test(l)); must(r.code !== 0, `${cmd}: 통과해 버림 (종료 0)`); must(line, `${cmd}: 멈췄지만 이유가 다름\n${r.out.slice(0, 400)}`); return line.trim(); };
const passes = (cmd, ...args) => { const r = run(cmd, ...args); must(r.code === 0, `${cmd}: 정상인데 걸림\n${r.out.split('\n').filter(l => /error|못|아니/.test(l)).slice(0, 3).join('\n')}`); return r.out; };
const test = (group, name, fn) => {
  dir = path.join(tmp, String(++n)); fs.cpSync(path.join(repo, 'examples/sanchaek-mate'), dir, { recursive: true });
  try { const r = fn(); console.log(`통과  ${group} ${name}${r ? `\n        ${String(r).slice(0, 170)}` : ''}`); } catch (e) { fail++; console.log(`실패  ${group} ${name}\n        ${e.message.split('\n').join('\n        ')}`); }
};
const FLOW = 'product/flows/F-002.md', OV = 'product/overview.md', S1 = 'design/wireframes/S-001.md';

test('0', '고치지 않은 사본은 모두 통과', () => { ['기획', 'IA', '와이어'].forEach(c => passes(c)); passes('그림', '--check'); passes('PRD', '--check'); });

// 1. 양식 주석
test('1', '플로우 양식의 주석을 그대로 둔 플로우가 통과', () => { const c = fs.readFileSync(path.join(repo, 'product/flows/_template.md'), 'utf8').split('```mermaid')[0].split(/^# .*$/m)[1]; edit(FLOW, '```mermaid', `${c}\n\`\`\`mermaid`); passes('기획'); });
test('1', '모든 양식의 주석이 중간에 닫히지 않음', () => {
  const all = []; const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (!/^(\.git|\.claude|node_modules|examples)$/.test(e.name)) walk(p); } else if (/template\.md$/.test(e.name) || (d.startsWith(path.join(repo, 'product')) && e.name.endsWith('.md'))) all.push(p); } }; walk(repo);
  const bad = all.filter(p => fs.readFileSync(p, 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/```[\s\S]*?```/g, '').includes('-->')); must(!bad.length, `주석이 일찍 닫힘: ${bad.map(p => path.relative(repo, p))}`); return `양식 ${all.length}개`;
});
test('1', '주석 안 화살표 때문에 일찍 닫힌 주석', () => { edit(FLOW, '```mermaid', "<!-- 예: -->|'완료' 누름| 처럼 적는다 -->\n```mermaid"); return caught('기획', /P-10/); });
test('1', '여러 줄 주석이 화살표 때문에 일찍 닫힘', () => { edit(FLOW, '```mermaid', "<!--\n선은 이렇게 적는다: A --> B\n\n나머지 설명\n-->\n\n```mermaid"); return caught('기획', /P-10/); });
test('1', '본문의 화살표는 주석이 아님', () => { put(OV, `${get(OV)}\n가입 --> 결과 확인\n`); passes('기획'); });
test('1', '제대로 닫힌 주석 뒤 본문의 화살표도 주석이 아님', () => { put(OV, `${get(OV)}\n<!-- 메모 -->\n가입 --> 결과 확인\n\n가입 -->\n결과 확인\n\n<!-- 메모 --> 요청 --> 수락\n`); passes('기획'); });

// 2. 이름 없는 연결
test('2', '화면 ID 없는 상자', () => { edit(FLOW, 'B[S-001 시작]', 'B[시작 화면]'); edit(FLOW, "B -->|'시작하기' 누름|", 'B -->'); return caught('기획', /P-08.*시작 화면/); });
test('2', '시작 표시로 바꾼 화면', () => { edit(FLOW, 'B[S-001 시작]', 'B([시작 화면])'); edit(FLOW, "B -->|'시작하기' 누름|", 'B -->'); return caught('기획', /P-08.*시작 화면/); });
test('2', "'새 화면 후보:' 없는 겹상자", () => { edit(FLOW, 'B[S-001 시작]', 'B[[첫 화면]]'); edit(FLOW, "B -->|'시작하기' 누름|", 'B -->'); return caught('기획', /P-08.*첫 화면/); });
test('2', '공백뿐인 버튼 이름', () => { edit(FLOW, "'시작하기' 누름", "'   ' 누름"); return caught('기획', /P-08.*S-001/); });
test('2', '부호뿐인 버튼 이름', () => { edit(FLOW, "'시작하기' 누름", "'-' 누름"); return caught('기획', /P-08.*S-001/); });
test('2', "예외 메모를 전부 '-'로", () => { put(FLOW, get(FLOW).replace(/^\| (S-\d{3}) \|.*$/gm, '| $1 | - | - |')); return caught('기획', /P-09.*비어/); });
test('2', '예외 메모에 [추정]만', () => { edit(FLOW, /\| 결과 없음 \|.*\|/, '| 결과 없음 | [추정] |'); return caught('기획', /P-09.*비어/); });

// 3. 도착 ID와 버튼
test('3', '플로우의 네 자리 화면 ID', () => { edit(FLOW, 'C[S-002 가입]', 'C[S-0029 가입]'); return caught('기획', /P-0[28].*S-0029/); });
test('3', '와이어프레임의 네 자리 도착 ID (검사)', () => { edit(S1, 'S-002', 'S-0029'); return caught('와이어', /W-04.*S-0029/); });
test('3', '와이어프레임의 네 자리 도착 ID (생성)', () => { edit(S1, 'S-002', 'S-0029'); return caught('그림', /S-0029/); });
test('3', '도착 ID 뒤에 다른 말', () => { edit(S1, '| S-002 |', '| S-002쯤 |'); return caught('와이어', /W-04.*S-002쯤/); });
for (const k of ['글', '제목', '안내', '선택']) test('3', `버튼 종류를 '${k}'로`, () => { edit(S1, '| 버튼 | 시작하기 |', `| ${k} | 시작하기 |`); return caught('와이어', /W-0[47].*시작하기/); });
test('3', "'글'로 바꾸고 도착도 지움", () => { edit(S1, /\| 버튼 \| 시작하기 \| S-002 \|/, '| 글 | 시작하기 | - |'); return caught('와이어', /W-07.*시작하기/); });

// 4. 만들지 않은 파일
test('4', '사람이 넣은 SVG·JS를 지우지 않음', () => {
  const mine = ['exports/wireframes/내그림.svg', 'exports/flows/사람이-그림.svg', 'exports/figma/my-plugin.js']; mine.forEach(f => put(f, '사람이 넣은 것'));
  passes('그림'); mine.forEach(f => must(fs.existsSync(P(f)), `지워짐: ${f}`)); passes('그림', '--check');
});
test('4', '같은 이름으로 사람이 넣은 파일을 덮지 않음', () => { fs.rmSync(P('exports'), { recursive: true }); put('exports/wireframes/S-001.svg', '사람이 넣은 것'); const l = caught('그림', /S-001\.svg/); must(get('exports/wireframes/S-001.svg') === '사람이 넣은 것', '덮어씀'); return l; });
test('4', '와이어프레임 원본을 비우면 지우지 않고 멈춤', () => { fs.rmSync(P('design/wireframes'), { recursive: true }); const c = fs.readdirSync(P('exports/wireframes')).length; const l = caught('그림', /원본이 하나도 없/); must(fs.readdirSync(P('exports/wireframes')).length === c, '지워짐'); return l; });
test('4', '원본을 모두 비워도 멈춤', () => { fs.rmSync(P('design/wireframes'), { recursive: true }); fs.rmSync(P('product/flows'), { recursive: true }); const l = caught('그림', /원본이 하나도 없/); must(fs.existsSync(P('exports/flows/F-002.svg')) && fs.existsSync(P('exports/wireframes/board.svg')), '지워짐'); return l; });
test('4', '화면 하나를 없애면 그 화면의 생성물만 정리', () => { fs.rmSync(P('design/wireframes/S-090.md')); put('exports/wireframes/S-999.svg', '사람'); passes('그림'); must(!fs.existsSync(P('exports/wireframes/S-090.svg')), '남아 있음'); must(fs.existsSync(P('exports/wireframes/S-999.svg')), '사람 것이 지워짐'); });
test('4', '정리할 생성물을 사람이 고쳤으면 남김', () => { put('exports/wireframes/S-090.svg', '사람이 고침'); fs.rmSync(P('design/wireframes/S-090.md')); passes('그림'); must(get('exports/wireframes/S-090.svg') === '사람이 고침', '지워짐'); });

// 5. 출시 범위
test('5', '기능 파일의 release만 바꿔도 PRD가 따라감', () => { edit('product/features/F-005.md', 'release: 다음', 'release: 첫 출시'); passes('PRD'); must(get('exports/prd.md').split('### 뒤로 미룰 것')[0].split('### 이번에 만들 것')[1].includes('| 후기 |'), '이번에 만들 것에 없음'); });
test('5', '기능 파일의 이름만 바꿔도 PRD가 따라감', () => { edit('product/features/F-003.md', 'name: 매칭 알림', 'name: 요청 소식'); passes('PRD'); must(get('exports/prd.md').includes('| 요청 소식 |') && !get('exports/prd.md').includes('| 매칭 알림 |'), '옛 이름이 남음'); });
test('5', "'포함 안 함'이 이번 출시로 실리지 않음", () => { edit('product/features/F-005.md', 'release: 다음', 'release: 포함 안 함'); caught('기획', /P-06.*포함 안 함/); return caught('PRD', /포함 안 함/); });
test('5', '제품 요약에 출시 범위 표를 다시 적음', () => { put(OV, `${get(OV)}\n## 첫 출시 범위\n| 기능 | 이름 | 포함 |\n|-|-|-|\n| F-005 | 후기 | 포함 안 함 |\n`); return caught('기획', /P-07.*F-005/); });

// 함께 고친 것
test('+', '같은 기능의 플로우 둘', () => { put('product/flows/F-002-b.md', get(FLOW)); caught('그림', /F-002/); return caught('기획', /P-08.*F-002/); });
test('+', '핵심 기능의 플로우 삭제', () => { fs.rmSync(P(FLOW)); return caught('기획', /P-08 \| error \| F-002/); });
test('+', '줄 끝이 CRLF여도 결과가 같음', () => {
  const clean = run('다음질문').out; const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.md$|config$/.test(p)) fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(/\n/g, '\r\n')); } }; walk(P('product')); walk(P('design')); put('project.config', get('project.config').replace(/\n/g, '\r\n'));
  must(clean.includes('Q-'), '기준 결과가 비어 있음'); must(run('다음질문').out === clean, '다음 질문 목록이 달라짐'); ['기획', 'IA', '와이어'].forEach(c => passes(c));
});
test('+', 'SVG 안의 id가 겹치지 않음', () => { for (const d of ['wireframes', 'flows']) for (const f of fs.readdirSync(P(`exports/${d}`)).filter(f => f.endsWith('.svg'))) { const ids = [...get(`exports/${d}/${f}`).matchAll(/ id="([^"]+)"/g)].map(m => m[1]); const dup = ids.filter((x, i) => ids.indexOf(x) !== i); must(!dup.length, `${f}: ${[...new Set(dup)].slice(0, 3).join(', ')} 겹침`); } });
test('+', '프레임 밖 글은 모두 채운 상자 위에 있음 (피그마 코드, SVG)', () => {
  // 캔버스 배경이 어두워도 읽혀야 한다. 글의 자리를 다 덮는 채운 상자가 같은 묶음에서 먼저 그려졌는지 본다
  let texts = 0; const bad = [];
  const look = (where, items) => { const boxes = []; for (const i of items) { if (i[0] === 'r' && i[6]) boxes.push(i); else if (i[0] === 'g') look(where, i[2]); else if (i[0] === 't') { texts++; if (!boxes.some(b => b[1] <= i[1] && b[1] + b[3] >= i[1] + textW(i[6], i[3]) && b[2] <= i[2] - i[3] && b[2] + b[4] >= i[2] + i[3] * 0.35)) bad.push(`${where} '${i[6]}'`); } } };
  for (const f of fs.readdirSync(P('exports/figma'))) for (const u of JSON.parse(get(`exports/figma/${f}`).match(/^const UNITS = (.*);$/m)[1])) look(f, u.items);
  const heads = [...get('exports/wireframes/board.svg').matchAll(/<g id="(S-\d{3}[^"]* 할 일)">\n(.*)/g)];
  for (const [, id, first] of heads) if (!/^<rect .*fill="#FFFFFF"/.test(first)) bad.push(`board.svg '${id}'`);
  must(heads.length && texts, '볼 글이 없음'); must(!bad.length, `바탕 없는 글 ${bad.length}개. 예: ${bad[0]}`); return `글 ${texts}개, board.svg 화면 ${heads.length}개`;
});

fs.rmSync(tmp, { recursive: true, force: true });
console.log(`\n시험 ${n}개 · 통과 ${n - fail} · 실패 ${fail}`);
process.exit(fail ? 1 : 0);
