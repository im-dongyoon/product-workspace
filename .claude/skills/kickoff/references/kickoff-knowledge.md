# kickoff 전문 지식

회의록에서 기획을 셋업할 때의 판단 기준. 출처 종류: [사실] 1차 자료 확인 / [관행] 통용되나 근거 약함 / [우리 기준] 사람이 고친 이유를 쌓은 것 (11절). 출처 번호는 10절.

마지막 확인: 2026-11-19

---

## 1. kickoff의 목표

- 결과물의 기준은 "완성된 기획서"가 아니라 **"근거 있는 초안 + 무엇을 물어야 하는지 정확한 질문 목록"**이다 [우리 기준]
- 실제로 단단해지는 건 `refine` 루프에서다. kickoff가 빈칸을 지어내 채우면 루프가 돌 재료(질문)가 사라진다

## 2. 원문 다루기

- 원문은 근거다. 말을 고치거나 요약으로 바꾸지 않는다. 형식만 맞춘다 [우리 기준]
- 인용 형식: `[M-001 47:10 "원문 그대로"]`. 시간이 없는 요약은 줄 번호 `[M-001 L12 "원문"]`
- 인용은 짧게, 그 결정·사실을 뒷받침하는 핵심 구절만. `scripts/check-product.mjs`가 원문에 실제로 있는지 확인한다 (P-03)
- 결정을 기록할 때 사람 이름은 쓰지 않는다. 누가가 아니라 무엇을 정했는지 [우리 기준]

## 3. 뽑기: 다섯 가지와 판별 기준

| 종류 | 판별 기준 | 예 |
|-|-|-|
| 아이디어 | 해 보자는 제안. 아직 동의 신호가 없음 | "반려 물품 공동구매는?" |
| 결정 · 확정 | 합의 표현("~로 가자", "~하자", "그렇게 해") + 반대 없음, 또는 다른 사람이 받아서 진행 | "그래, 산책 매칭으로 가자" → "좋아" |
| 결정 · 미정 | 제안했으나 찬반이 갈리거나 결론 없이 다음 주제로 넘어감 | "후기도 있어야지" / "처음엔 너무 많아" → 결론 없음 |
| 결정 · 기각 | 명시적 배제("빼자", "나중에", "안 해") | "공구는 나중에" |
| 질문 · 빈칸 | 누가 물었는데 답이 없었던 것, 기능에 꼭 필요한데 아무도 말하지 않은 것 | "하루에 몇 번까지 요청할 수 있어?" (답 없음) |
| 가정 | "~일 거야", "~할걸" 같은 믿음. 사실처럼 말해도 근거가 없으면 가정 | "30분이나 한 시간이 제일 많을 거야" |
| 숫자 | 목표치·한도·기간. **목표인지 추정인지** 구분 | "40% 정도면 될 듯" = 목표 후보, 확정 아님 |

- [사실] 결정 기록은 상태를 가진다. 제안·승인·대체 같은 상태를 두면 결정이 늘어도 현재 상태가 분명하다 (S1, S2). 우리는 확정·미정·기각·대체됨 4개를 쓴다
- [사실] 결정 기록에 결정의 확신 정도를 남기면 나중에 다시 볼 때 쓸모 있다 (S2). 숫자에 "정도", "~듯"이 붙으면 확신이 낮은 것으로 보고 확인 질문을 만든다
- 애매하면 확정으로 올리지 않는다. 미정 + 확인 질문이 기본 [우리 기준]

## 4. 판정: 서비스가 하나로 모였나

- 모인 신호: 서비스 하나를 두고 합의 표현이 있고, 이후 대화가 그 서비스의 세부(기능·대상·범위)로 이어짐
- 안 모인 신호: 후보 여럿을 오가다 끝남, "다음에 정하자", 합의 표현이 없음
- 판정은 혼자 내리지 않는다. 근거 인용과 함께 확인 질문 하나로 묻는다

## 5. 후보 비교 (모이지 않았을 때)

`product/candidates.md`의 칸과 근거:

| 칸 | 왜 이 칸인가 |
|-|-|
| 문제 | [사실] 해결책이 아니라 문제가 혁신의 공간을 만든다. 가장 급한 문제 1~3개만 (S3) |
| 대상 (첫 사용자) | [사실] 초기에는 고객군과 문제, 두 칸에 집중하는 것이 사업 모델을 받치는 기둥이다 (S4) |
| 지금 쓰는 대안 | [사실] 대부분의 문제에는 이미 대안이 있고, 뻔한 경쟁자가 아닐 수 있다 (S3) |
| 가장 위험한 가정 | [사실] "이 아이디어가 되려면 무엇이 참이어야 하나"를 묻고, 틀리면 사업이 실패하는 가정을 가장 중요하게 본다 (S5) |
| 그 가정의 근거 | [사실] 가정은 중요도와 근거(관찰 가능한 증거 유무)로 나눈다. 목소리 큰 사람이 아니라 증거가 기준 (S5) |
| 가장 싸게 검증하는 방법 | 위험한 가정 중 근거가 없는 것부터 실험한다 (S5) |
| 정해 둔 기간 안에 되는가 | [사실] 기간은 추정이 아니라 미리 정한 시간 예산이고, 해결책의 범위를 정하는 제약이다 (S6) |

- 수치 비교(점수)가 필요하면 RICE를 쓸 수 있다. 단 [사실] RICE의 Reach는 실제 측정치를 쓰라고 하고, 근거가 없으면 Confidence를 낮추라고 한다 (S7). 첫 회의 단계에는 측정치가 없으므로 점수를 단정하지 말고 Confidence 50% 이하로 표시한다
- 고르기 질문은 2~3개. 예: "첫 사용자는 누구로 할까요?", "8주 안에 검증 가능한 쪽은?"

## 6. 제품 요약 쓰기

| 칸 | 기준 |
|-|-|
| 한 줄 | 누구의 어떤 문제를 무엇으로. 회의에서 나온 말을 우선 |
| 문제 | 문제와 해결책을 항상 같이 제시한다. 해결책부터 들어가면 왜 만드는지 놓친다 [사실] (S8) |
| 대상 | 첫 사용자를 좁게. 역할이 여럿이면 역할마다 |
| 성공 기준 | [사실] 제품 성과(고객 행동·감정)가 발견 단계에 맞는 범위다. 매출 같은 사업 성과나 기능 하나의 사용률보다 낫다 (S9). `rules.success_format`과 `product/context.md`의 기준을 따른다. 심사·계약처럼 외부 기준이 있으면 그것이 우선 |
| 기간 | [사실] 정해 둔 시간 예산 (S6). 회의에서 안 나왔으면 질문 |
| 첫 출시 범위 | 기능 ID 목록과 포함 여부 |
| 안 하는 것 | [사실] 기간에 맞추려고 일부러 빼는 기능·사용 사례를 명시한다 (S8). 회의의 기각 결정이 여기로 |
| 위험·모르는 것 | [사실] 기술적 미지수, 풀리지 않은 디자인 문제, 잘못 이해한 의존 관계가 일정을 몇 배로 늘린다. 미리 찾아 적는다 (S10) |

## 7. 기능 뽑기

- 기능 = 사용자가 할 수 있게 되는 일 하나. 회의에서 직접 나온 것만. 암시된 것은 [추정] + 확인 질문
- 9칸은 근거가 있는 칸만 채운다. 나머지는 비워 두고 '열린 질문'에 Q 번호
- 수용 기준은 회의에서 나온 조건만 (예: "하루 안에 답 없으면 자동 취소" → AC). 지어내지 않는다
- release: 회의에서 첫 출시라고 말했거나 핵심 흐름에 꼭 필요한 것만 '첫 출시'. 애매하면 '검토' + 범위형 질문

## 8. 질문 만들기

- 질문 형식·우선순위는 `refine` 지식을 따른다
- 그 자리에서 묻는 건 막는 질문 3~5개. 나머지는 파일로 남긴다
- 미정 결정마다 질문 하나. [추정]마다 확인 질문 하나 (단, 사소한 표현 추정은 묶는다)

## 9. 흔한 실수 [관행]

| 실수 | 대신 |
|-|-|
| 회의의 열띤 아이디어를 확정으로 기록 | 합의 신호를 확인. 없으면 미정 |
| "정도", "~듯"이 붙은 숫자를 목표로 확정 | 목표 후보 + 확인 질문 |
| 회의에 없는 기능·정책을 "당연히 필요해서" 추가 | [추정] + 질문, 또는 아예 다음 단계로 |
| 원문을 요약해서 저장 | 원문 그대로, 형식만 |
| 후보가 안 모였는데 하나를 골라 셋업 | 후보 비교 + 고르기 질문 |
| 질문 20개를 한 번에 물음 | 막는 것 3~5개만 묻고 나머지는 파일로 |

## 10. 출처

| ID | 출처 | URL |
|-|-|-|
| S1 | Michael Nygard, Documenting Architecture Decisions (2011) / GDS Way 요약 | https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions · https://gds-way.digital.cabinet-office.gov.uk/standards/architecture-decisions.html |
| S2 | Microsoft Azure Well-Architected, Maintain an architecture decision record | https://learn.microsoft.com/en-us/azure/well-architected/architect-role/architecture-decision-record |
| S3 | Ash Maurya, What is a Lean Canvas? (2024) | https://ashmaurya.com/blog/what-is-lean-canvas |
| S4 | Ash Maurya, Reorder your Chain of Beliefs with a leaner Lean Canvas (2019) | https://ashmaurya.com/blog/reorder-your-chain-of-beliefs-with-a-leaner-lean-canvas |
| S5 | David Bland (Strategyzer), How Assumptions Mapping Can Focus Your Teams (2020) | https://www.strategyzer.com/library/how-assumptions-mapping-can-focus-your-teams-on-running-experiments-that-matter |
| S6 | Basecamp, Shape Up · Set Boundaries (appetite) | https://basecamp.com/shapeup/1.2-chapter-03 |
| S7 | Intercom, RICE prioritization | https://www.intercom.com/blog/rice-simple-prioritization-for-product-managers |
| S8 | Basecamp, Shape Up · Write the Pitch (problem, appetite, solution, rabbit holes, no-gos) | https://basecamp.com/shapeup/1.5-chapter-06 |
| S9 | Teresa Torres, Opportunity Solution Trees (2023) | https://www.producttalk.org/opportunity-solution-trees/ |
| S10 | Basecamp, Shape Up · Risks and Rabbit Holes | https://basecamp.com/shapeup/1.4-chapter-05 |

## 11. 우리 기준

<!-- 사람이 kickoff 결과를 고친 이유를 한 줄씩. 형식: - [우리 기준] 기준 (YYYY-MM-DD, 고친 사람의 말 원문 짧게) -->
