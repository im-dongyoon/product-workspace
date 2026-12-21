---
name: wireframe
description: IA와 유저플로우를 읽어 화면마다 와이어프레임 원본(design/wireframes/S-000.md)을 쓰고, 와이어프레임과 플로우 차트를 피그마에 그린다. 피그마 MCP가 되면 그 길로, 안 되면(Aside) 브라우저에서 피그마 파일을 열어 그린다. "와이어프레임 만들어 줘", "플로우 차트 피그마에 그려 줘", "화면 흐름 피그마로", IA·플로우가 바뀌어 와이어프레임을 고칠 때 쓴다. 보기 좋게 다듬는 시안과 화면 문구 확정은 하지 않는다.
---

# 와이어프레임과 플로우 차트

판단 기준: `references/wireframe-knowledge.md`를 **반드시 먼저 읽는다**. 피그마에 그릴 때는 `references/figma-draw.md`.

```
IA + 유저플로우 → 와이어프레임 원본 → 검사 → 재료 만들기(exports/) → 피그마에 그리기 → node-id 기록
```

원본은 그리기 위한 입력이다. 그린 뒤 **화면 모양의 정본은 피그마**다.

## 1. 읽기
1. `product/context.md`, `project.config`(`platform`, `figma_file`, `rules.skip`에 와이어프레임이 있으면 멈춘다)
2. `design/ia.md`. 없으면 `ia` 스킬을 먼저 권한다
3. `product/flows/*.md`, 화면에 연결된 `product/features/*.md`
4. 기존 `design/wireframes/`가 있으면 **고치기 모드**: 바뀐 화면만 고친다

## 2. 화면 고르기
- 먼저 핵심 기능(`core: true`) 플로우의 화면: 시작 화면 → 핵심 기능 → 결과 확인 화면
- 그다음 첫 출시 기능의 나머지 화면. 급하면 여기까지는 기능마다 하나 이상만 있어도 된다 (W-06)

## 3. 원본 쓰기
화면마다 `design/wireframes/S-000.md` (양식 `assets/wireframe-template.md`, 칸 설명은 지식 2절)
- 주요 행동: 이 화면에서 사용자가 할 일 하나를 한 문장으로
- 요소: 위에서 아래로. 상자·글자·버튼 수준까지만
- 버튼 이름과 도착 화면은 **플로우와 같아야 한다**. 플로우가 틀렸으면 플로우부터 고친다
- 근거 없는 요소는 메모에 [추정]. 흐름이나 범위를 바꾸는 것만 질문 파일로 만들고, 나머지는 피그마 코멘트로 확인한다
- IA에 없는 화면이 필요하면 만들지 않는다. 플로우에 '새 화면 후보'로 적고 `ia`로 넘긴다

## 4. 검사
```
node .agents/skills/wireframe/scripts/check-wireframe.mjs <프로젝트 루트>
node scripts/check-product.mjs <프로젝트 루트>
```
오류를 모두 고친 뒤 지식 5절의 'AI가 보는 것'으로 다시 본다.

## 5. 재료 만들기
```
node .agents/skills/wireframe/scripts/build-figma.mjs <프로젝트 루트>
```
| 생성물 (`exports/`, 손으로 고치지 않음) | 쓰는 곳 |
|-|-|
| `wireframes/board.svg` | 모든 화면을 사용 순서대로 + 할 일·예외·확인 메모 |
| `wireframes/S-000.svg` | 화면 하나. 크기 = 프레임 크기 |
| `flows/F-000.svg` | 플로우 차트: 화면 + 버튼 이름이 붙은 연결선 + 예외 메모 |
| `figma/*.js` | 위와 같은 그림을 피그마 레이어로 만드는 코드 (`use_figma`용) |
| `figma-files.json` | 스크립트가 만든 파일 목록. 여기 적힌 것만 정리하고 사람이 넣은 파일은 두므로, 함께 커밋한다 |

검사 오류가 있으면 만들지 않고 이유를 보여 준다. 원본이 하나도 없으면 생성물을 지우지 않고 멈춘다 (일부러 없앴으면 `--prune`).

`board.svg`와 `flows/*.svg`를 브라우저로 열어 눈으로 본다. 겹치거나 잘린 글이 있으면 원본의 글을 줄인다.

## 6. 피그마에 그리기 (`references/figma-draw.md`)
1. `figma_file`이 비어 있으면 어느 파일에 그릴지 묻고 `project.config`에 적는다. 새 파일을 말없이 만들지 않는다
2. 피그마 MCP의 `use_figma`를 쓸 수 있으면 **길 1**, 없으면(Aside 등) **길 2**
3. 그린 결과를 화면 캡처로 확인한다

## 7. 기록하고 올리기
1. `design/figma-links.md`(양식 `assets/figma-links-template.md`)에 화면 ID·플로우마다 node-id를 적는다. 파일 주소는 적지 않는다. 전체 주소는 `build-figma.mjs <프로젝트 루트> --links`
2. 4절 검사를 다시 돌리고 PR 하나: 화면 수, 검사 결과, 남은 [추정]. git을 못 쓰는 환경(Aside)에서는 바뀐 파일 목록을 남기고 PR은 Claude Code나 Codex에 맡긴다

## 고치기 모드
- 그리는 코드는 같은 이름의 프레임이 있으면 건너뛴다. 사람이 고친 것과 코멘트를 덮지 않기 위해서다
- 다시 그려야 하면 사용자에게 묻고, 옛 프레임 이름을 `S-010 (이전)`으로 바꾼 뒤 그린다. 지우지 않는다
- 세미나 뒤 디자이너가 만든 최종 와이어프레임은 이 스킬로 덮지 않는다

## 하지 않는 것
- 색·이미지·글꼴 다듬기, 화면 문구 확정
- 플로우나 IA에 없는 화면·기능 추가
