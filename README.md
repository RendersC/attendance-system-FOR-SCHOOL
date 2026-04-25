# QR Attend — Умная система посещаемости

Веб-приложение для отметки присутствия учеников через QR-код или ручной ввод кода.

## Стек
- **Backend**: Go, Gin, SQLite, WebSocket, HMAC-SHA256 TOTP
- **Frontend**: React, Tailwind CSS v4, Vite, Lucide icons
- **Инфраструктура**: Docker Compose, nginx

## Запуск
```bash
docker compose up --build
# Открыть http://localhost
# Пароль учителя: admin (задаётся через TEACHER_PASSWORD в docker-compose.yml)
```

## Защита от мухлежа
- Токен обновляется каждые 30 секунд (HMAC-SHA256)
- Устройство определяется по UUID fingerprint в localStorage
- Повторная отметка с одного устройства заблокирована на уровне БД
