#!/usr/bin/env node
// 기획 데이터 검사. 사용: node scripts/check-product.mjs [프로젝트 루트]
// 보는 것: ID 형식·중복, 없는 ID 참조, 회의 인용이 원문에 실제로 있는지, 결정·질문·기능·제품 요약 형식, 유저플로우 연결선 이름과 예외 메모.
// 결과: 마크다운 보고서. 오류가 있으면 종료 코드 1.
import fs from 'node:fs';
import path from 'node:path';
import { open, readFlows, checkFlows, filled } from './lib/project.mjs';

const root = path.resolve(process.argv[2] || '.');
const rd = (p) => { try { return fs.readFileSync(path.join(root, p), 'utf8').replace(/\r\n/g, '\n'); } catch { return null; } };
const ls = (dir) => { try { return fs.readdirSync(path.join(root, dir)).filter(f => f.endsWith('.md') && !f.startsWith('_')).sort(); } catch { return []; } };
const exists = (p) => fs.existsSync(path.join(root, p));
const stripComments = (t) => t.replace(/<!--[\s\S]*?-->/g, '');
const norm = (t) => t.replace(/\s+/g, ' ').trim();

const findings = [];
const add = (rule, level, target, msg) => findings.push({ rule, level, target, msg });

function fm(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---/);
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
const body = (text) => text.replace(/^---\n[\s\S]*?\n---\n?/, '');
function tableRows(text) {
  return text.split('\n').filter(l => l.trim().startsWith('|'))
    .map(l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim()))
    .filter((r, i) => i > 0 && !r.every(c => /^:?-+:?$/.test(c)));
}

// ---------- 설정 ----------
const cfg = rd('project.config') || '';
function rulesOf(cfg) {
  const out = {}; const m = cfg.match(/^rules:\s*\n((?:[ \t]+.*\n?)*)/m); if (!m) return out;
  for (const line of m[1].split('\n')) { const kv = line.match(/^\s+(\w+):\s*(.*?)\s*(#.*)?$/); if (!kv) continue; let v = kv[2];
    if (/^\[.*\]$/.test(v)) v = v.slice(1, -1).split(',').map(s => s.trim()).filter(Boolean);
    else if (/^\d+$/.test(v)) v = Number(v); else if (v === 'true' || v === 'false') v = v === 'true'; else v = v.replace(/^"|"$/g, '');
    out[kv[1]] = v; }
  return out;
}
const rules = rulesOf(cfg);
const requiredSlots = Array.isArray(rules.required_slots) && rules.required_slots.length ? rules.required_slots : ['동작', '결과', '예외', '표시'];

// ---------- 정의된 ID 모으기 ----------
const defined = { F: new Set(), Q: new Set(), D: new Set(), M: new Set(), S: new Set(), PL: new Set(), AC: new Set() };

const meetings = {};
for (const f of ls('product/meetings')) {
  const t = rd(`product/meetings/${f}`); const h = fm(t);
  if (!/^M-\d{3}$/.test(h.id || '')) add('P-01', 'error', f, '회의 ID 형식이 M-000이 아니에요');
  else { if (defined.M.has(h.id)) add('P-01', 'error', h.id, '회의 ID가 중복돼요'); defined.M.add(h.id); meetings[h.id] = t; }
}
const features = {};
for (const f of ls('product/features')) {
  const t = rd(`product/features/${f}`); const h = fm(t);
  if (!/^F-\d{3}$/.test(h.id || '')) { add('P-01', 'error', f, '기능 ID 형식이 F-000이 아니에요'); continue; }
  if (f !== `${h.id}.md`) add('P-01', 'warn', f, `파일 이름이 ID(${h.id})와 달라요`);
  if (defined.F.has(h.id)) add('P-01', 'error', h.id, '기능 ID가 중복돼요');
  defined.F.add(h.id); features[h.id] = { file: f, text: t, h };
  for (const m of stripComments(t).matchAll(/^- \[[ xX]\] (AC-F\d{3}-\d+)/gm)) {
    if (defined.AC.has(m[1])) add('P-01', 'error', m[1], '수용 기준 ID가 중복돼요');
    if (!m[1].startsWith(`AC-${h.id.replace('-', '')}-`)) add('P-01', 'error', m[1], `${h.id} 파일 안의 수용 기준인데 번호가 다른 기능을 가리켜요`);
    defined.AC.add(m[1]);
  }
}
const questions = {};
for (const f of ls('product/questions')) {
  const t = rd(`product/questions/${f}`); const h = fm(t);
  if (!/^Q-\d{3}$/.test(h.id || '')) { add('P-01', 'error', f, '질문 ID 형식이 Q-000이 아니에요'); continue; }
  if (f !== `${h.id}.md`) add('P-01', 'warn', f, `파일 이름이 ID(${h.id})와 달라요`);
  defined.Q.add(h.id); questions[h.id] = { file: f, text: t, h };
}
const decText = rd('product/decisions.md');
const decisions = decText ? tableRows(stripComments(body(decText))).map(r => ({ id: r[0], status: r[1], text: r[2], date: r[3], basis: r[4] || '', impact: r[5] || '', replacedBy: r[6] || '' })) : [];
for (const d of decisions) {
  if (!/^D-\d{3}$/.test(d.id)) add('P-01', 'error', d.id || '(빈 ID)', '결정 ID 형식이 D-000이 아니에요');
  if (defined.D.has(d.id)) add('P-01', 'error', d.id, '결정 ID가 중복돼요');
  defined.D.add(d.id);
}
const ia = rd('design/ia.md');
if (ia) {
  const part = ia.split(/^## /m).find(p => p.startsWith('화면 목록'));
  for (const r of tableRows(part || '')) if (/^S-\d{3}$/.test(r[0])) defined.S.add(r[0]);
}
const hasPolicies = exists('product/policies');
for (const f of ls('product/policies')) { const h = fm(rd(`product/policies/${f}`)); if (h.id) defined.PL.add(h.id); }

// ---------- 훑을 파일 ----------
const scan = [];
const walk = (dir) => { if (!exists(dir)) return; for (const e of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
  const p = path.join(dir, e.name);
  if (e.isDirectory()) walk(p); else if (e.name.endsWith('.md') && !e.name.startsWith('_') && !p.startsWith(path.join('product', 'meetings'))) scan.push(p);
} };
walk('product'); walk('design'); walk('tech');

// ---------- P-02 없는 ID 참조 ----------
const refRe = /\b(F-\d{3}|Q-\d{3}|D-\d{3}|M-\d{3}|S-\d{3}|PL-\d{2}|AC-F\d{3}-\d+)\b/g;
let noIa = false, noPl = false;
for (const p of scan) {
  // 질문의 수정안 줄은 앞으로 만들 ID를 가리킬 수 있어 제외
  const t = stripComments(rd(p)).split('\n').filter(l => !(p.includes('questions') && /수정안:/.test(l))).join('\n');
  for (const m of t.matchAll(refRe)) {
    const id = m[1]; const type = id.startsWith('AC-') ? 'AC' : id.split('-')[0];
    if (type === 'S' && !ia) { noIa = true; continue; }
    if (type === 'PL' && !hasPolicies) { noPl = true; continue; }
    if (!defined[type].has(id)) add('P-02', 'error', p, `${id}를 가리키는데 정의된 곳이 없어요`);
  }
}
// 자릿수가 많은 ID는 위에서 읽히지 않으므로 따로 잡는다
for (const p of scan) for (const m of stripComments(rd(p)).matchAll(/\b[FQDMS]-\d{4,}\b/g)) add('P-02', 'error', p, `${m[0]}: ID는 숫자 세 자리예요`);
if (noIa) add('P-02', 'info', 'S-000', 'IA(design/ia.md)가 아직 없어 화면 ID는 확인하지 않았어요');
if (noPl) add('P-02', 'info', 'PL-00', '정책 폴더가 아직 없어 정책 ID는 확인하지 않았어요');

// ---------- P-03 회의 인용 ----------
const citeRe = /\[(M-\d{3})\s+(\d{1,2}:\d{2}|L\d+)\s+"([^"]+)"\]/g;
let citeCount = 0;
for (const p of scan) {
  const t = stripComments(rd(p));
  for (const m of t.matchAll(citeRe)) {
    citeCount++;
    const [, mid, at, quote] = m;
    const src = meetings[mid];
    if (!src) { add('P-03', 'error', p, `인용한 회의 ${mid}가 없어요`); continue; }
    const lines = src.split('\n');
    let line;
    if (at.startsWith('L')) line = lines[Number(at.slice(1)) - 1];
    else line = lines.find(l => l.trim().startsWith(`[${at}]`));
    if (!line) { add('P-03', 'error', p, `${mid}에 ${at} 위치가 없어요`); continue; }
    if (!norm(line).includes(norm(quote))) add('P-03', 'error', p, `${mid} ${at}에 "${quote}"라는 말이 없어요 (원문과 다르게 인용)`);
  }
}

// ---------- P-04 결정 ----------
const DS = ['확정', '미정', '기각', '대체됨'];
for (const d of decisions) {
  if (!DS.includes(d.status)) add('P-04', 'error', d.id, `상태 '${d.status}'는 쓸 수 없어요 (${DS.join('·')})`);
  const hasBasis = /\[M-\d{3}\s+[^\]]+\]/.test(d.basis) || /\[Q-\d{3} 답\]/.test(d.basis);
  if ((d.status === '확정' || d.status === '기각') && !hasBasis) add('P-04', 'error', d.id, `${d.status} 결정에 근거(회의 인용 또는 질문 답)가 없어요`);
  if (d.status === '대체됨' && !defined.D.has(d.replacedBy)) add('P-04', 'error', d.id, '대체됨인데 대체한 결정 ID가 없어요');
}

// ---------- P-05 질문 ----------
const ROLES = ['기획', '디자인', '서버', '웹', '앱', '고객'];
const QT = ['확인형', '선택형', '빈칸형', '충돌형', '범위형', '기술→기획형'];
const QS = ['열림', '답함', '보류'];
for (const [id, q] of Object.entries(questions)) {
  const h = q.h; const b = stripComments(body(q.text));
  if (!ROLES.includes(h.to)) add('P-05', 'error', id, `받는 역할 '${h.to || ''}'가 없어요 (${ROLES.join('·')})`);
  if (!QT.includes(h.type)) add('P-05', 'error', id, `질문 종류 '${h.type || ''}'가 없어요`);
  if (!QS.includes(h.status)) add('P-05', 'error', id, `상태 '${h.status || ''}'는 쓸 수 없어요`);
  const tgt = h.target || '';
  const tType = tgt.split('-')[0];
  if (!tgt) add('P-05', 'error', id, '바뀌는 곳(target)이 없어요');
  else if (defined[tType] && !defined[tType].has(tgt) && !(tType === 'S' && !ia)) add('P-05', 'error', id, `바뀌는 곳 ${tgt}가 정의되지 않았어요`);
  const optSec = (b.split(/^## /m).find(s => s.startsWith('보기')) || '');
  const opts = [...optSec.matchAll(/^\d+\.\s+\*\*(.+?)\*\*(.*)$/gm)].map(m => ({ name: m[1], rec: /\(추천\)/.test(m[2]), idx: m.index }));
  const real = opts.filter(o => o.name !== '직접 답');
  if (h.status === '열림') {
    if (real.length < 2) add('P-05', 'error', id, '보기가 2개 미만이에요');
    const recs = real.filter(o => o.rec).length;
    if (recs !== 1) add('P-05', 'error', id, `추천 보기가 ${recs}개예요 (1개여야 해요)`);
    for (let i = 0; i < opts.length; i++) {
      if (opts[i].name === '직접 답') continue;
      const seg = optSec.slice(opts[i].idx, opts[i + 1] ? opts[i + 1].idx : undefined);
      if (!/수정안:\s*\S/.test(seg)) add('P-05', 'error', id, `보기 '${opts[i].name}'에 수정안이 없어요`);
    }
    if (!/^## 왜 묻나\s*\n+\s*\S/m.test(b)) add('P-05', 'warn', id, "'왜 묻나'가 비어 있어요");
  }
  if (h.status === '답함') {
    if (!h.answer) add('P-05', 'error', id, '답함인데 고른 보기(answer)가 없어요');
    const ans = (b.split(/^## /m).find(s => s.startsWith('답')) || '').replace(/^답\s*/, '').trim();
    if (!ans) add('P-05', 'error', id, "답함인데 '답' 칸이 비어 있어요");
  }
}

// ---------- P-06 기능 ----------
const FS = ['작성 중', '확정', '출시', '보류'];
const FR = ['첫 출시', '다음', '검토', '보류'];
const openQs = Object.values(questions).filter(q => q.h.status === '열림');
for (const [id, f] of Object.entries(features)) {
  const h = f.h; const b = stripComments(body(f.text));
  if (!FS.includes(h.status)) add('P-06', 'error', id, `상태 '${h.status || ''}'는 쓸 수 없어요`);
  if (!FR.includes(h.release)) add('P-06', 'error', id, `release '${h.release || ''}'는 쓸 수 없어요`);
  if (h.status === '확정' || h.status === '출시') {
    const blocking = openQs.filter(q => q.h.target === id || (Array.isArray(q.h.blocks) && q.h.blocks.includes(id)));
    for (const q of blocking) add('P-06', 'error', id, `확정인데 열린 질문 ${q.h.id}가 이 기능을 막고 있어요`);
    if (![...b.matchAll(/^- \[[ xX]\] AC-/gm)].length) add('P-06', 'error', id, '확정인데 수용 기준이 없어요');
    const blocks = b.split(/^#### /m).slice(1);
    for (const blk of blocks) {
      const name = blk.split('\n')[0].trim();
      const rows = Object.fromEntries(tableRows(blk).map(r => [r[0], r[1] || '']));
      for (const s of requiredSlots) if (!rows[s]) add('P-06', 'error', id, `확정인데 ${name}의 '${s}' 칸이 비어 있어요 (rules.required_slots)`);
    }
  }
}

// ---------- P-07 제품 요약 ----------
const ov = rd('product/overview.md');
if (ov) {
  const h = fm(ov); const b = stripComments(body(ov));
  const secs = Object.fromEntries(b.split(/^## /m).slice(1).map(s => { const [t, ...rest] = s.split('\n'); return [t.trim(), rest.join('\n').replace(/^\s*-\s*[^:\n]+:\s*$/gm, '').trim()]; }));
  const need = ['한 줄', '문제', '대상', '목표', '성공 기준', '안 하는 것'];
  // 출시 범위의 정본은 기능 파일의 release. 제품 요약에 다시 적으면 둘이 어긋난다
  const dup = [...new Set((secs['첫 출시 범위'] || '').match(/F-\d{3}/g) || [])];
  if (dup.length) add('P-07', 'error', '제품 요약', `'첫 출시 범위'에 ${dup.join(', ')}가 적혀 있어요. 출시 상태와 이유는 기능 파일의 release와 '범위 이유'에만 적고 이 표는 지워요`);
  const empty = need.filter(n => !filled(secs[n]));
  if (h.status === '확정') for (const e of empty) add('P-07', 'error', '제품 요약', `확정인데 '${e}'가 비어 있어요`);
  else if (empty.length) add('P-07', 'info', '제품 요약', `아직 빈 칸: ${empty.join(', ')}`);
}

// ---------- P-08 유저플로우 연결선 · P-09 예외 화면 메모 (규칙은 scripts/lib/project.mjs) ----------
const flows = readFlows(open(root));
for (const f of flows) if (!defined.F.has(f.feature)) add('P-08', 'error', f.file, `기능 ${f.feature || '(빈 값)'}가 정의되지 않았어요`);
for (const x of checkFlows(flows)) add(x.rule, x.level, x.target, x.msg);
for (const [id, f] of Object.entries(features)) {
  if (f.h.core && !['true', 'false'].includes(f.h.core)) add('P-06', 'error', id, "core는 true 또는 false예요");
  if (f.h.core !== 'true') continue;
  if (f.h.release !== '첫 출시') add('P-06', 'error', id, `핵심 기능(core)인데 release가 '${f.h.release}'예요`);
  if (!flows.some(x => x.feature === id)) add('P-08', 'error', id, '핵심 기능인데 유저플로우가 없어요');
}

// ---------- P-10 주석 ----------
// HTML 주석은 처음 만나는 '-->'에서 닫힌다. 주석 안에 화살표를 적으면 나머지가 본문으로 새어 나온다.
// 본문의 화살표(가입 --> 결과)는 정상이다. 주석이 닫힌 뒤 다음 주석 전에, 줄 끝에 남은 '-->'(원래 닫으려던 자리)가 있을 때만 잡는다.
// 닫힌 줄에 다른 글이 없고 빈 줄로 떨어져 있으면 별개의 본문으로 본다
// 한계: 주석과 같은 줄이나 바로 아래에 이어진 본문이 '-->'로 끝나면 일찍 닫힌 주석과 모양이 같아 함께 잡힌다
function closedEarly(t) {
  const parts = t.replace(/<!--[\s\S]*?-->|```[\s\S]*?```|`[^`\n]*`/g, m => m.startsWith('<!--') ? '\0' : '코드').split('\0').slice(1);
  return parts.some(rest => { const end = rest.search(/-->[ \t]*(\n|$)/); return end >= 0 && (/^[ \t]*\S/.test(rest) || !/\n[ \t]*\n/.test(rest.slice(0, end))); });
}
for (const p of scan) if (closedEarly(rd(p))) add('P-10', 'error', p, "주석이 중간에 닫혔어요. 주석 안에 화살표(--와 > 붙여 쓰기)를 적지 않아요");

// ---------- 출력 ----------
let guess = 0;
for (const p of scan) guess += (stripComments(rd(p)).match(/\[추정\]/g) || []).length;
const byRole = {};
for (const q of openQs) byRole[q.h.to] = (byRole[q.h.to] || 0) + 1;
const errors = findings.filter(f => f.level === 'error').length;
const warns = findings.filter(f => f.level === 'warn').length;
const order = { error: 0, warn: 1, info: 2 };
const out = [];
out.push('# 기획 데이터 검사 결과', '');
out.push(`- 대상: \`${path.relative(process.cwd(), root) || '.'}\` · 확정 때 필수 칸: ${requiredSlots.join('·')}`);
out.push(`- **오류 ${errors} · 경고 ${warns}**`);
out.push(`- 정보: 기능 ${defined.F.size} · 수용 기준 ${defined.AC.size} · 결정 ${defined.D.size} · 질문 ${defined.Q.size} (열림 ${openQs.length}: ${Object.entries(byRole).map(([r, n]) => `${r} ${n}`).join(', ') || '없음'}) · 회의 ${defined.M.size} · 회의 인용 ${citeCount} · [추정] ${guess}`);
out.push('');
const shown = findings.sort((a, b) => order[a.level] - order[b.level] || a.rule.localeCompare(b.rule));
if (shown.length) { out.push('| 규칙 | 수준 | 대상 | 내용 |', '|-|-|-|-|'); for (const f of shown) out.push(`| ${f.rule} | ${f.level} | ${f.target} | ${f.msg} |`); }
else out.push('걸린 규칙이 없어요.');
out.push('', '규칙: P-01 ID 형식·중복 / P-02 없는 ID 참조 / P-03 회의 인용이 원문에 있는지 / P-04 결정 / P-05 질문 / P-06 기능 / P-07 제품 요약 / P-08 유저플로우 연결선 / P-09 예외 화면 메모 / P-10 주석');
console.log(out.join('\n'));
process.exit(errors ? 1 : 0);
