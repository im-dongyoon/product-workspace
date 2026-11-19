# product-workspace

기획·디자인·개발 팀이 함께 쓰는 **프로젝트 데이터 레포** 템플릿.

- 이 레포는 프로젝트 관리 도구가 아니라 프로젝트 데이터의 정본이다. 담당자·일정·작업 상태는 두지 않는다.
- AI는 팀원 각자의 Claude·ChatGPT 구독으로 쓴다 (Claude Code, Codex). 서버나 API 키는 없다.
- 고치는 권한은 GitHub 레포 권한이다. 고치기는 AI 도구에서, 승인은 PR에서, 보기는 뷰어에서.
- 화면 모양의 정본은 Figma. 레포에는 화면 ID, 상태 목록, 프레임 링크, 디자인 값(토큰), 화면 문구가 있다.

## 상태 (v0.1)

| 부분 | 상태 |
|-|-|
| 폴더 구조, `AGENTS.md`, `project.config` | 초안 |
| `ia` 스킬 (절차 + 전문 지식 + 검사 스크립트 + 양식) | **샘플 완성** |
| 나머지 스킬 (`kickoff`, `refine`, `spec-*`, `tech-*`, `align`, `screens`, `setup`) | 예정. `ia`와 같은 틀로 만든다 |
| 뷰어, CI | 예정 |
| 설계 문서 | `docs/설계-v0.3.md` |
| 예시 프로젝트 | `examples/sanchaek-mate/` (가상 프로젝트 '산책메이트') |

## 폴더

```
AGENTS.md                 모든 AI가 읽는 팀 규칙 (Claude Code는 CLAUDE.md가 없으면 이 파일을 읽음)
project.config            프로젝트 종류(mode), 플랫폼, 관리 도구, 개발 레포, 브랜치 의미, Figma 파일
product/                  기획: context, overview, features, flows, policies, metrics, meetings, decisions
design/                   디자인: ia, tokens, principles, copy
tech/                     기술: architecture, data-model, api
.agents/skills/           공용 스킬 원본 (Codex가 읽는 위치)
.claude/skills/           Claude Code가 읽는 위치. scripts/sync-skills.mjs로 원본을 복사
scripts/                  공용 스크립트
docs/                     설계 문서
examples/                 예시 프로젝트
```

## 스킬 쓰는 법

- Claude Code: `/ia` 또는 "IA 만들어 줘"
- Codex: `$ia` 또는 "IA 만들어 줘"
- 스킬을 고친 뒤에는 `node scripts/sync-skills.mjs`로 `.claude/skills/`를 맞춘다.

## 예시 검사 돌려 보기

```
node .agents/skills/ia/scripts/check-ia.mjs examples/sanchaek-mate
```
