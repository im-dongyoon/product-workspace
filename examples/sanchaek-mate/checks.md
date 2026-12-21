# 예시 검사 결과 (2026-12-21)

```
$ node scripts/check-product.mjs examples/sanchaek-mate
# 기획 데이터 검사 결과

- 대상: `examples/sanchaek-mate` · 확정 때 필수 칸: 동작·결과·예외·표시
- **오류 0 · 경고 0**
- 정보: 기능 6 · 수용 기준 6 · 결정 12 · 질문 14 (열림 13: 기획 8, 디자인 5) · 회의 1 · 회의 인용 62 · [추정] 61

걸린 규칙이 없어요.

규칙: P-01 ID 형식·중복 / P-02 없는 ID 참조 / P-03 회의 인용이 원문에 있는지 / P-04 결정 / P-05 질문 / P-06 기능 / P-07 제품 요약 / P-08 유저플로우 연결선 / P-09 예외 화면 메모

$ node .agents/skills/ia/scripts/check-ia.mjs examples/sanchaek-mate
# IA 검사 결과

- 대상: `examples/sanchaek-mate` · 필수 공통 화면 오류·알림 목록 · platform `app` · IA 상태 `작성 중`
- **오류 0 · 경고 1**
- 정보: 화면 16개 · 최상위 목적지 4개 · 진입점 6개 · 최대 깊이 3 · 첫 출시 기능 4개

| 규칙 | 수준 | 대상 | 내용 |
|-|-|-|-|
| IA-07 | warn | F-002.md | '새 화면 후보: 거절 시 근처 반려견 추천'가 남아 있어요. IA에 넣을지 정해야 해요 |

규칙 설명: `.agents/skills/ia/references/ia-knowledge.md` 6절

$ node .agents/skills/wireframe/scripts/check-wireframe.mjs examples/sanchaek-mate
# 와이어프레임 검사 결과

- 대상: `examples/sanchaek-mate` · platform `app`
- **오류 0 · 경고 0**
- 정보: 원본 16개 / IA 화면 16개 · 플로우 1개 · 피그마에 기록된 화면 0개

걸린 규칙이 없어요.

규칙 설명: `.agents/skills/wireframe/references/wireframe-knowledge.md` 5절

$ node .agents/skills/prd/scripts/build-prd.mjs examples/sanchaek-mate --check
PRD가 최신이에요

$ node .agents/skills/wireframe/scripts/build-figma.mjs examples/sanchaek-mate --check
피그마 재료 20개가 최신이에요

$ node .agents/skills/refine/scripts/next-questions.mjs examples/sanchaek-mate
# 다음 질문 (최대 5개)

| 순위 | 질문 | 받는 역할 | 종류 | 막는 것 | 점수 |
|-|-|-|-|-|-|
| 1 | Q-005 보호자가 요청을 거절하면 산책자에게 무엇을 보여 줘요? | 디자인 | 선택형 | F-002, S-014 | 33 |
| 2 | Q-007 한 계정이 보호자와 산책자를 둘 다 할 수 있어요? | 기획 | 선택형 | F-001, S-013 | 33 |
| 3 | Q-004 산책자 신원 확인을 첫 출시에 넣어요? | 기획 | 범위형 | F-001 | 26 |
| 4 | Q-003 산책자는 하루에 요청을 몇 번까지 보낼 수 있어요? | 기획 | 빈칸형 | F-002 | 24 |
| 5 | Q-014 산책 중 사진과 경로를 보호자는 어느 화면에서 봐요? | 디자인 | 빈칸형 | F-004 | 24 |

그 밖에 8개

$ node .agents/skills/refine/scripts/impact.mjs F-005 examples/sanchaek-mate
# F-005 영향 찾기

- 직접 가리키는 곳 9줄 (4개 파일)

## 결정
- `product/decisions.md:17` | D-010 | 기각 | 후기를 첫 출시에 넣는다 | 2026-11-19 | [M-001 33:40 "후기도 있어야 신뢰가 생기지"] → [Q-001 답] | F-005 | |

## 기능
- `product/features/F-005.md:2` id: F-005
- `product/features/F-005.md:9` # F-005 후기

## 제품 요약
- `product/overview.md:37` | F-005 | 후기 | 다음 단계. 처음부터 다 넣으면 너무 많음 [M-001 34:02 "처음부터 다 넣으면 너무 많아"] [Q-001 답] |

## 질문
- `product/questions/Q-001.md:5` target: F-005
- `product/questions/Q-001.md:6` blocks: [F-005]
- `product/questions/Q-001.md:19` - 수정안: F-005 release 검토 → 다음, status → 보류 / 제품 요약 첫 출시 표에서 F-005 '다음 단계' / D-010 기각
- `product/questions/Q-001.md:21` - 수정안: F-005 release → 첫 출시 / 제품 요약 첫 출시 표에 포함 / D-010 확정 / IA에 후기 화면 추가 질문
- `product/questions/Q-001.md:26` - 반영: F-005, 제품 요약 첫 출시 표, D-010 기각

## 다음으로 살펴볼 곳 (같은 줄에 함께 나온 ID)
D-010 (4) · Q-001 (2)

```
