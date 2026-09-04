---
name: LeadFlow CRM
description: 절제된 고가독성 라이트 Operate 시스템 — 감사 가능 통계와 현장 영업 업무용
colors:
  ink: "#1B2430"
  ink-muted: "#5B6575"
  ink-subtle: "#7A8494"
  canvas: "#F1F4F7"
  surface: "#FFFFFF"
  surface-shell: "#E8EDF2"
  surface-raised: "#FFFFFF"
  surface-sunken: "#E4E9EF"
  border: "#C5CDD8"
  border-strong: "#9AA6B5"
  primary: "#0F5F6B"
  primary-hover: "#0C4E58"
  primary-active: "#0A4149"
  primary-soft: "#E6F2F4"
  primary-on: "#FFFFFF"
  focus-ring: "#0F5F6B"
  success: "#176B45"
  success-soft: "#E8F5EE"
  warning: "#8A4B00"
  warning-soft: "#FFF4E5"
  danger: "#B42318"
  danger-soft: "#FEECEC"
  info: "#175CD3"
  info-soft: "#E8F0FE"
  status-new: "#475569"
  status-assigned: "#0F5F6B"
  status-contact: "#0F766E"
  status-quote: "#B45309"
  status-open: "#8A4B00"
  status-contract: "#15803D"
  status-delivery: "#1D4ED8"
  status-cancelled: "#7A2430"
  chart-lead: "#475569"
  chart-contact: "#0F766E"
  chart-quote: "#B45309"
  chart-contract: "#15803D"
  chart-delivery: "#1D4ED8"
  chart-grid: "#D5DCE5"
  synthetic: "#4A5568"
  synthetic-soft: "#EEF1F4"
  overlay: "#1B243080"
typography:
  display:
    fontFamily: "Pretendard, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif"
    fontSize: "1.5rem"
    fontWeight: 650
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Pretendard, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif"
    fontSize: "1.25rem"
    fontWeight: 650
    lineHeight: 1.35
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Pretendard, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "normal"
  body:
    fontFamily: "Pretendard, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "normal"
  label:
    fontFamily: "Pretendard, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 550
    lineHeight: 1.35
    letterSpacing: "0.01em"
  meta:
    fontFamily: "Pretendard, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif"
    fontSize: "0.75rem"
    fontWeight: 450
    lineHeight: 1.4
    letterSpacing: "normal"
  numeric:
    fontFamily: "Pretendard, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "normal"
    fontFeature: "tnum"
rounded:
  xs: "4px"
  sm: "6px"
  md: "8px"
  lg: "12px"
  pill: "999px"
spacing:
  1: "4px"
  2: "8px"
  3: "12px"
  4: "16px"
  5: "20px"
  6: "24px"
  8: "32px"
  10: "40px"
  12: "48px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-on}"
    rounded: "{rounded.sm}"
    padding: "10px 16px"
    height: "40px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.primary-on}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "10px 16px"
    height: "40px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.primary}"
    rounded: "{rounded.sm}"
    padding: "10px 12px"
  button-danger:
    backgroundColor: "{colors.danger}"
    textColor: "#FFFFFF"
    rounded: "{rounded.sm}"
    padding: "10px 16px"
    height: "40px"
  input-default:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "10px 12px"
    height: "40px"
  chip-filter:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "6px 12px"
  chip-filter-selected:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.primary}"
    rounded: "{rounded.pill}"
    padding: "6px 12px"
  kpi-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "16px"
  table-header:
    backgroundColor: "{colors.surface-sunken}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.label}"
  badge-synthetic:
    backgroundColor: "{colors.synthetic-soft}"
    textColor: "{colors.synthetic}"
    rounded: "{rounded.xs}"
    padding: "2px 8px"
---

# Design System: LeadFlow CRM

<!-- Direction: Operate / Restrained light / high-legibility. Seeded from PRODUCT.md + approved MVP spec before UI code exists. Re-run /impeccable document after shell lands to confirm tokens against CSS. -->

## Overview

**Creative North Star: "감사 장부(Audit Ledger)"**

LeadFlow CRM은 설득용 브랜드 면이 아니라, 영업사원과 관리자가 리드 이력을 빠르게 읽고·기록·검증하는 **Operate** 도구다. 시각 시스템은 주간 실내·현장 조명에서 스캔 가능한 **라이트 캔버스**, 하나의 차분한 청록 액션 액센트, 단계·상태를 라벨과 함께 고정한 시맨틱/차트 팔레트로 구성한다. 숫자마다 분자·분모·귀속·드릴다운이 보이도록 정보 계층을 설계하며, 장식·모션·카드 과밀은 업무를 가린다.

북극성은 **덮어쓰기 없는 장부**: 타임라인·표·KPI가 “현재값 캐시 + 이력 진실”을 동시에 읽히게 한다. 합성(시드·데모) 수치는 실적과 같은 서체를 쓰되 **합성 배지와 점선 테두리**로만 구분한다.

**Key Characteristics:**
- Restrained 라이트: 중립 캔버스 + 단일 primary 액센트
- WCAG 2.2 AA 대비(본문·컨트롤 ≥4.5:1). 상태·시리즈는 색+라벨+값
- Pretendard 단일 패밀리, 고정 rem 스케일, tabular nums
- 셸·표·필터·타임라인·폼·차트 문법이 전 화면 동일
- 지표 정의·드릴다운·`계산 불가`/`미집계`/`합성`이 1급 UI 상태

## Colors

차가운 회청 중립 위에 청록 primary 하나. 퍼널·상태 색은 전 화면에서 동일 토큰을 강제한다.

### Primary
- **Ledger Teal** (`#0F5F6B`): 주요 버튼, 현재 내비, 선택 필터, 포커스 링, 링크성 드릴다운. 흰 글자 대비 ≥7:1.
- **Teal Hover / Active** (`#0C4E58` / `#0A4149`): 눌림 계층만. 새 액센트 금지.
- **Teal Soft** (`#E6F2F4`): 선택 칩·내비 활성 배경. 위 텍스트는 primary.

### Neutral
- **Ink** (`#1B2430`): 본문·표 값·KPI 숫자.
- **Ink Muted** (`#5B6575`): 보조 설명·메타·표 헤더.
- **Ink Subtle** (`#7A8494`): 플레이스홀더·비활성 힌트(비활성 컨트롤은 WCAG 예외 허용).
- **Canvas** (`#F1F4F7`): 앱 배경.
- **Surface** (`#FFFFFF`): 패널·표·폼 면.
- **Shell** (`#E8EDF2`): 사이드바·툴바.
- **Sunken** (`#E4E9EF`): 표 헤더·inset.
- **Border** (`#C5CDD8`) / **Border Strong** (`#9AA6B5`): 구분선·입력 테두리.

### Semantic
- **Success** (`#176B45` / soft `#E8F5EE`): 완료 계약·성공 토스트.
- **Warning** (`#8A4B00` / soft `#FFF4E5`): 오픈 경고·재통화 임박·일일 Pick 임박.
- **Danger** (`#B42318` / soft `#FEECEC`): 검증 오류·취소·파괴 확인.
- **Info** (`#175CD3` / soft `#E8F0FE`): 시스템 안내·미배정 대기함.

### Status & chart (동일 맵)
| 단계 | 토큰 | Hex | 라벨 예 |
|---|---|---|---|
| 리드/신규DB | `chart-lead` / `status-new` | `#475569` | 신규 리드 |
| 유효 통화·접촉 | `chart-contact` / `status-contact` | `#0F766E` | 유효 통화 |
| 견적 | `chart-quote` / `status-quote` | `#B45309` | 견적 |
| 계약 완료 | `chart-contract` / `status-contract` | `#15803D` | 계약 |
| 출고 | `chart-delivery` / `status-delivery` | `#1D4ED8` | 출고 |
| 오픈DB | `status-open` | `#8A4B00` | 오픈DB |
| 취소 | `status-cancelled` | `#7A2430` | 취소 |
| 배정됨 | `status-assigned` | `#0F5F6B` | 담당 배정 |

차트 그리드/축: `chart-grid` `#D5DCE5`. 시리즈 채우기는 불투명도 0.85 이하로 과포화 금지.

### Synthetic
- **Synthetic Ink** (`#4A5568` / soft `#EEF1F4`): `합성` 배지 전용. **보라·네온·그라데이션 금지.**
- 합성 블록은 점선 테두리(`border-strong`) + 배지 텍스트 `합성` 필수. 색만으로 구분하지 않는다.

**The One Accent Rule.** Primary teal은 화면 면적의 ≤10%. 장식 그라데이션·글로우·이중 액센트 금지.

**The Same Series Everywhere Rule.** 동일 지표·퍼널 단계는 모든 차트·배지·범례에서 위 표를 쓴다. 화면별 재매핑 금지.

**The Never Fake Zero Rule.** 집계 불가는 `0` 대신 `미집계`+원인. CPA 분모/광고비 없으면 `계산 불가`. soft danger/info 면 + 본문 설명.

## Typography

**Display / Body / Label Font:** Pretendard (fallback: Apple SD Gothic Neo, Noto Sans KR, sans-serif)  
**Character:** 한글 업무 UI용 단일 산세리프. 디스플레이 장식 서체·Inter·영문 디스플레이 페어 금지.

### Hierarchy
- **Display** (650, 1.5rem / 24px, lh 1.3): 페이지 제목만. 대시보드 1개.
- **Headline** (650, 1.25rem / 20px): 섹션·모달 제목.
- **Title** (600, 1.0625rem / 17px): 카드·패널·탭.
- **Body** (400, 0.9375rem / 15px, lh 1.55): 본문·폼·타임라인. 산문 최대 ~65ch. 한국어 `word-break: keep-all`.
- **Label** (550, 0.8125rem / 13px): 필드 라벨·표 헤더·칩.
- **Meta** (450, 0.75rem / 12px): 타임스탬프·귀속 한 줄·도움말.
- **Numeric** (600 + `font-variant-numeric: tabular-nums`): KPI·금액(KRW 정수)·비율·Lead ID.

스케일 비 ~1.15. 유동(clamp) 제목 금지. 본문 최소 15px, 메타 최소 12px.

**The Tabular Truth Rule.** 금액·건수·비율·시각(Asia/Seoul)은 항상 tabular. 비율은 `%`와 함께 분자/분모 텍스트를 인접 표시.

## Layout

**모델:** 앱 셸 = 좌측 사이드바(데스크톱) + 상단 컨텍스트 바 + 스크롤 메인. 콘텐츠 최대 폭 1440px, 기본 거터 24px(모바일 16px).

**Spacing rhythm:** 4px 기준. 컴포넌트 내부 8–12, 그룹 16–24, 섹션 32–48. 제목 위 여백 ≥ 아래 여백.

**밀도:** 표·필터는 중간 밀도(행 높이 44px). 장식 여백으로 표를 늘리지 않는다.

**정보 계층 (대시보드):**
1. 필터 바(기간·매체·캠페인·직원·담당자 유형·상태·신규/오픈DB)
2. KPI 행(정의 아이콘 + 값 + 합성 여부)
3. 퍼널·추이
4. 비교 표/순위

**Shell**
- 사이드바 너비 240px(접힘 64px). 활성 항목: soft primary 배경 + 좌측 3px primary 바 + 텍스트 primary.
- 상단바 높이 56px: 페이지 제목, 전역 검색(선택), 사용자·역할.
- 모바일(<768px): 사이드바 숨김, 하단 탭 5개 우선 — 대시보드 / 리드 / 오늘 / 오픈DB / 더보기. 관리자 설정·복잡 통계는 더보기.

**Responsive**
| 구간 | 폭 | 행동 |
|---|---|---|
| mobile | <768px | 하단 내비, KPI 2열, 표→카드/핵심열, 차트→KPI+순위표, 필터→시트 |
| tablet | 768–1023px | 접힌 사이드바 가능, 표 가로 스크롤 |
| desktop | ≥1024px | 고정 사이드바, 전체 표·차트·설정 |

터치 타깃 ≥44×44px(모바일 주요 액션). 포커스 링 2px primary, offset 2px.

**The Field-First Collapse Rule.** 모바일에서 통계 디테일을 숨겨도 필터·드릴다운·합성 라벨·`계산 불가` 경로는 유지한다.

## Elevation & Depth

토널 레이어링 우선. 그림자 남용 금지.

- **Rest:** 면 구분 = border 1px + canvas/shell/surface 명도 차.
- **Raised** (`0 1px 2px rgba(27,36,48,0.06), 0 4px 12px rgba(27,36,48,0.04)`): 드롭다운·팝오버·KPI 호버만.
- **Overlay scrim:** `overlay` `#1B243080`. 모달·필터 시트.
- **Sticky:** 표 헤더·리드 요약은 sunken/surface + bottom border. 그림자 대신 경계선.

**The Flat-By-Default Rule.** 카드 그림자 스택·글래스·네온 글로우 금지. 깊이 = 면 역할.

## Shapes

- 컨트롤·입력·칩 컨테이너: **6–8px** (`sm`/`md`).
- 배지: **4px** (`xs`).
- 필터 칩: **pill**.
- 아바타/아이콘 버튼만 원형.
- 테두리 1px `border`. 포커스 시 `border-strong` 또는 primary.
- 표: 행 구분선만. 외곽 radius `md`는 래퍼에만.

**The Quiet Corner Rule.** 16px+ 큰 radius· squircle·3D 차트 모서리 금지.

## Components

### Buttons
- **Shape:** 6px, 높이 40px(모바일 주요 44px).
- **Primary:** teal 면 + 흰 글자. Hover/active 토큰. Loading = 라벨 유지 + 스피너(아이콘),  orth 비활성.
- **Secondary:** white + border + ink. 취소·보조.
- **Ghost:** 텍스트 primary. 인라인 드릴다운·“정의 보기”.
- **Danger:** danger 면. 취소 계약·삭제성. 확인 모달 필수.
- **Focus:** 2px focus-ring. Outline 제거 금지.

### Chips / Filters
- 기본: white + border. 선택: primary-soft + primary 텍스트 + 체크 아이콘(색만 선택 표시 금지).
- 필터 바: 한 줄 스크롤(모바일) 또는 랩(데스크톱). 적용 중 필터는 칩으로 남고 `초기화` ghost.
- 필터 상태는 URL/쿼리와 동기. 드릴다운 진입 시 동일 필터 유지.

### KPI cards
- Surface + border + padding 16. 제목(label) → 큰 numeric → 한 줄 귀속(meta) → `ⓘ` 정의.
- 클릭/Enter = 드릴다운(분자 리드 목록). 커서 pointer + “원본 N건” 힌트.
- 합성 시 우상단 `합성` 배지. 호버 그림자 raised만.

### Metric help (정의)
- `MetricHelp`: 아이콘 버튼 → 팝오버에 **정의 / 귀속 / 식 / 분자 / 분모**.
- 귀속 문구 고정 예: `광고 성과 · 최초 유입매체`, `신규DB · 최초 담당자`, `오픈DB · Pick 회차 담당자`, `계약 · 계약담당자`.
- 취소 계약은 계약률·매출·기여이익에서 제외됨을 정의에 명시.

### Tables
- 헤더 sunken, label, sticky. 행 높이 44px. 얼룩(zebra) 없음 — hover `#F1F4F7`.
- 정렬 화살표 + `aria-sort`. 숫자·금액 오른쪽 정렬 + tabular.
- 선택 행: primary-soft.
- 빈 결과: 표 자리 유지 + 원인(“필터에 맞는 리드 없음”) + 필터 초기화.
- 모바일: 핵심 3–4열 또는 스택 카드. Lead ID·상태·다음 행동·담당 우선.

### Timeline (상담·담당·오픈·변경)
- 좌측 레일 2px border-strong, 노드 10px 원(상태색) + 바깥 라벨.
- 항목: 시각(Seoul) · 유형 칩 · 처리자 · 메모. 정정 이벤트는 `정정` 배지, 삭제선으로 과거 삭제 표현 금지.
- 최신 상단. 그룹 헤더(일자) meta.
- 빠른 상담기록(모바일): 하단 고정 시트, 유형 세그먼트 + 메모 + 저장 primary.

### Forms
- 라벨 위, 필수 `*` danger. 도움말 meta.
- 입력 높이 40, border, focus primary ring. 오류: danger border + soft-soft 메시지.
- KRW: 정수만, 표시 `1,200,000원`, 저장 정수.
- 재배정·취소: 사유 필수 textarea. 제출 전 확인.
- 중복 후보: warning-soft 패널 + 후보 Lead ID 링크(권한 범위 내).

### Charts (Recharts)
허용만:
- **가로 퍼널/막대:** 단계 전환 비교
- **세로 막대:** 매체·직원 비교
- **선(단일 Y):** 시간 추이
- **순위 표:** 모바일 대체

금지: 3D, 게이지, 이중 Y, 도넛 남용, 스택 과다(>4), 애니메이션 장식.

규칙:
- 모든 시리즈에 직접 값 라벨 또는 툴팁+표 요약.
- 범례는 색 스와치 + 텍스트. 패턴(실선/점선)으로 시리즈 구분 보조.
- 빈 데이터: 축만 그리지 말고 empty state.
- 클릭 가능한 막대/점 = 드릴다운. 키보드 포커스 가능.

### Navigation
- 데스크톱 사이드: 아이콘+라벨. 관리자 전용 항목은 ADMIN만.
- 모바일 하단: 아이콘+라벨 11px. 활성 primary.
- 브레드크럼: 통계 > 광고 > 드릴다운.

### Feedback states
- **Loading:** 콘텐츠 영역 스켈레톤(KPI·표 행). 풀스크린 스피너 금지. 버튼만 로컬 스피너.
- **Error:** danger-soft 배너 + 재시도. 권한 오류는 사유 명확(“다른 담당자 리드는 조회할 수 없습니다”).
- **Empty:** 과업 안내 1문장 + 일차 액션(리드 등록, 필터 초기화, Pick).
- **Conflict:** 동시 Pick/버전 충돌 — warning + 새로고침. 덮어쓰기 금지.
- **Unassigned inbox:** info-soft, 관리자 강조.

### Synthetic labeling
- 시드·픽스처·데모 수치 컨테이너에 `합성` 배지 필수.
- 페이지 단위 합성면 상단 고지: “이 화면 숫자는 합성 검증 데이터입니다.”
- 내보내기 CSV에도 합성 컬럼/헤더 고지.

## Do's and Don'ts

### Do:
- **Do** KPI·차트·표 행에서 원본 리드 목록으로 드릴다운하고, 정의 팝오버에 분자·분모·식·귀속을 표시한다.
- **Do** 퍼널 5색(`chart-lead`…`chart-delivery`)을 전 화면 동일하게 쓴다.
- **Do** 라이트 캔버스 + Ledger Teal 단일 액센트 + Pretendard + tabular KRW를 지킨다.
- **Do** 합성 데이터에 `합성` 배지와 점선 구획을 넣는다.
- **Do** `계산 불가` / `미집계`+원인을 보여 주고 `0`으로 위장하지 않는다.
- **Do** 모바일에서 오늘·Pick·빠른 기록을 우선하고, 복잡 표는 가로 스크롤/카드로 낮춘다.
- **Do** 상태 변화를 150–250ms opacity/border로만 처리한다.

### Don't:
- **Don't** 보라/네온 AI 그라데이션, 크림+테라코타 랜딩 톤, 다크 모드 기본, 브로드시트 헤어라인 편집 레이아웃을 쓴다.
- **Don't** 색만으로 상태·시리즈를 구분하거나 게이지·3D·이중 Y축을 쓴다.
- **Don't** Inter / 디스플레이 세리프 / 이모지 상태 아이콘을 쓴다.
- **Don't** 카드 그림자 더미, 글래스, 히어로 마케팅 블록을 CRM 셸에 넣는다.
- **Don't** 실 고객명·실 광고비·실 계약률을 발명한다. 데모는 합성 라벨.
- **Don't** 숨긴 메뉴를 권한으로 착각할 UI를 만든다(서버 거부가 진실).
- **Don't** 과거 이벤트를 삭제·덮어쓴 것처럼 보이게 스타일한다. 정정은 추가 이벤트.
