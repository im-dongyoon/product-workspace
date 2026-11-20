# product-workspace

기획·디자인·개발(웹·앱·서버) 팀이 함께 쓰는 **프로젝트 데이터 레포** 템플릿.
프로젝트를 시작할 때 이 레포를 복사해서 쓴다. 복사한 레포는 그 프로젝트의 기획·디자인·기술 설계의 정본이 된다.

> 지금 상태: v0.3. `context`·`kickoff`·`refine`·`ia` 스킬과 기획 파일 양식이 완성된 샘플이고, 나머지 스킬·뷰어·CI는 만드는 중이다. 아래 표에 상태를 적어 두었다.

---

## 이 레포의 원칙

| 원칙 | 뜻 |
|-|-|
| 프로젝트 데이터의 정본 | 무엇을, 왜, 어떻게 만들기로 했는지가 여기 있다. 담당자·일정·작업 진행은 두지 않는다 (관리 도구는 선택: 없음 / Linear / GitHub Issues / Jira) |
| AI는 각자의 구독으로 | 팀원 각자의 Claude 또는 ChatGPT 구독으로 Claude Code·Codex를 쓴다. 서버, API 키, 크레딧이 없다 |
| 고치는 권한 = GitHub 권한 | 고치기는 AI 도구에서, 승인은 PR에서, 보기는 뷰어(예정)에서 |
| Figma는 예외 | 화면 모양의 정본은 Figma. 레포에는 화면 ID, 상태 목록, 프레임 링크, 디자인 값(토큰), 화면 문구가 있다 |
| 개발 레포는 별개 | 코드는 각 개발 레포에. 개발 레포에 바라는 것은 PR·브랜치 이름에 기능 ID(F-000)를 적는 것 하나 |

## 어디서 작업하나

IDE를 켤 필요 없다. 파일을 고치고 PR을 올리는 일은 AI 도구가 한다.

| 사람 | 작업하는 곳 |
|-|-|
| 개발자 | 터미널의 Claude Code 또는 Codex |
| 기획·디자인 (Claude 구독) | Claude 데스크톱 앱의 Code 탭, 또는 브라우저 claude.ai/code (클라우드 세션은 설치 없이 레포를 열고, 레포의 스킬·규칙이 그대로 적용된다) |
| 기획·디자인 (ChatGPT 구독) | Codex Cloud (chatgpt.com/codex, 데스크톱·모바일 앱) |
| 승인 | GitHub PR 화면 |

## 일하는 흐름

```
회의 → /kickoff (회의록 붙여 넣기) → 초안 + 질문 → PR 승인
                                          ↓
                         /refine 로 질문에 답 → AI가 영향받는 곳까지 고쳐 PR → 반복
                                          ↓
                    제품 확정 → /ia (디자인) · /tech-plan (개발)
                                          ↓
         기능마다: 스펙 + 유저플로우(기획) → 화면·시안·문구(디자인) → API 계약(서버) → 착수 가능
                                          ↓
                    개발 레포에서 구현 → /align 으로 어디까지 됐는지 맞춤 → 출시
```

사람이 하는 일은 세 가지: **회의, 질문에 답하기, PR 승인**. 정리·수정·진행 확인은 AI와 스크립트가 한다.

## 역할별 처음 할 일

| 역할 | 처음 할 일 | 주로 만드는 것 |
|-|-|-|
| 프로젝트 리드 | 이 레포 복사 → `product/context.md`에 컨텍스트 자유롭게 → `/context`로 규칙 승인 | 컨텍스트, 규칙 |
| 기획 | 첫 회의록을 `/kickoff`에 | 제품 요약, 기능 스펙, 유저플로우, 정책, 측정 계획 |
| 디자인 | 제품 확정 뒤 `/ia` | IA, 디자인 시스템, 화면 상태, 화면 문구 (시안은 Figma) |
| 서버 | 제품 확정 뒤 `/tech-plan` (예정) | 기술 기반, 데이터 모델, API 계약 |
| 웹·앱 | 착수 가능한 기능을 개발 레포에서 구현, 모르는 건 `/refine`으로 질문 | 코드 (개발 레포) |

## 스킬

| 스킬 | 하는 일 | 상태 |
|-|-|-|
| `context` | 자유 서술 컨텍스트 → 프로젝트 규칙 제안·승인 | **완성 (샘플)** |
| `kickoff` | 회의록 → 후보 비교 또는 기획 초안 + 질문 | **완성 (샘플)** |
| `refine` | 열린 질문에 답 → 영향받는 곳 수정 + 새 질문 | **완성 (샘플)** |
| `ia` | 화면 구조(IA): 탭, 화면 목록과 ID, 진입점, 공통 화면 | **완성 (샘플)** |
| `spec-new` · `spec-review` · `spec-confirm` | 기능 스펙·유저플로우 초안, 6관점 검토, 확정 | 예정 |
| `screens` | 기능별 필요한 화면·상태 목록 | 예정 |
| `tech-plan` · `tech-spec` | 기술 기반 / 기능별 API 계약·데이터 변경 | 예정 |
| `align` | 개발 레포 기준으로 진행 상황 맞추기 | 예정 |
| `setup` | 복사 직후 1회 설정 | 예정 |

스킬 하나는 `SKILL.md`(절차) + `references/`(전문 지식, 1차 출처 표기) + `scripts/`(검사) + `assets/`(양식)로 되어 있다.

쓰는 법:
- Claude Code: `/ia` 또는 "IA 만들어 줘"
- Codex: `$ia` 또는 "IA 만들어 줘"

## 프로젝트 컨텍스트

정해진 프로젝트 종류(유형)는 없다. 프로젝트마다 `product/context.md`에 자유롭게 적는다. 공고문, RFP, 심사 기준, 회사 메모는 원문 그대로 붙여 넣는다.

- 모든 스킬은 일을 시작할 때 컨텍스트를 먼저 읽고 그 말을 기준으로 판단한다
- `/context` 스킬이 컨텍스트에서 규칙을 끌어내 `project.config`의 `rules`로 제안하고, 승인받아 적는다

| 규칙 | 정하는 것 | 기본값 |
|-|-|-|
| `success_format` | 성공을 무엇으로 판단하나 | 고객 행동 지표 |
| `required_slots` | 기능을 확정할 때 반드시 채울 9칸 | 동작·결과·예외·표시 |
| `questions_per_round` | 한 번에 묻는 질문 수 | 5 |
| `common_screens` | IA에 꼭 있어야 할 공통 화면 | 오류 |
| `skip` | 만들지 않을 산출물 | 없음 |
| `pr_review` | PR 승인을 거칠지 | true |
| `auto_recommend` | 답 없는 질문을 추천대로 처리해도 되는지 | false |

예: "48시간 해커톤, 심사는 아이디어·완성도·발표" → 성공 기준은 심사 항목별 데모 장면, 필수 칸 3개, 질문 3개씩, 정책·측정 생략, PR 승인 없음

## 폴더

```
AGENTS.md                 모든 AI가 읽는 팀 규칙 (Claude Code는 CLAUDE.md가 없으면 이 파일을 읽음)
project.config            플랫폼, 관리 도구, 개발 레포, 브랜치 의미, Figma 파일, 규칙(rules)
product/                  기획: context, overview, features, flows, policies, metrics, meetings, decisions
design/                   디자인: ia, tokens, principles, copy
tech/                     기술: architecture, data-model, api
.agents/skills/           공용 스킬 원본 (Codex가 읽는 위치)
.claude/skills/           Claude Code가 읽는 위치. 원본을 복사해 둔 것
scripts/                  공용 스크립트
docs/                     설계 문서
examples/                 예시 프로젝트
```

## 스킬을 고칠 때

1. `.agents/skills/` 아래 원본을 고친다
2. `node scripts/sync-skills.mjs`로 `.claude/skills/`를 맞춘다 (`--check`를 붙이면 맞는지만 확인)
3. 사람이 결과를 고친 이유는 해당 스킬 `references/`의 '우리 기준'에 한 줄씩 쌓는다

## 기획 파일 양식

| 파일 | 담는 것 |
|-|-|
| `product/meetings/M-000.md` | 회의 원문. 모든 인용의 근거 (말은 고치지 않음) |
| `product/overview.md` | 제품 요약: 한 줄, 문제·기존 대안, 대상, 성공 기준, 기간, 첫 출시 범위, 안 하는 것, 위험 |
| `product/features/F-000.md` | 기능 스펙: 요구사항 → 기능 → 9칸, 수용 기준(AC-F000-n) |
| `product/questions/Q-000.md` | 질문 하나에 파일 하나: 받는 역할, 종류, 막는 것, 보기마다 수정안, 추천 |
| `product/decisions.md` | 결정 한 줄씩: 확정·미정·기각·대체됨, 근거 인용 |
| `product/candidates.md` | 회의가 서비스 하나로 안 모였을 때 후보 비교 |

근거 표기: 회의 인용 `[M-001 47:10 "원문 그대로"]`, 질문 답 `[Q-001 답]`, AI가 채운 것 `[추정]`.

## 검사 스크립트

```
node scripts/check-product.mjs [프로젝트]                     # 기획 데이터: ID, 참조, 인용이 원문에 있는지, 결정·질문·기능 형식
node .agents/skills/ia/scripts/check-ia.mjs [프로젝트]       # IA
node .agents/skills/refine/scripts/next-questions.mjs [프로젝트] --to 기획   # 다음에 물을 질문
node .agents/skills/refine/scripts/impact.mjs F-002 [프로젝트]               # 바뀐 ID의 영향 찾기
```

## 예시

가상 프로젝트 '산책메이트': 회의 1개로 `kickoff` → `refine` 1라운드 → `ia`까지 돌린 상태. `examples/sanchaek-mate/`

```
node scripts/check-product.mjs examples/sanchaek-mate
```

## 더 보기

- 설계 문서: [`docs/설계-v0.3.md`](docs/설계-v0.3.md)
