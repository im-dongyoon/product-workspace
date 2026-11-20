# IA 전문 지식

`ia` 스킬이 판단할 때 쓰는 기준. 항목마다 출처 종류를 붙인다.

- [사실] 1차 자료(플랫폼 공식 지침, 연구 기관 원문)에서 확인한 것. 8절에 출처
- [관행] 업계에서 흔히 쓰지만 1차 근거가 약한 것. 판단에 쓰되 단정하지 않는다
- [우리 기준] 사람이 결과를 고친 이유를 쌓은 것. 9절. 위 둘과 부딪히면 [우리 기준]이 이긴다

마지막 확인: 2026-11-19

---

## 1. IA란 무엇인가

- [사실] IA는 정보의 뼈대이고, 내비게이션은 그 뼈대 위에서 사용자가 정보에 닿게 하는 UI 요소다. 둘은 같지 않다 (S1)
- [사실] IA는 콘텐츠를 어떻게 조직하고, 각 부분이 어떻게 관계를 맺고, 이동 요소에 어떤 이름을 붙이는지를 다룬다 (S2)
- 그래서 우리 IA 문서는 탭 목록만이 아니라 **화면 전체, 화면 사이 관계(상위·진입점), 이름, 접근 범위**를 담는다. 화면 모양은 담지 않는다 (Figma 몫)

## 2. 구성 요소: IA 문서에 반드시 있어야 하는 것

| 칸 | 담는 것 | 왜 |
|-|-|-|
| 이동 구조 | 최상위 목적지(탭·메뉴)와 각각의 기준 과업, 첫 화면 | 사용자가 앱의 범위를 이해하는 첫 단서 (3.1) |
| 화면 목록 | 화면 ID, 이름, 위치, 상위, 종류, 기능, 접근, 진입점 | 플로우·시안·개발·검사가 모두 이 ID로 연결됨 |
| 진입점 | 앱 시작(로그인 전·후), 푸시 알림, 공유 링크, 딥링크별 도착 화면과 뒤로 가기 경로 | 알림·링크로 들어온 사용자가 길을 잃지 않게 (3.5) |
| 로그인 경계·역할 | 화면별 접근 칸 (모두 / 로그인 / 역할) | 권한 정책·서버 설계와 맞춰야 함 |
| 공통 화면 | 설정, 알림 목록, 오류, 점검 중, 권한 없음 등 (컨텍스트에 따라, 5절) | 기능 스펙에서 잘 빠지는 화면 |
| 열린 질문 | 판단이 필요한 것 | 짐작으로 정하지 않기 |
| 결정·근거 | 경고를 감수한 이유, 비교한 안 | 다음 사람이 같은 고민을 반복하지 않게 |

## 3. 판단 원칙

### 3.1 최상위 이동 (탭·메뉴)

- [사실] Android(Material 3): 하단 내비게이션 바는 최상위 목적지 **3~5개**에 쓴다. 5개를 넘기지 말고, 3개 미만이면 내비게이션 바 대신 탭을 쓴다. 라벨을 없애지 않는다. 목적지는 화면마다 바뀌지 않아야 한다 (S3, S4)
- [사실] Material: 최상위 목적지가 5개 이상이면 내비게이션 드로어가 맞다 (S5)
- [사실] iOS(Apple HIG): 탭 바는 **이동용이지 동작용이 아니다**. 탭 수는 필요한 만큼 두되 적을수록 쉽다. 공간이 부족해 생기는 'More' 탭은 내용을 숨기므로 피한다. 탭 버튼을 숨기거나 비활성화하지 않는다. 내용이 없으면 이유를 설명한다. 라벨은 가능하면 한 단어 (S6)
- [사실] Apple HIG에는 탭 개수 숫자 기준이 없다. 사용자가 탭을 고칠 수 있게 할 때만 기본 5개 이하를 권한다 (S6). "탭은 3~5개"는 Material 기준이다. **두 플랫폼 기준을 섞어 단정하지 않는다**
- [사실] NN/g: 탭 바·내비게이션 바는 선택지가 적을 때 맞다. 5개를 넘으면 터치 영역을 지키며 넣기 어렵다 (S7)
- 판단: 탭은 기능 이름이 아니라 **사용자가 자주 하는 과업**으로 묶는다. 모든 탭이 같은 무게의 최상위 목적지여야 한다 (S4 "동등한 중요도")

### 3.2 위계의 깊이

- [사실] NN/g: 평평한 구조와 깊은 구조 중 정답은 없고, 어느 쪽이든 극단은 실패한다. 다른 조건이 같다면 깊은 구조가 쓰기 어렵다. 분명하고 서로 겹치지 않는 범주가 있으면 평평한 구조가 잘 맞는다. 범주가 적은 깊은 구조는 범주가 모호해지기 쉽다 (S8)
- 판단: 깊이 숫자를 강제하지 않는다. 검사는 최대 깊이를 **보고만** 하고, 깊은 경로는 AI 검토에서 "자주 쓰는 과업이 깊이 묻혀 있지 않은가"로 본다

### 3.3 이름 (라벨)

- [사실] NN/g: 메뉴 라벨은 명확하고 구체적이고 익숙한 말로. 지어낸 말, 내부 용어, 추상적인 상위 분류를 쓰지 않는다. 핵심어를 앞에 둔다 (S9)
- [사실] NN/g: 사용자가 지금 어디에 있는지 보여 주는 것이 내비게이션의 핵심 일이고, 가장 흔한 실수가 이것을 빠뜨리는 것이다 (S9)
- 판단: 화면 이름은 사용자 입장의 말로 ("요청 결과"는 좋음, "매칭 응답 처리"는 나쁨). 기능 스펙의 용어와 다르면 `product/context.md`의 용어 표를 따른다

### 3.4 모달·시트 vs 화면

- [사실] Apple HIG: 모달은 분명한 이득이 있을 때만 쓴다. 모달 과업은 짧고 단순하게. 모달 안에 화면 계층을 만들어 '앱 속의 앱'처럼 만들지 않는다. 하위 화면이 꼭 필요하면 경로를 하나로 둔다 (S10)
- [사실] Apple: 위계를 따라 들어가는 것은 push(화면), 독립적인 과업은 모달이다 (S11)
- [사실] Android: 대화상자형 목적지는 경고·선택·입력 폼에 쓴다 (S12)
- 판단: 종류가 '모달'·'시트'인 화면 아래에 '화면'이 자식으로 있으면 경고. 짧은 입력·확인은 모달, 다시 돌아와 볼 내용은 화면

### 3.5 진입점과 뒤로 가기

- [사실] Android: 앱에는 고정된 시작 목적지가 있다. 딥링크로 들어와도 사용자가 직접 걸어서 온 것과 같은 뒤로 가기 경로를 만들어야 한다. 이 가상 경로는 실제로 갈 수 있는 경로와 일치해야 한다 (S13)
- 판단: 진입점 표에 뒤로 가기 경로를 적고, 그 경로가 화면 목록의 상위 관계와 맞는지 본다. 경로의 끝은 그 영역의 첫 화면(탭의 첫 화면 또는 앱 시작 화면)

### 3.6 빈 상태와 첫 사용

- [사실] NN/g: 빈 상태는 시스템 상태를 알리고, 기능을 발견하게 하고, 핵심 과업으로 바로 가는 길을 주는 기회다. 비워 두면 혼란과 신뢰 하락을 낳는다 (S14)
- 판단: IA 단계에서는 "처음 쓰는 사람이 각 탭의 첫 화면에서 무엇을 보나"를 열린 질문이나 `screens` 스킬로 넘긴다. 상태별 시안은 `screens` 몫

## 4. 흔한 실수 [관행]

| 실수 | 왜 문제 | 대신 |
|-|-|-|
| 기능 목록을 그대로 탭으로 | 내부 구조가 드러나고 과업이 쪼개짐 | 과업 기준으로 묶기 (3.1) |
| 핵심 기능을 설정·내 정보 안에 숨김 | 발견 안 됨 | 자주 쓰면 최상위 또는 첫 화면 |
| 알림을 다시 보는 곳이 없음 | 푸시를 놓치면 내용을 못 찾음 | 알림 목록 화면 + 진입점 |
| 같은 화면에 ID 두 개 | 플로우·시안·개발이 갈라짐 | ID 하나, 진입점 여러 개 |
| 역할마다 완전히 다른데 탭 하나로 섞음 | 각 역할에게 쓸모없는 탭이 생김 | 역할별 첫 화면 또는 역할 전환 질문 |
| 모달 안 다단계 | 돌아갈 길을 잃음 (3.4) | 화면으로 바꾸거나 경로 하나 |
| 딥링크 도착 화면의 뒤로 가기 미정 | 링크로 온 사용자가 갇힘 (3.5) | 진입점 표에 경로 |

## 5. 컨텍스트에 따른 차이

정해진 프로젝트 종류는 없다. `product/context.md`의 말과 `project.config`의 `rules`를 보고 정한다.

| 컨텍스트에서 찾을 말 | IA에 주는 영향 |
|-|-|
| 시연만 하면 됨 (해커톤, 데모데이) | 화면 범위를 데모 시나리오 경로로. 공통 화면·진입점은 앱 시작만 |
| 가설 검증이 목적 | 검증 경로 + 첫 출시 기능. 알림 기능이 있으면 알림 목록 |
| 실제로 출시해 운영 | 첫 출시 기능 전부 + 설정·오류·점검 중·권한 없음, 진입점 전부 |
| 고객 인수 조건이 있음 | 계약 범위 전부, 확정 전에 고객 확인 |
| 필수 공통 화면 목록 | `rules.common_screens`가 정본. 스크립트(IA-09)가 이 목록을 검사 |

## 6. 검사 목록

### 스크립트가 보는 것 (`scripts/check-ia.mjs`)
| 규칙 | 내용 | 수준 |
|-|-|-|
| IA-01 | 화면 ID 형식(S-000)과 중복 | error |
| IA-02 | 상위 화면이 화면 목록에 있음 | error |
| IA-03 | 화면의 기능 ID가 기능 목록에 있음 | error |
| IA-04 | 첫 출시 기능마다 화면 1개 이상 | error |
| IA-05 | 앱 최상위 목적지 수 3~5 (Material 기준. 벗어나면 경고, iOS만이면 근거를 적고 감수 가능) | warn |
| IA-06 | 이동 구조의 첫 화면이 화면 목록에 있음 | error |
| IA-07 | 유저플로우의 화면 ID가 IA에 있음 / '새 화면 후보'가 남음 | error / warn |
| IA-08 | 진입점 도착 화면 존재, 뒤로 가기 경로의 화면 존재와 끝 화면이 영역의 첫 화면 | warn |
| IA-09 | `rules.common_screens`의 공통 화면 + 첫 출시에 알림 기능이 있으면 알림 목록 | warn |
| IA-10 | 모달·시트 아래에 화면 자식 | warn |
| IA-11 | 고아 화면: 상위도, 이동 구조도, 진입점도 없음 | warn |
| 정보 | 최대 깊이, 화면 수 | info |

### AI가 보는 것 (자기 검토, 가능하면 서브에이전트)
1. 탭이 기능 이름이 아니라 과업으로 묶였나
2. 모든 탭이 같은 무게인가. 하나만 유난히 크거나 작지 않은가
3. 화면 이름이 사용자 말인가. 기능 스펙·context 용어와 맞나
4. 역할별로 자주 하는 과업이 첫 화면에서 한 번에 닿나
5. 자주 쓰는 과업이 깊이 묻혀 있지 않나
6. 플로우의 모든 단계가 IA로 설명되나
7. [추정]으로 정한 것과 질문으로 남길 것이 구분됐나

## 7. 좋은 예 · 나쁜 예 (산책메이트)

- 나쁜 예: 탭 = 회원가입 / 산책 요청 / 매칭 알림 / 산책 기록 / 후기 (기능 목록 그대로, 회원가입은 과업이 아님)
- 좋은 예: 탭 = 산책 찾기 / 요청함 / 내 산책 / 내 정보 (사용자 과업 기준). 매칭 알림은 탭이 아니라 '알림 목록' 공통 화면 + 푸시 진입점
- 전체 예: `examples/sanchaek-mate/design/ia.md`

## 8. 출처

| ID | 출처 | URL |
|-|-|-|
| S1 | NN/g, The Difference Between Information Architecture (IA) and Navigation (2014) | https://www.nngroup.com/articles/ia-vs-navigation/ |
| S2 | NN/g, Information Architecture vs. Sitemaps (2023) | https://www.nngroup.com/articles/information-architecture-sitemaps/ |
| S3 | Material Design 3, Navigation bar – Guidelines | https://m3.material.io/components/navigation-bar/guidelines |
| S4 | Material Design 3, Navigation bar – Overview | https://m3.material.io/components/navigation-bar |
| S5 | Material Design, Understanding navigation | https://material.io/design/navigation |
| S6 | Apple Human Interface Guidelines, Tab bars | https://developer.apple.com/design/human-interface-guidelines/tab-bars |
| S7 | NN/g, Basic Patterns for Mobile Navigation (2015) | https://www.nngroup.com/articles/mobile-navigation-patterns/ |
| S8 | NN/g, Flat vs. Deep Website Hierarchies (2013) | https://www.nngroup.com/articles/flat-vs-deep-hierarchy/ |
| S9 | NN/g, Menu-Design Checklist: 17 UX Guidelines (2024) | https://www.nngroup.com/articles/menu-design/ |
| S10 | Apple Human Interface Guidelines, Modality | https://developer.apple.com/design/human-interface-guidelines/modality |
| S11 | Apple WWDC22, Explore navigation design for iOS | https://developer.apple.com/videos/play/wwdc2022/10001 |
| S12 | Android Developers, Design your navigation graph | https://developer.android.com/guide/navigation/design |
| S13 | Android Developers, Principles of navigation | https://developer.android.com/guide/navigation/navigation-principles |
| S14 | NN/g, Designing Empty States in Complex Applications (2021) | https://www.nngroup.com/articles/empty-state-interface-design/ |

## 9. 우리 기준

<!-- 사람이 IA 결과를 고친 이유를 한 줄씩 쌓는다. 형식: - [우리 기준] 기준 (YYYY-MM-DD, 고친 사람의 말 원문 짧게) -->
