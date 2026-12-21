#!/usr/bin/env node
// 열린 질문을 우선순위대로 보여 준다.
// 사용: node next-questions.mjs [프로젝트 루트] [--to 역할] [--n 개수]
// 점수 = 막는 것 수 × 10 + 첫 출시 기능이면 10 + 종류 가중치 (refine-knowledge.md 4절)
import fs from 'node:fs';
import path from 'node:path';
const args = process.argv.slice(2);
const root = path.resolve(args.find(a => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--to' && args[args.indexOf(a) - 1] !== '--n') || '.');
const to = args.includes('--to') ? args[args.indexOf('--to') + 1] : null;
const cfg = fs.existsSync(path.join(root, 'project.config')) ? fs.readFileSync(path.join(root, 'project.config'), 'utf8').replace(/\r\n/g, '\n') : '';
function rulesOf(cfg) {
  const out = {}; const m = cfg.match(/^rules:\s*\n((?:[ \t]+.*\n?)*)/m); if (!m) return out;
  for (const line of m[1].split('\n')) { const kv = line.match(/^\s+(\w+):\s*(.*?)\s*(#.*)?$/); if (!kv) continue; let v = kv[2];
    if (/^\[.*\]$/.test(v)) v = v.slice(1, -1).split(',').map(s => s.trim()).filter(Boolean);
    else if (/^\d+$/.test(v)) v = Number(v); else if (v === 'true' || v === 'false') v = v === 'true'; else v = v.replace(/^"|"$/g, '');
    out[kv[1]] = v; }
  return out;
}
const rules = rulesOf(cfg);
const n = args.includes('--n') ? Number(args[args.indexOf('--n') + 1]) : (rules.questions_per_round || 5);
const fm = (t) => { const m = t.match(/^---\n([\s\S]*?)\n---/); const o = {}; if (!m) return o; for (const l of m[1].split('\n')) { const kv = l.match(/^(\w+):\s*(.*?)\s*(#.*)?$/); if (kv) { let v = kv[2]; if (/^\[.*\]$/.test(v)) v = v.slice(1, -1).split(',').map(s => s.trim()).filter(Boolean); o[kv[1]] = v; } } return o; };
const dir = (d) => { try { return fs.readdirSync(path.join(root, d)).filter(f => f.endsWith('.md') && !f.startsWith('_')); } catch { return []; } };
const feats = Object.fromEntries(dir('product/features').map(f => { const h = fm(fs.readFileSync(path.join(root, 'product/features', f), 'utf8').replace(/\r\n/g, '\n')); return [h.id, h]; }));
const W = { '충돌형': 8, '범위형': 6, '기술→기획형': 5, '빈칸형': 4, '선택형': 3, '확인형': 2 };
const qs = dir('product/questions').map(f => {
  const t = fs.readFileSync(path.join(root, 'product/questions', f), 'utf8').replace(/\r\n/g, '\n'); const h = fm(t);
  const title = (t.match(/^# (Q-\d{3}.*)$/m) || [])[1] || h.id;
  const blocks = new Set([h.target, ...(Array.isArray(h.blocks) ? h.blocks : [])].filter(Boolean));
  const firstRelease = [...blocks].some(id => feats[id] && feats[id].release === '첫 출시') ? 10 : 0;
  const score = blocks.size * 10 + firstRelease + (W[h.type] || 0);
  return { ...h, title, score, blocks: [...blocks] };
}).filter(q => q.status === '열림' && (!to || q.to === to)).sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
const out = [`# 다음 질문${to ? ` · ${to}` : ''} (최대 ${n}개)`, ''];
if (!qs.length) out.push('열린 질문이 없어요.');
else { out.push('| 순위 | 질문 | 받는 역할 | 종류 | 막는 것 | 점수 |', '|-|-|-|-|-|-|'); qs.slice(0, n).forEach((q, i) => out.push(`| ${i + 1} | ${q.title} | ${q.to} | ${q.type} | ${q.blocks.join(', ')} | ${q.score} |`)); if (qs.length > n) out.push('', `그 밖에 ${qs.length - n}개`); }
console.log(out.join('\n'));
