# product-workspace

**회의록을 붙여 넣으면, 팀 전체가 보고 만들 수 있는 기획이 나옵니다.**

Claude Code·Codex용 스킬 모음입니다. 정리 안 된 회의록을 근거가 달린 기획, 내가 정해야 할 질문 몇 개, PRD, 화면 구조, 와이어프레임으로 바꿔 줍니다. 바뀌는 내용은 모두 PR로 올라옵니다.

[English](README.md) · [설치](#설치) · [환경](#환경) · [예시 결과물](examples/sanchaek-mate/)

![킥오프 회의 하나에서 만든 와이어프레임 16장](examples/sanchaek-mate/exports/wireframes/board.svg)
<sub>52분짜리 가상 킥오프 회의 하나에서 기능 6개, 결정 12개, 질문 카드 14장, PRD, 유저플로우, 와이어프레임 16장이 나왔습니다. [만들어진 파일 전부 보기 →](examples/sanchaek-mate/)</sub>

> [!NOTE]
> 초기 버전(v0.4)입니다. 스킬 6개는 처음부터 끝까지 돌고, 나머지는 만드는 중입니다.

## 해결하는 문제

"이 회의록으로 PRD 써 줘"라고 AI에게 시켜 본 적이 있다면, 그럴듯한 문서가 나온 뒤에 겪는 문제가 있습니다.

**1. 지어낸 내용이 섞여 있는데, 어디인지 모릅니다.**
AI는 빈칸을 그럴듯한 말로 채웁니다. 그중 절반은 아무도 정한 적이 없습니다.
→ 여기서는 결정마다 근거가 된 발언이 붙습니다: `[M-001 47:10 "산책 매칭으로 가자"]`. 그 인용이 회의록에 정말 있는지는 스크립트가 확인합니다. AI가 짐작한 내용에는 `[추정]`이 붙고, 나에게 묻는 질문이 됩니다.

**2. 정해야 할 것이 긴 문서 속에 숨어 있습니다.**
10장짜리 기획서 곳곳에 "추후 결정"이 흩어져 있고, 무엇부터 답해야 할지 모릅니다.
→ 여기서는 빈칸마다 질문 카드 한 장이 생기고, 무엇을 막고 있는지 순서대로 올라옵니다. 보기마다 고르면 어디가 바뀌는지가 적혀 있어서 번호로 답하면 됩니다.

```
Q-004  산책자 신원 확인을 첫 출시에 넣어요?                    막는 것: F-001 가입

왜 묻나: 신뢰 문제가 나왔지만 비용 때문에 결론이 미뤄졌어요
  [M-001 37:30 "신분증 인증 붙이면 건당 비용이 꽤 나와"] [M-001 37:55 "그건 좀 더 알아보자"]

1. 첫 출시는 휴대폰 본인 인증만, 신분증 인증은 다음 단계   (추천)
   → F-001.1 선행조건·동작에 휴대폰 본인 인증 / D-011 확정 / 서버에 비용 확인 질문
2. 첫 출시에 신원 확인 없음
   → 제품 요약 '안 하는 것'에 추가 / D-011 기각
3. 신분증 인증까지 넣음
   → F-001에 요구사항 추가 / D-011 확정 / 서버에 비용·연동 질문
4. 직접 답
```
<sub>예시 프로젝트의 [Q-004](examples/sanchaek-mate/product/questions/Q-004.md)를 줄인 것</sub>

**3. 하나를 바꾸면 열 군데가 어긋납니다.**
범위가 바뀌면 PRD, 플로우, 화면 목록, 개발 티켓이 서로 다른 말을 합니다.
→ 여기서는 기능·화면·질문·결정에 번호(`F-001`, `S-010`, `Q-004`, `D-011`)가 있고, 같은 사실은 파일 한 곳에만 있습니다. 질문에 답하면 `/refine`이 바뀐 번호를 가리키는 파일을 모두 찾아 같은 PR에서 고칩니다.

**4. 세 번 전 회의에서 정한 게 사라집니다.**
"마포구만 하기로 하지 않았어?" 어디서 정했는지 아무도 못 찾습니다.
→ 여기서는 `decisions.md`에 결정이 확정·미정·기각·대체됨 상태와 인용으로 남습니다. 새 회의가 확정된 결정과 부딪히면 AI가 덮어쓰지 않고, 어느 쪽으로 갈지 묻습니다.

**5. 기획, 디자인, 개발이 따로 놉니다.**
→ 여기서는 한 레포에서 이해관계자용 PRD, 디자이너용 화면 구조와 와이어프레임(원하면 피그마에 그려 줌), 개발자가 테스트 이름에 쓸 수 있는 번호 붙은 수용 기준(`AC-F002-3`)이 함께 나옵니다.

사람이 하는 일은 세 가지입니다. **회의하기, 질문에 답하기, PR 승인하기.** 나머지는 AI와 검사 스크립트가 합니다.

## 설치

**필요한 것:** [Claude Code](https://docs.claude.com/en/docs/claude-code) 또는 [Codex](https://developers.openai.com/codex), Node.js 18 이상, git. npm 설치, API 키, 서버는 필요 없습니다.

스킬 묶음이 아니라 **템플릿 레포**입니다. 스킬들이 검사 스크립트와 폴더 구조를 함께 쓰기 때문에 통째로 복사합니다.

**새 프로젝트 (추천).** 제품 하나에 레포 하나:

```bash
gh repo create my-product --template im-dongyoon/product-workspace --private --clone
cd my-product
```

또는 이 페이지 위의 **Use this template** 버튼을 누릅니다.

**이미 있는 레포 안에.** 폴더 하나로 내려받고 그 폴더에서 AI 도구를 엽니다:

```bash
npx degit im-dongyoon/product-workspace planning
cd planning
```

**됐는지 확인.** 그 폴더에서 AI 도구를 켜고 `/`(Claude Code) 또는 `$`(Codex)를 입력합니다. `kickoff`, `refine`, `prd`, `ia`, `wireframe`, `context`가 보이면 됩니다.

**5분 체험.** 당장 회의록이 없다면 `/kickoff`를 부르고 예시 회의록 [`examples/sanchaek-mate/product/meetings/M-001.md`](examples/sanchaek-mate/product/meetings/M-001.md)을 붙여 넣으세요. 이어서 `/refine`으로 질문 몇 개에 답해 보면 됩니다.

## 환경

팀이 이미 쓰는 곳에서 같은 스킬이 돕니다. IDE를 켤 필요가 없습니다. 파일 수정과 PR은 AI가 합니다.

| 어디서 | 누구에게 맞나 | 참고 |
|-|-|-|
| 터미널의 **Claude Code** | 개발자, 테크 리드 | `.claude/skills/`를 읽음. git·PR까지 전부 |
| **Codex** CLI·앱 | ChatGPT 구독 개발자 | `.agents/skills/`를 읽음. 전부 |
| **Claude 데스크톱 앱**(Code 탭) 또는 [claude.ai/code](https://claude.ai/code) | Claude 구독 기획자·디자이너 | 내 컴퓨터에 아무것도 설치하지 않고 레포를 엶 |
| [**Codex Cloud**](https://chatgpt.com/codex) (웹·데스크톱·모바일) | ChatGPT 구독 기획자·디자이너 | 위와 같음, ChatGPT 쪽 |
| **GitHub** PR 화면 | 승인하는 사람 | AI가 올린 수정을 보고 합치기 |

팀원마다 자기 Claude 또는 ChatGPT 구독을 씁니다. 따로 띄울 서버도, 나눠 쓸 키도 없습니다. 기획을 고칠 수 있는 사람은 GitHub 쓰기 권한이 있는 사람입니다.

## 명령어

| 단계 | Claude Code | Codex | 결과 |
|-|-|-|-|
| 프로젝트 설명 (선택) | `/context` | `$context` | `project.config`의 프로젝트 규칙. 규칙마다 근거 문장 |
| 첫 회의록 붙여 넣기 | `/kickoff` | `$kickoff` | 제품 요약, 기능, 유저플로우, 결정 기록, 질문 카드 |
| 질문에 답하기 | `/refine` | `$refine` | 영향받는 곳까지 고친 PR, 새로 생긴 질문 |
| PRD 한 장 | `/prd` | `$prd` | `exports/prd.md` (노션에 그대로 붙여 넣기) |
| 화면 구조 | `/ia` | `$ia` | `design/ia.md`: 탭, 화면 목록과 ID, 진입점 |
| 와이어프레임 | `/wireframe` | `$wireframe` | 화면별 와이어프레임 원본, SVG, 피그마에 그리는 코드 |

"회의록 넣을게", "PRD 만들어 줘"처럼 말로 불러도 됩니다.

**정해진 프로젝트 종류가 없습니다.** 공고문, RFP, 해커톤 심사 기준을 `product/context.md`에 붙여 넣고 `/context`를 부르면 규칙이 맞춰집니다. 48시간 해커톤이면 질문은 3개씩, PR 승인 없이, 성공 기준은 심사 항목별 데모 장면이 됩니다. 실제 제품이면 전체 절차를 씁니다.

## 스킬

| 스킬 | 하는 일 | 상태 |
|-|-|-|
| [`context`](.agents/skills/context/SKILL.md) | 자유롭게 쓴 프로젝트 설명을 읽고, 근거 문장과 함께 프로젝트 규칙을 제안 | 완성 |
| [`kickoff`](.agents/skills/kickoff/SKILL.md) | 회의록에서 아이디어·결정·질문·가정·숫자를 인용과 함께 뽑음. 서비스가 하나로 모였으면 제품 요약·기능·유저플로우·질문을, 아니면 후보 비교표를 만듦 | 완성 |
| [`refine`](.agents/skills/refine/SKILL.md) | 가장 막히는 질문 3~5개를 묻고, 답을 반영하고, 영향받는 곳을 찾아 고치고, 결정을 기록 | 완성 |
| [`prd`](.agents/skills/prd/SKILL.md) | 기획 파일에서 PRD 한 장(타겟과 문제, 목표, 핵심 기능, 기능 범위)을 만듦. 내용을 새로 쓰지 않음 | 완성 |
| [`ia`](.agents/skills/ia/SKILL.md) | 화면 구조: 탭·메뉴, 화면 목록과 화면 ID, 진입점, 공통 화면 | 완성 |
| [`wireframe`](.agents/skills/wireframe/SKILL.md) | 화면별 와이어프레임 원본을 쓰고, SVG 와이어프레임과 플로우 차트, 피그마에 그리는 코드를 만듦 | 완성 (피그마에 그리기는 아래 참고) |
| `spec-new` · `spec-review` · `spec-confirm` | 기능 스펙 초안, 여러 관점 검토, 확정 | 예정 |
| `screens` | 기능별로 필요한 화면과 상태 목록 | 예정 |
| `tech-plan` · `tech-spec` | 기술 기반, 기능별 API 계약과 데이터 변경 | 예정 |
| `align` | 개발 레포에서 실제로 만든 것과 기획 상태 맞추기 | 예정 |
| `setup` | 템플릿 복사 직후 한 번 하는 설정 | 예정 |

스킬은 모두 같은 구조입니다: `SKILL.md`(절차), `references/`(전문 지식과 1차 출처), `scripts/`(검사), `assets/`(양식).

**피그마에 그리기.** `/wireframe`은 언제나 SVG 파일과 피그마 플러그인 코드를 만듭니다. 피그마 파일에 넣는 방법은 셋입니다.
- 피그마 MCP(`use_figma`)로: Full 좌석과 그 파일의 편집 권한이 필요합니다. *실제 파일로는 아직 시험하지 않았습니다.*
- MCP 없이: 열린 피그마 탭에서 코드를 실행할 수 있는 브라우저 AI(Aside로 시험함)가 같은 코드를 피그마 플러그인 API로 실행합니다. 공식 경로가 아니라 피그마가 바뀌면 막힐 수 있습니다.
- 또는 SVG를 직접 가져오기.

## 레포에 쌓이는 것

```
product/
  context.md            프로젝트 설명. 원문 그대로 붙여 넣음
  meetings/M-001.md     회의 원문. 고치지 않음. 모든 인용의 근거
  overview.md           제품 요약: 한 줄, 문제, 대상, 목표, 성공 기준, 안 하는 것, 위험
  features/F-001.md     기능마다 파일 하나: 요구사항, 9칸 스펙, 수용 기준(AC-F001-1)
  flows/F-001.md        유저플로우(Mermaid). 단계마다 누르는 버튼 이름
  questions/Q-001.md    열린 질문 하나에 파일 하나. 보기와 추천 답
  decisions.md          결정 기록: 확정·미정·기각·대체됨, 근거 인용
design/
  ia.md                 화면 구조
  wireframes/S-001.md   화면별 와이어프레임 원본 (그리기 위한 입력이지 최종 디자인이 아님)
  figma-links.md        화면 ID ↔ 피그마 프레임
exports/                스크립트가 만든 것(PRD, SVG, 피그마 코드). 손으로 고치지 않음
project.config          플랫폼, 피그마 파일, 개발 레포, 프로젝트 규칙
```

기능 스펙의 9칸: 선행조건, 트리거, 동작, 결과, 예외, 표시, 권한, 규칙, 데이터. 기능을 확정하기 전에 어느 칸을 꼭 채워야 하는지는 `project.config`에서 정합니다.

## 검사 스크립트

의존성 없는 Node 스크립트입니다. AI가 PR을 올리기 전에 돌리고, 사람이 직접 돌려도 됩니다.

```bash
node scripts/check-product.mjs                              # ID, 참조, 인용이 회의록에 있는지, 결정·질문·기능 형식
node .agents/skills/ia/scripts/check-ia.mjs                 # IA
node .agents/skills/wireframe/scripts/check-wireframe.mjs   # 와이어프레임 원본과 유저플로우의 버튼 이름이 같은지
node .agents/skills/refine/scripts/next-questions.mjs --to 기획   # 역할별로 다음에 물을 질문
node .agents/skills/refine/scripts/impact.mjs F-002         # F-002를 바꾸면 영향받는 곳
node scripts/test-checks.mjs                                # 검사 스크립트 자체의 회귀 시험
```

뒤에 `examples/sanchaek-mate`를 붙이면 예시 프로젝트로 돌려 볼 수 있습니다.

## 고쳐 쓰기

- **스킬은 `.agents/skills/`에서 고칩니다**(Codex 등이 읽는 곳). 그다음 `node scripts/sync-skills.mjs`로 `.claude/skills/`(Claude Code가 읽는 곳)에 복사합니다. `--check`를 붙이면 둘이 같은지만 확인합니다.
- AI 결과를 사람이 고쳤으면, 그 이유를 해당 스킬 `references/` 파일의 '우리 기준'에 한 줄로 쌓습니다. 다음부터 일반 지침보다 이 줄이 우선합니다.
- `AGENTS.md`는 모든 AI가 먼저 읽는 팀 규칙입니다.

## 이 레포가 하지 않는 것

- **작업 관리 도구가 아닙니다.** 담당자, 일정, 진행 상황을 두지 않습니다. 필요하면 Linear, GitHub Issues, Jira를 같이 쓰세요.
- **디자인 도구가 아닙니다.** 화면 모양의 정본은 피그마입니다. 이 레포에는 화면 ID, 상태, 와이어프레임 원본, 피그마 링크가 있습니다.
- **개발 레포가 아닙니다.** 코드는 앱·서버 레포에 둡니다. 개발 레포에 바라는 것은 하나뿐입니다: 브랜치와 PR 이름에 기능 번호(`F-001`)를 적기.

## 써 보셨나요?

어떻게 쓰셨는지 궁금합니다. [이슈로 사용 사례를 남겨 주세요](../../issues/new?template=showcase.yml): 무엇을 만들었는지, 어떤 스킬을 썼는지, 어디서 막혔는지. 문제가 있었다면 [여기로 알려 주세요](../../issues/new?template=problem.yml).

## 라이선스

[MIT](LICENSE)
