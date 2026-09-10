# LeadFlow CRM 로그인 계정 및 권한 안내

LeadFlow CRM 데모 및 운영 환경에서 사용하는 로그인 계정 정보, 역할(Role)별 권한, 인증 정책 명세입니다.

---

## 1. 접속 정보

- **서비스 접속 URL**: [https://leadflow-demo.devfor.link](https://leadflow-demo.devfor.link)
- **로그인 페이지**: [https://leadflow-demo.devfor.link/login](https://leadflow-demo.devfor.link/login)
- **공통 초기 비밀번호**: `leadflow2026!`
- **세션 유지 시간**: 로그인 후 12시간 (HttpOnly Signed Cookie)
- **보안 요구사항**: 비밀번호 12자 이상, Scrypt 해싱 적용

---

## 2. 계정 목록 (Account Directory)

| 구분 | 성명 | 이메일 (로그인 ID) | 비밀번호 | 역할 (Role) | 근무/자동배정 | 비고 및 테스트 시나리오 |
|:---|:---|:---|:---|:---|:---|:---|
| **총괄 관리자** | 김총괄 | `admin@leadflow.kr` | `leadflow2026!` | `ADMIN` | O (근무중) | 전체 리드/계약 조회, 분석 대시보드, 계정 관리, 무제한 Pick |
| **영업 1팀 담당** | 이영업 | `rep1@leadflow.kr` | `leadflow2026!` | `SALES_REP` | O (근무중) | 최초 배정 리드 관리, 계약 체결 및 탁송 출고 시연 |
| **영업 2팀 담당** | 박영업 | `rep2@leadflow.kr` | `leadflow2026!` | `SALES_REP` | O (근무중) | 오픈DB 1차 Pick, 24시간 미접촉 재오픈 시연 |
| **영업 3팀 담당** | 정영업 | `rep3@leadflow.kr` | `leadflow2026!` | `SALES_REP` | O (근무중) | 오픈DB 2차 Pick 성공 및 견적 발송 시연 |
| **영업 4팀 담당** | 최영업 | `rep4@leadflow.kr` | `leadflow2026!` | `SALES_REP` | X (비근무/휴직) | **자동 배정 제외 테스트용** (휴직 상태로 신규 리드 유입 시 자동 분배 대상에서 제외) |

---

## 3. 역할별 권한 범위 (RBAC Matrix)

| 기능 메뉴 | 경로 (Path) | 관리자 (ADMIN) | 영업사원 (SALES_REP) | 설명 |
|:---|:---|:---:|:---:|:---|
| **리드 워크스페이스** | `/leads` | 전체 리드 열람/배정 | 본인 배정 리드 열람 | 상태별(유입/상담/견적 등) 조회 및 초성 검색 |
| **오늘 할 일** | `/today` | 전체 조회 | 본인 큐 조회 | 당일 유효 접촉 및 후속 조치 예정 리드 큐 |
| **오픈DB 풀** | `/open-pool` | O (한도 없음) | O (일 최대 5건) | 미접촉/부재 전환 리드 선착순 가져오기(Pick) |
| **계약/출고 관리** | `/contracts` | 전체 현황 | 본인 계약 건 | 장기렌트/리스 계약 체결 및 차량 출고 상태 등록 |
| **성과 분석 대시보드** | `/analytics` | O (전체) | ❌ 접근 불가 (403) | 매체별 CPL/CAC/기여이익 및 직원별 전환율 분석 |
| **직원 계정 관리** | `/admin/users` | O (전체) | ❌ 접근 불가 (403) | 계정 생성, 권한 승격/강등, 근무 토글, 비밀번호 초기화 |

---

## 4. 인증 및 보안 아키텍처

1. **비밀번호 보안**
   - 최소 길이 12자 강제 (미달 시 계정 생성/변경 차단)
   - `scrypt` 파라미터 ($N=16384, r=8, p=1$, 64-byte derived key, 16-byte random salt) 기반 해싱 저장
2. **세션 및 무효화 정책**
   - 서명 기반 토큰 세션 (`AUTH_SECRET` HMAC-SHA256 서명)
   - 비밀번호 변경, 계정 비활성화(`isActive=false`), 역할 변경 시 DB의 `sessionVersion`이 증가하여 기존 모든 기기의 활성 세션이 즉시 강제 로그아웃 처리됨
3. **개인정보 안전 보관**
   - 고객 연락처(전화번호, 이메일)는 AES-256-GCM 암호화 보관
   - UI 및 리스트 노출 시 개인정보 자동 마스킹 처리
