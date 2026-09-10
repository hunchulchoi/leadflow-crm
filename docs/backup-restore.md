# PostgreSQL 백업 및 복구

`scripts/backup-postgres.sh`는 `DATABASE_URL`의 PostgreSQL을 custom-format으로 백업합니다. 백업 디렉터리는 기본 `./backups/postgres`, 보존 기간은 기본 30일입니다.

```bash
DATABASE_URL='postgresql://…' BACKUP_DIR=/srv/leadflow-backups BACKUP_RETENTION_DAYS=30 bash scripts/backup-postgres.sh
```

cron은 매일 새벽에 실행하고, 백업 디렉터리는 애플리케이션 호스트와 분리된 암호화 저장소로 동기화합니다. 월 1회 다음처럼 빈 복구 DB에서 검증합니다. 운영 DB에 직접 복구하지 않습니다.

```bash
createdb leadflow_restore_check
pg_restore --clean --if-exists --no-owner --dbname=leadflow_restore_check /srv/leadflow-backups/leadflow-YYYYMMDDTHHMMSSZ.dump
psql leadflow_restore_check -c 'SELECT count(*) FROM "Lead";'
dropdb leadflow_restore_check
```

복구 전에는 현재 운영 DB의 새 백업을 만들고, 애플리케이션을 유지보수 모드로 전환하며, 복구 후 `npx prisma migrate deploy`와 로그인·리드 조회 스모크 테스트를 실행합니다.
