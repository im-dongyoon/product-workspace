// 와이어프레임 원본(design/wireframes/S-000.md)과 피그마 기록(design/figma-links.md) 읽기.
import { frontmatter, sections, tableRows, none } from '../../../../scripts/lib/project.mjs';

export const KINDS = ['상단바', '상단 버튼', '제목', '글', '안내', '입력', '선택', '사진', '지도', '카드', '목록', '버튼', '보조 버튼', '링크', '탭바'];
export const MUST_GO = ['버튼', '보조 버튼', '링크', '상단 버튼'];   // 누르면 어디로 가는지 꼭 있어야 하는 것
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
export const goIds = (go) => (go.match(/S-\d{3}/g) || []);

export function readLinks(p) {
  const text = p.rd('design/figma-links.md');
  if (!text) return null;
  const s = sections(text);
  const rows = (t) => tableRows(s[t]).map(r => ({ id: r[0], node: none(r[1]) ? '' : r[1], date: r[2] || '', by: r[3] || '' }));
  return { text, screens: rows('화면'), flows: rows('플로우 차트') };
}
