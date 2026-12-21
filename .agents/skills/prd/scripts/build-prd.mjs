#!/usr/bin/env node
// 제품 요약과 기능 파일에서 PRD 한 문서를 만든다. 내용은 원본에서만 고친다.
// 사용: node build-prd.mjs [프로젝트 루트] [--sources] [--check]
//   --sources: 회의 인용까지 남긴다 (기본은 읽기 쉽게 뺀다. [추정]은 항상 남긴다)
//   --check:   exports/prd.md가 최신인지만 확인
import fs from 'node:fs';
import path from 'node:path';
import { open, config, frontmatter, sections, tableRows, stripComments, body } from '../../../../scripts/lib/project.mjs';

const args = process.argv.slice(2); const keep = args.includes('--sources');
const p = open(args.find(a => !a.startsWith('--')));
const ovText = p.rd('product/overview.md');
if (!ovText) { console.log('product/overview.md가 없어요. kickoff 스킬을 먼저 돌려요'); process.exit(1); }
const ov = sections(ovText), ovH = frontmatter(ovText); const problems = [], blanks = [];
const ID = '(?:F|Q|D|S|M)-\\d{3}|AC-F\\d{3}-\\d+|PL-\\d{2}';
const clean = (t) => keep ? (t || '').trim() : (t || '')
  .replace(/\s*→?\s*\[M-\d{3}\s[^\]]*\]/g, '').replace(/\s*→?\s*\[Q-\d{3} 답\]/g, '')
  .replace(new RegExp(`\\s*\\((?:${ID})(?:,\\s*(?:${ID}))*\\)`, 'g'), '').replace(/[ \t]+$/gm, '').trim();
const slot = (name) => {
  // '- 라벨:' 뒤가 빈 줄은 뺀다
  const t = clean((ov[name] || '').split('\n').filter(l => !/^\s*-\s*[^:]+:\s*$/.test(l)).join('\n'));
  if (!t) { blanks.push(name); return '_아직 비어 있음_'; }
  return t;
};
const feats = p.ls('product/features').map(f => { const text = p.rd(`product/features/${f}`); return { ...frontmatter(text), text, s: sections(text) }; }).filter(f => f.id);
const cell = new Map(tableRows(ov['첫 출시 범위']).map(r => [r[0], r[2] || '']));
// 첫 출시인지는 기능 파일의 release가 기준. 제품 요약 표와 다르면 멈춘다
const LEAD = { '첫 출시': /^포함/, '다음': /^다음/, '보류': /^보류/, '검토': /^검토/ };
for (const f of feats) {
  if (!cell.has(f.id)) problems.push(`${f.id} ${f.name}: 제품 요약 '첫 출시 범위' 표에 없어요`);
  else if (LEAD[f.release] && !LEAD[f.release].test(cell.get(f.id))) problems.push(`${f.id} ${f.name}: 기능 파일은 '${f.release}', 제품 요약은 '${cell.get(f.id)}'`);
}
for (const id of cell.keys()) if (id && !feats.some(f => f.id === id)) problems.push(`${id}: 제품 요약에는 있는데 기능 파일이 없어요`);
const core = feats.filter(f => f.core === 'true'), now = feats.filter(f => f.release === '첫 출시'), later = feats.filter(f => f.release !== '첫 출시');
if (feats.length && !core.length) problems.push('핵심 기능이 없어요. 기능 파일 머리에 core: true를 적어요');
if (problems.length) { console.log(['PRD를 만들지 않았어요. 원본을 먼저 고쳐요', ...problems.map(x => `- ${x}`)].join('\n')); process.exit(1); }

const reqs = (f) => [...stripComments(body(f.text)).matchAll(/^### R-\d+\s+(.+)$/gm)].map(m => clean(m[1]));
const why = (f) => clean(((f.s['왜'] || '').match(/^- 문제:\s*(.+)$/m) || [])[1]);
const acs = (f) => [...stripComments(f.text).matchAll(/^- \[[ xX]\] AC-F\d{3}-\d+\s+(.+)$/gm)].map(m => clean(m[1]));
const note = (f) => clean(cell.get(f.id)).replace(/^(포함|다음 단계|다음|보류|검토)[.,]?\s*/, '').replace(/^\((.*)\)$/, '$1').trim();
const row = (...c) => `| ${c.map(x => (x || '').replace(/\|/g, '/')).join(' | ')} |`;
const table = (head, rows) => rows.length ? [row(...head), `|${head.map(() => '-').join('|')}|`, ...rows.map(r => row(...r))].join('\n') : '없음';

const out = [];
out.push(`# ${config(p).name || '제품'} PRD`, '', slot('한 줄'), '');
out.push(`> 상태: ${ovH.status || '-'}${ovH.updated ? ` · 기준일 ${ovH.updated}` : ''} · [추정]은 AI가 채워 아직 확인하지 않은 내용이에요.`, '');
out.push('## 1. 타겟과 문제', '', '### 타겟', '', slot('대상'), '', '### 문제', '', slot('문제'), '');
out.push('## 2. 목표', '', slot('목표'), '', '### 목표를 이뤘는지 보는 기준', '', slot('성공 기준'), '');
out.push('## 3. 핵심 기능', '');
for (const f of core) {
  const r = reqs(f), a = acs(f);
  out.push(`### ${f.name}`, '', ...(why(f) ? [`푸는 문제: ${why(f)}`, ''] : []), '사용자가 할 수 있는 일', '', ...(r.length ? r.map(x => `- ${x}`) : ['_아직 비어 있음_']), '');
  if (!r.length) blanks.push(`${f.id} 요구사항`);
  if (a.length) out.push('이렇게 되면 완성', '', ...a.map(x => `- ${x}`), '');
}
out.push('## 4. 기능 범위', '', ...(ov['기간'] ? [`기간: ${slot('기간')}`, ''] : []));
out.push('### 이번에 만들 것', '', table(['기능', '핵심', '사용자가 할 수 있는 일', '메모'], now.map(f => [f.name, f.core === 'true' ? '핵심' : '', reqs(f).join(' / '), note(f)])), '');
const when = { '다음': '다음 단계', '보류': '보류', '검토': '아직 정하지 않음' };
out.push('### 뒤로 미룰 것', '', table(['기능', '언제', '이유'], later.map(f => [f.name, when[f.release] || f.release, note(f)])), '');
const drop = (ov['안 하는 것'] || '').split('\n').filter(l => /^\s*-\s*\S/.test(l)).map(clean).filter(l => !later.some(f => l.replace(/^\s*-\s*/, '') === f.name));
out.push('### 하지 않는 것', '', drop.length ? drop.join('\n') : '없음', '');
const qs = p.ls('product/questions').map(f => p.rd(`product/questions/${f}`)).map(t => ({ ...frontmatter(t), title: ((t.match(/^# (.+)$/m) || [])[1] || '') })).filter(q => q.status === '열림');
const mine = qs.filter(q => q.target === 'overview' || now.some(f => f.id === q.target || (Array.isArray(q.blocks) && q.blocks.includes(f.id))));
if (mine.length) out.push('## 아직 정하지 않은 것', '', ...mine.map(q => `- ${q.title} (${q.to})`), '');
const md = out.join('\n').replace(/\n{3,}/g, '\n\n');

const file = path.join(p.root, 'exports', 'prd.md');
if (args.includes('--check')) { const same = fs.existsSync(file) && fs.readFileSync(file, 'utf8') === md; console.log(same ? 'PRD가 최신이에요' : 'PRD가 원본과 달라요. --check 없이 다시 돌려요'); process.exit(same ? 0 : 1); }
fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, md);
console.log(`PRD → ${path.relative(process.cwd(), file)}${blanks.length ? `\n빈 칸: ${blanks.join(', ')}` : ''}`);
