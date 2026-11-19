#!/usr/bin/env node
// .agents/skills (원본, Codex가 읽는 위치) → .claude/skills (Claude Code가 읽는 위치) 복사.
// 스킬을 고친 뒤 실행한다. --check 를 붙이면 두 폴더가 같은지만 확인한다 (CI용).
import fs from 'node:fs';
import path from 'node:path';
const src = '.agents/skills', dst = '.claude/skills';
const check = process.argv.includes('--check');
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const files = walk(src).map(f => path.relative(src, f));
let diff = 0;
for (const f of files) {
  const a = fs.readFileSync(path.join(src, f));
  const target = path.join(dst, f);
  const same = fs.existsSync(target) && Buffer.compare(a, fs.readFileSync(target)) === 0;
  if (same) continue;
  diff++;
  if (check) console.log(`다름: ${f}`);
  else { fs.mkdirSync(path.dirname(target), { recursive: true }); fs.writeFileSync(target, a); console.log(`복사: ${f}`); }
}
if (fs.existsSync(dst)) for (const f of walk(dst).map(f => path.relative(dst, f))) {
  if (!files.includes(f)) { diff++; if (check) console.log(`원본에 없음: ${f}`); else { fs.rmSync(path.join(dst, f)); console.log(`삭제: ${f}`); } }
}
console.log(diff ? `${check ? '맞지 않는 파일' : '맞춘 파일'} ${diff}개` : '두 폴더가 같아요');
process.exit(check && diff ? 1 : 0);
