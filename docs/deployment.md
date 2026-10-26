# LeadFlow CRM 배포

## 운영 파이프라인 (2026-10-08)

```
브라우저 → Cloudflare edge (CNAME → tunnel `pianist`)
        → cloudflared ingress: leadflow-demo.devfor.link → https://localhost:443 (noTLSVerify)
        → Traefik :443 (Host(`leadflow-demo.devfor.link`), sablier-leadflow@file)
        → Sablier (group leadflow, 유휴 1h 뒤 stop / 요청 시 wakeup)
        → leadflow-crm-app-1 :3000 (postgres_default / minio_default 공유 인프라)
```

- CF 터널: `~/.cloudflared/config.yml` ingress + `cloudflared tunnel route dns pianist leadflow-demo.devfor.link` 한 쌍으로 등록됨
- Sablier 미들웨어 `sablier-leadflow`는 Traefik `dynamic.yml`에 등록, `sessionDuration: 1h`, Uptime Kuma UA는 깨우지 않음
- 컨테이너는 `restart: "no"`(scale-to-zero)이며 node fetch 기반 healthcheck로 기동 완료를 감지

### CD — 태그 push 시 자동 리빌드

```
git tag vX.Y.Z && git push origin vX.Y.Z
  → Forgejo repo webhook (push, branch_filter=`refs/tags/*`)
  → POST https://portainer.devfor.link/api/stacks/webhooks/<uuid>
  → Portainer stack `leadflow-crm` (id 31) auto-update: git pull + build + 재배포
```

- 스택은 `refs/heads/main`을 추적 — 태그는 트리거일 뿐 배포 대상은 main HEAD
- `AutoUpdate.ForceUpdate=true` + `ForcePullImage=true` — 이미 배포된 커밋에 태그만 붙여도 항상 리빌드
- 커밋만 push하면 배포되지 않는다 — 커밋 + 태그 push가 릴리스 절차
- `compose.yaml`은 `env_file` 대신 `${VAR}` 인터폴레이션만 사용한다. Portainer Git checkout에는 `.env`가 없으므로 모든 런타임 값은 Portainer Stack 환경 변수로 주입된다. 로컬 `docker compose`는 프로젝트 `.env`로 자동 인터폴레이션되므로 기존 워크플로우와 동일
- 스택 webhook URL의 `<uuid>`는 인증 없는 트리거 엔드포인트 — 외부 노출 금지
- 수동 재배포: Portainer UI → Stacks → leadflow-crm → Pull and redeploy, 또는 webhook URL에 POST(204)

## Traefik 데모 배포 (수동)

`compose.yaml`은 기존 외부 Docker 네트워크 `traefik_default`, `postgres_default`, `minio_default`에 연결됩니다. PostgreSQL과 MinIO 컨테이너를 새로 만들지 않으며, 애플리케이션만 `leadflow-demo.devfor.link`으로 노출합니다.

### 1. 운영 환경 변수 준비

`.env`에 아래 값을 설정합니다. 기존 DB·MinIO 값은 유지합니다.

```dotenv
AUTH_SECRET=<32자 이상 무작위 문자열>
CONTACT_ENCRYPTION_KEY=<base64 형식 32바이트 키>
CONTACT_HASH_KEY=<base64 형식 32바이트 키>
OPEN_POOL_JOB_SECRET=<오픈DB 자동전환 작업용 무작위 문자열>
```

`CONTACT_ENCRYPTION_KEY`와 `CONTACT_HASH_KEY`는 고객 전화번호·이메일 암호화 및 검색에 쓰입니다. 운영 중 변경하면 기존 고객 연락처를 복호화하거나 검색할 수 없으므로 비밀관리 도구와 백업에 안전하게 보관합니다.

### 2. 이미지 빌드와 기동

```bash
docker compose up -d --build
docker compose ps
docker compose logs -f app
```

컨테이너 시작 시 `prisma migrate deploy`가 실행된 뒤 Next.js 서버가 시작됩니다. Traefik은 `leadflow-demo.devfor.link` HTTPS 요청을 컨테이너 3000번 포트로 전달합니다.

### 한글·초성 검색 데이터 백필

신규 수기 리드는 등록 시 고객명과 차량명의 정규화 문자열·초성 문자열을 자동 저장합니다. 한글 검색 마이그레이션 전에 생성된 기존 리드는 이 검색 컬럼이 비어 있을 수 있으므로, 배포 후 한 번만 아래 스크립트를 실행합니다.

```bash
docker cp scripts/backfill-hangul-search.ts leadflow-crm-app-1:/app/backfill-hangul-search.ts
docker exec leadflow-crm-app-1 npx tsx /app/backfill-hangul-search.ts
```

스크립트는 빈 `nameSearch`·`nameChoseong` 및 `carModelSearch`·`carModelChoseong`만 채우며, 원본 고객명·차량명·연락처는 변경하지 않습니다. 실행 후 빈 컬럼이 없는지 확인합니다.

```bash
docker exec postgres psql -U postgres -d 'lead-flow' -At -F $'\t' -c "select (select count(*) from \"LeadContact\" where \"nameSearch\" = '' or \"nameChoseong\" = ''), (select count(*) from \"LeadVehicle\" where \"carModelSearch\" = '' or \"carModelChoseong\" = '');"
```

### 점검과 롤백

```bash
curl -I https://leadflow-demo.devfor.link/
docker compose logs --tail=100 app
docker compose down
```

롤백은 이전 Git 커밋으로 되돌린 뒤 같은 `docker compose up -d --build`를 실행합니다. 데이터베이스 마이그레이션은 되돌리지 않으므로, 운영 반영 전 DB 백업을 반드시 생성합니다.


## 2026-10-26 운영 의존성 보안 패치

- Next.js 15.5.28과 기존 Next 15에 고정된 PostCSS의 보안 버전 8.5.28을 사용한다. Prisma 및 전이 의존성은 선언된 같은 메이저 범위에서 보안 수정 버전으로 잠근다.
- 직접 사용하는 Zod 3에는 해당 보안 수정이 없어 Zod 4.6.7로 전환했다. 필수 환경변수의 `required_error`/`invalid_type_error`를 `error` 콜백으로 바꾸어 기존 누락·타입 오류 문구를 보존했다. 상위 라이브러리 내부 Zod에 강제 major override를 적용하지 않았다.
- 공식 migration guide와 실제 정규식 비교에서 사용 중인 이메일 허용 정책은 동일하다. 일반 스키마의 parse/safeParse, nativeEnum, refine 및 issues 사용은 유지된다. Zod 4는 Infinity와 안전 정수 범위 밖의 숫자를 거절한다.
- 배포 이미지에서 갱신 소스와 Zod 4를 읽기 전용으로 연결하여 실제 환경·리드 스키마의 정상 입력, 잘못된 이메일·기간 및 기존 오류 문구를 확인했다. 전체 이미지 빌드·HTTP 상태 확인은 최신 main 재배포에서 수행한다.
