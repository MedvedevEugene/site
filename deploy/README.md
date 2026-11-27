# Развёртывание на VPS

Этот вариант рассчитан на один VPS: приложение Next.js, PostgreSQL и Caddy (HTTPS) работают в Docker. Внешне доступны только порты 80 и 443; база данных наружу не открывается.

## Что заказать

В Selectel создайте обычный **VPS/VDS 2 vCPU, 4 ГБ RAM, 50 ГБ SSD** с Ubuntu 24.04. Для сайта, личного кабинета, заявок и базы этого достаточно на старте. Домен остаётся у текущего регистратора.

## Первый запуск

1. В DNS домена создайте A-запись `@` на публичный IP VPS. При необходимости создайте такую же запись `www`.
2. На сервере установите Docker Engine и Docker Compose Plugin, затем клонируйте репозиторий:
   ```sh
   git clone <repository-url> site
   cd site
   ```
3. Создайте секретный файл и перенесите в него все значения из Vercel → Settings → Environment Variables. Адрес сайта укажите уже с реальным доменом:
   ```sh
   cp .env.production.example .env
   chmod 600 .env
   ```
4. Соберите образы, создайте таблицы и запустите сервисы:
   ```sh
   docker compose -f docker-compose.production.yml build --pull
   docker compose -f docker-compose.production.yml --profile maintenance run --rm migrate
   docker compose -f docker-compose.production.yml up -d
   ```
5. Проверьте состояние и логи:
   ```sh
   docker compose -f docker-compose.production.yml ps
   docker compose -f docker-compose.production.yml logs -f app
   ```

После появления DNS-записи Caddy сам выпустит и продлевает HTTPS-сертификат. Не запускайте `prisma db seed` на боевой базе: он очищает данные.

## Резервная копия

Добавьте на сервере ежедневный запуск в `crontab -e`:

```cron
30 3 * * * /path/to/site/deploy/backup-postgres.sh >/var/log/izhsiz-backup.log 2>&1
```

Скрипт хранит 14 последних ежедневных копий в папке `backups`. После первого запуска стоит подключить отдельное объектное хранилище для второй копии: резерв только на том же VPS не защищает от потери самого сервера.

## Обновление сайта

```sh
git pull origin main
docker compose -f docker-compose.production.yml build
docker compose -f docker-compose.production.yml --profile maintenance run --rm migrate
docker compose -f docker-compose.production.yml up -d
```
