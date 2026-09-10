# LeadFlow CRM 배포

## Traefik 데모 배포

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
