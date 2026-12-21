#!/usr/bin/env node
// 어떤 ID가 바뀌었을 때 영향받는 곳을 찾는다.
// 사용: node impact.mjs <ID> [프로젝트 루트]   예: node impact.mjs F-002 .
// 1단계: ID를 직접 가리키는 줄 / 2단계: 그 줄에 함께 나온 다른 ID (다음으로 살펴볼 곳)
import fs from 'node:fs';
import path from 'node:path';
const id = process.argv[2];
const root = path.resolve(process.argv[3] || '.');
if (!id) { console.log('사용: node impact.mjs <ID> [프로젝트 루트]'); process.exit(1); }
const files = [];
const walk = (d) => { const p = path.join(root, d); if (!fs.existsSync(p)) return; for (const e of fs.readdirSync(p, { withFileTypes: true })) { const r = path.join(d, e.name); if (e.isDirectory()) walk(r); else if (e.name.endsWith('.md') && !e.name.startsWith('_')) files.push(r); } };
walk('product'); walk('design'); walk('tech');
const kind = (f) => f.includes('features') ? '기능' : f.includes('flows') ? '유저플로우' : f.includes('questions') ? '질문' : f.includes('decisions') ? '결정' : f.includes('policies') ? '정책' : f.includes('meetings') ? '회의' : f.startsWith('design') ? '디자인' : f.startsWith('tech') ? '기술' : f.includes('overview') ? '제품 요약' : f.includes('metrics') ? '측정' : '기타';
const re = new RegExp(`\\b${id.replace(/[-]/g, '\\-')}\\b`);
const idRe = /\b(F-\d{3}|Q-\d{3}|D-\d{3}|S-\d{3}|PL-\d{2}|AC-F\d{3}-\d+)\b/g;
const hits = []; const next = new Map();
for (const f of files) {
  const lines = fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n').replace(/<!--[\s\S]*?-->/g, '').split('\n');
  lines.forEach((l, i) => { if (!re.test(l)) return; hits.push({ f, kind: kind(f), line: i + 1, text: l.trim().slice(0, 140) });
    for (const m of l.matchAll(idRe)) if (m[1] !== id && !m[1].startsWith('M-')) next.set(m[1], (next.get(m[1]) || 0) + 1); });
}
const out = [`# ${id} 영향 찾기`, '', `- 직접 가리키는 곳 ${hits.length}줄 (${new Set(hits.map(h => h.f)).size}개 파일)`, ''];
const byKind = {}; for (const h of hits) (byKind[h.kind] ||= []).push(h);
for (const [k, hs] of Object.entries(byKind)) { out.push(`## ${k}`); for (const h of hs) out.push(`- \`${h.f}:${h.line}\` ${h.text}`); out.push(''); }
if (next.size) { out.push('## 다음으로 살펴볼 곳 (같은 줄에 함께 나온 ID)'); out.push([...next.entries()].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} (${v})`).join(' · ')); }
console.log(out.join('\n'));
