# Managed Invoicing SaaS — Cloud DevOps Lab

A deliberately small invoicing platform for practicing Docker, Kubernetes, CI/CD, security, monitoring and later AWS migration.

## Architecture
Frontend (Nginx) -> Backend (Node.js/Express) -> PostgreSQL.

## Prerequisites
Git, Docker + Compose, Node.js 22 for local tests, kubectl and Minikube for Kubernetes.

## Local
```bash
docker compose build
docker compose up -d
docker compose ps
curl http://localhost:8080/api/health
curl -X POST http://localhost:8080/api/customers -H 'Content-Type: application/json' -d '{"name":"ABC Maintenance","email":"contact@abc.tn"}'
curl -X POST http://localhost:8080/api/invoices -H 'Content-Type: application/json' -d '{"customer_id":1,"invoice_number":"INV-2026-00001","tax":190,"items":[{"description":"Maintenance","quantity":4,"unit_price":250},{"description":"Inspection","quantity":2,"unit_price":100}]}'
```

## Tests
```bash
cd backend
npm install
npm test
npm run lint
```

## Minikube
```bash
minikube start
eval $(minikube docker-env)
docker build -t managed-invoicing-backend:local ./backend
docker build -t managed-invoicing-frontend:local ./frontend
kubectl apply -f deploy/k8s/namespace.yaml
kubectl apply -f deploy/k8s/postgres.yaml
kubectl apply -f deploy/k8s/backend.yaml
kubectl apply -f deploy/k8s/frontend.yaml
kubectl get pods -n invoicing
minikube service frontend -n invoicing --url
```

## Backup
```bash
chmod +x scripts/backup.sh
./scripts/backup.sh
```

## Security note
This is a training MVP. It does not implement real authentication/authorization and should not be exposed publicly as a financial application. The tenant header is a learning placeholder.

## Next phases
1. Authentication + RBAC
2. Proper multi-tenancy
3. PDF invoices
4. Prometheus/Grafana
5. Trivy/Gitleaks/SCA/SAST
6. Terraform + Ansible
7. VPS deployment
8. AWS: ECR, RDS, VPC, EKS, S3, ALB, IAM
