// 와이어프레임 원본(design/wireframes/S-000.md)과 피그마 기록(design/figma-links.md) 읽기.
import { frontmatter, sections, tableRows, none } from '../../../../scripts/lib/project.mjs';

export const KINDS = ['상단바', '상단 버튼', '제목', '글', '안내', '입력', '선택', '사진', '지도', '카드', '목록', '버튼', '보조 버튼', '링크', '탭바'];
export const MUST_GO = ['버튼', '보조 버튼', '링크', '상단 버튼'];   // 누르면 어디로 가는지 꼭 있어야 하는 것
export const CAN_GO = [...MUST_GO, '카드', '목록', '사진', '지도'];      // 다른 화면으로 갈 수 있는 것. 그림에 도착 ID가 나온다
export const STAY = ['입력', '선택'];                                  // 누르지만 화면은 그대로인 것
export const WORDS = ['뒤로', '닫기', '이전 화면', '그대로'];       // 화면 ID 대신 쓸 수 있는 말

export function readWireframes(p) {
  return p.ls('design/wireframes').map(file => {
    const text = p.rd(`design/wireframes/${file}`); const s = sections(text);
    const elements = tableRows(s['요소']).map(r => {
      const raw = r[1] || ''; const rep = raw.match(/\s*×(\d+)$/);
      return { kind: r[0], text: raw.replace(/\s*×\d+$/, ''), times: rep ? Number(rep[1]) : 1, go: none(r[2]) ? '' : r[2], memo: r[3] || '', cells: r.length };
    });
    return { file, id: frontmatter(text).screen, heading: (text.match(/^# (.+)$/m) || [])[1] || '', action: s['주요 행동'] || '', elements };
  });
}
// 도착 칸은 화면 ID만, 또는 정해 둔 말 하나만. 하나라도 틀리면 통째로 틀린 것으로 본다 (S-0029를 S-002로 읽지 않게)
export const goIds = (go) => { const t = (go || '').split(/[\s,/]+/).filter(Boolean); return t.length && t.every(x => /^S-\d{3}$/.test(x)) ? t : []; };

export function readLinks(p) {
  const text = p.rd('design/figma-links.md');
  if (!text) return null;
  const s = sections(text);
  const rows = (t) => tableRows(s[t]).map(r => ({ id: r[0], node: none(r[1]) ? '' : r[1], date: r[2] || '', by: r[3] || '' }));
  return { text, screens: rows('화면'), flows: rows('플로우 차트') };
}
