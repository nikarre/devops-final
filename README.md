# DevOps Final Project

Node.js 20, Docker, GitHub Actions, Prometheus, Grafana и Ansible.

## Запуск

```bash
npm ci
npm run lint
npm test
docker compose up -d
```

- http://localhost:3000/ — приложение
- http://localhost:3000/health — проверка работы
- http://localhost:3000/metrics — метрики Prometheus
- http://localhost:9090/targets — цель app
- http://localhost:3001 — Grafana (admin/admin, только для локального стенда)

Prometheus подключается к app:3000. В Grafana источник Prometheus добавляется автоматически.

## CI/CD

На push и PR в main и develop запускаются lint и test. Test использует PostgreSQL и проверяет стек. После успешного push в main образ отправляется в GHCR с тегами latest и SHA коммита. Скриншоты и логи лежат в артефакте devops-evidence соответствующего запуска Actions.

## Ansible

Плейбук рассчитан на Ubuntu с sudo-доступом. Если Docker уже установлен, установка пропускается.

```bash
docker compose down
ansible-playbook -i localhost, deploy.yml
ansible-playbook -i localhost, deploy.yml
```

Проект копируется в /opt/devops-final и запускается через Docker Compose. Повторный запуск в норме не меняет файлы и контейнеры (changed=0).
