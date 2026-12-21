#!/usr/bin/env node
// IA 검사. 사용: node check-ia.mjs [프로젝트 루트]
// 읽는 파일: project.config, product/features/*.md, product/flows/*.md, design/ia.md
// 결과: 마크다운 보고서를 출력. 오류가 있으면 종료 코드 1.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] || '.');
const read = (p) => { try { return fs.readFileSync(path.join(root, p), 'utf8').replace(/\r\n/g, '\n'); } catch { return null; } };
const list = (dir) => { try { return fs.readdirSync(path.join(root, dir)).filter(f => f.endsWith('.md') && !f.startsWith('_')); } catch { return []; } };

const findings = [];
const add = (rule, level, target, msg) => findings.push({ rule, level, target, msg });

// ---------- 읽기 ----------
const cfg = read('project.config') || '';
function rulesOf(cfg) {
  const out = {}; const m = cfg.match(/^rules:\s*\n((?:[ \t]+.*\n?)*)/m); if (!m) return out;
  for (const line of m[1].split('\n')) { const kv = line.match(/^\s+(\w+):\s*(.*?)\s*(#.*)?$/); if (!kv) continue; let v = kv[2];
    if (/^\[.*\]$/.test(v)) v = v.slice(1, -1).split(',').map(s => s.trim()).filter(Boolean);
    else if (/^\d+$/.test(v)) v = Number(v); else if (v === 'true' || v === 'false') v = v === 'true'; else v = v.replace(/^"|"$/g, '');
    out[kv[1]] = v; }
  return out;
}
const rules = rulesOf(cfg);
const commonScreens = Array.isArray(rules.common_screens) ? rules.common_screens : ['오류'];
const cfgPlatform = (cfg.match(/^platform:\s*(\w+)/m) || [])[1] || 'app';

function frontmatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---/);
  const out = {};
  if (!m) return out;
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^(\w+):\s*(.*?)\s*(#.*)?$/);
    if (kv) out[kv[1]] = kv[2];
  }
  return out;
}

const features = list('product/features').map(f => {
  const fm = frontmatter(read(`product/features/${f}`));
  return { file: f, id: fm.id, name: fm.name || '', release: fm.release || '', status: fm.status || '' };
}).filter(f => f.id);
const featureIds = new Set(features.map(f => f.id));

const flows = list('product/flows').map(f => {
  const text = read(`product/flows/${f}`);
  const blocks = [...text.matchAll(/```mermaid([\s\S]*?)```/g)].map(m => m[1]).join('\n');
  return {
    file: f,
    ids: [...new Set(blocks.match(/S-\d{3}/g) || [])],
    candidates: [...blocks.matchAll(/\[\[새 화면 후보:\s*([^\]]+)\]\]/g)].map(m => m[1].trim()),
  };
});

const iaText = read('design/ia.md');
if (!iaText) {
  console.log('# IA 검사\n\n`design/ia.md`가 없어요. `ia` 스킬로 먼저 만들어 주세요.');
  process.exit(1);
}
const iaFm = frontmatter(iaText);
const platform = iaFm.platform || cfgPlatform;

function section(title) {
  const parts = iaText.split(/^## /m);
  const hit = parts.find(p => p.startsWith(title));
  return hit ? hit.slice(title.length) : "";
}
function table(sec) {
  return sec.split('\n')
    .filter(l => l.trim().startsWith('|'))
    .map(l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim()))
    .filter((r, i) => i > 0 && !r.every(c => /^:?-+:?$/.test(c)));
}
const none = (v) => !v || v === '-' || v === '—';

const nav = table(section('이동 구조')).map(r => ({ where: r[0], name: r[1], basis: r[2], first: r[3] }));
const screens = table(section('화면 목록')).map(r => ({
  id: r[0], name: r[1], where: r[2], parent: r[3], kind: r[4], feature: r[5], access: r[6], entry: r[7],
}));
const entries = table(section('진입점')).map(r => ({ entry: r[0], dest: r[1], back: r[2] }));
const byId = new Map(screens.map(s => [s.id, s]));
const navFirst = new Set(nav.map(n => n.first));

// ---------- 규칙 ----------
// IA-01 ID 형식·중복
const seen = new Set();
for (const s of screens) {
  if (!/^S-\d{3}$/.test(s.id)) add('IA-01', 'error', s.id, '화면 ID 형식이 S-000이 아니에요');
  if (seen.has(s.id)) add('IA-01', 'error', s.id, '화면 ID가 중복돼요');
  seen.add(s.id);
}
// IA-02 상위 존재
for (const s of screens) if (!none(s.parent) && !byId.has(s.parent)) add('IA-02', 'error', s.id, `상위 화면 ${s.parent}가 화면 목록에 없어요`);
// IA-03 기능 연결
for (const s of screens) {
  const ids = (s.feature || '').split(/[,\s]+/).filter(Boolean);
  for (const f of ids) if (f !== '공통' && !featureIds.has(f)) add('IA-03', 'error', s.id, `기능 ${f}가 기능 목록에 없어요`);
  if (!ids.length) add('IA-03', 'error', s.id, '연결된 기능이 없어요 (공통 화면이면 "공통")');
}
// IA-04 첫 출시 기능마다 화면
for (const f of features.filter(f => f.release === '첫 출시')) {
  if (!screens.some(s => (s.feature || '').includes(f.id))) add('IA-04', 'error', f.id, `첫 출시 기능 '${f.name}'에 연결된 화면이 없어요`);
}
// IA-05 최상위 목적지 수 (앱)
if (platform === 'app' || platform === 'both') {
  const n = nav.length;
  if (n < 3) add('IA-05', 'warn', '이동 구조', `최상위 목적지 ${n}개. Material은 3개 미만이면 내비게이션 바 대신 탭을 권해요`);
  if (n > 5) add('IA-05', 'warn', '이동 구조', `최상위 목적지 ${n}개. Material은 최대 5개, Apple은 'More' 탭을 피하라고 해요`);
}
// IA-06 이동 구조 첫 화면 존재
for (const n of nav) if (!byId.has(n.first)) add('IA-06', 'error', n.name, `첫 화면 ${n.first}가 화면 목록에 없어요`);
// IA-07 플로우 ↔ IA
for (const fl of flows) {
  for (const id of fl.ids) if (!byId.has(id)) add('IA-07', 'error', fl.file, `플로우의 ${id}가 IA에 없어요`);
  for (const c of fl.candidates) add('IA-07', 'warn', fl.file, `'새 화면 후보: ${c}'가 남아 있어요. IA에 넣을지 정해야 해요`);
}
// IA-08 진입점
const isAreaStart = (id) => navFirst.has(id) || /앱 시작/.test(byId.get(id)?.entry || '');
for (const e of entries) {
  if (!byId.has(e.dest)) { add('IA-08', 'warn', e.entry, `도착 화면 ${e.dest}가 화면 목록에 없어요`); continue; }
  if (none(e.back)) { add('IA-08', 'warn', e.entry, '뒤로 가기 경로가 비어 있어요'); continue; }
  if (/이전 화면/.test(e.back)) continue;
  const pathIds = e.back.match(/S-\d{3}/g) || [];
  for (const id of pathIds) if (!byId.has(id)) add('IA-08', 'warn', e.entry, `뒤로 가기 경로의 ${id}가 화면 목록에 없어요`);
  const last = pathIds[pathIds.length - 1];
  if (last && byId.has(last) && !isAreaStart(last)) add('IA-08', 'warn', e.entry, `뒤로 가기 경로가 영역의 첫 화면이 아닌 ${last}에서 끝나요`);
  for (let i = 0; i < pathIds.length - 1; i++) {
    const cur = byId.get(pathIds[i]);
    if (cur && !none(cur.parent) && cur.parent !== pathIds[i + 1]) add('IA-08', 'warn', e.entry, `${pathIds[i]}의 상위는 ${cur.parent}인데 경로는 ${pathIds[i + 1]}로 가요`);
  }
}
// IA-09 필수 공통 화면 (rules.common_screens) + 알림 기능이 첫 출시면 알림 목록
const hasNotif = features.some(f => /알림/.test(f.name) && f.release === '첫 출시');
const needScreens = [...commonScreens, ...(hasNotif && !commonScreens.includes('알림 목록') ? ['알림 목록'] : [])];
for (const label of needScreens) {
  if (!screens.some(s => s.name.includes(label))) add('IA-09', 'warn', '공통 화면', `필요한 공통 화면 '${label}'이 없어요${label === '알림 목록' && !commonScreens.includes(label) ? ' (첫 출시에 알림 기능이 있어서)' : ' (rules.common_screens)'}`);
}
// IA-10 모달·시트 아래 화면
for (const s of screens) {
  const p = byId.get(s.parent);
  if (p && /모달|시트/.test(p.kind) && s.kind === '화면') add('IA-10', 'warn', s.id, `${p.kind}(${p.id}) 아래에 화면이 있어요. 모달 안 다단계는 피해요`);
}
// IA-11 고아 화면
for (const s of screens) {
  if (none(s.parent) && !navFirst.has(s.id) && none(s.entry) && !entries.some(e => e.dest === s.id)) add('IA-11', 'warn', s.id, '상위·이동 구조·진입점 어디에도 연결되지 않았어요');
}

// ---------- 정보 ----------
const depth = (s, seenD = new Set()) => (none(s.parent) || !byId.has(s.parent) || seenD.has(s.id)) ? 1 : 1 + depth(byId.get(s.parent), new Set([...seenD, s.id]));
const maxDepth = screens.length ? Math.max(...screens.map(s => depth(s))) : 0;

// ---------- 출력 ----------
const errors = findings.filter(f => f.level === 'error').length;
const warns = findings.filter(f => f.level === 'warn').length;
const lines = [];
lines.push('# IA 검사 결과');
lines.push('');
lines.push(`- 대상: \`${path.relative(process.cwd(), root) || '.'}\` · 필수 공통 화면 ${needScreens.join('·') || '없음'} · platform \`${platform}\` · IA 상태 \`${iaFm.status || '-'}\``);
lines.push(`- **오류 ${errors} · 경고 ${warns}**`);
lines.push(`- 정보: 화면 ${screens.length}개 · 최상위 목적지 ${nav.length}개 · 진입점 ${entries.length}개 · 최대 깊이 ${maxDepth} · 첫 출시 기능 ${features.filter(f => f.release === '첫 출시').length}개`);
lines.push('');
if (findings.length) {
  lines.push('| 규칙 | 수준 | 대상 | 내용 |');
  lines.push('|-|-|-|-|');
  for (const f of findings.sort((a, b) => (a.level === b.level ? a.rule.localeCompare(b.rule) : a.level === 'error' ? -1 : 1))) {
    lines.push(`| ${f.rule} | ${f.level} | ${f.target} | ${f.msg} |`);
  }
} else {
  lines.push('걸린 규칙이 없어요.');
}
lines.push('');
lines.push('규칙 설명: `.agents/skills/ia/references/ia-knowledge.md` 6절');
console.log(lines.join('\n'));
process.exit(errors ? 1 : 0);
