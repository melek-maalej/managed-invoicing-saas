#!/usr/bin/env bash
set -euo pipefail
mkdir -p backups
docker compose exec -T postgres pg_dump -U invoicing invoicing | gzip > "backups/invoicing-$(date +%Y%m%d-%H%M%S).sql.gz"
echo "Backup created."