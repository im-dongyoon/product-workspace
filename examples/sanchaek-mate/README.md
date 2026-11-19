# 예시 프로젝트: 산책메이트 (가상)

`ia` 스킬 샘플을 확인하려고 만든 가상 프로젝트. 기능 6개, 유저플로우 1개를 입력으로 넣고 IA를 만든 결과가 `design/ia.md`.

| 파일 | 역할 |
|-|-|
| `project.config`, `product/context.md` | mode `mvp`, 플랫폼 app |
| `product/features/F-001~F-006.md` | 입력: 기능 목록 (첫 출시 4개) |
| `product/flows/F-002.md` | 입력: 유저플로우 ('새 화면 후보' 1개 포함) |
| `design/ia.md` | **결과**: IA |
| `ia-check-result.md` | 검사 결과 (오류 0, 경고 1) |

검사 다시 돌리기 (레포 루트에서):
```
node .agents/skills/ia/scripts/check-ia.mjs examples/sanchaek-mate
```
