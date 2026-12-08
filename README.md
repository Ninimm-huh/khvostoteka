# Хвостотека

Каталог питомцев приюта и кабинет сотрудников. Для разработки нужны Node.js 24 LTS, pnpm и Docker.

## Демо через Docker

Скопируй `.env.example` в `.env`. Заполни `POSTGRES_PASSWORD`, `BETTER_AUTH_SECRET`, `DEMO_ADMIN_PASSWORD` и `DEMO_STAFF_PASSWORD`. Запусти сборку и демо:

```powershell
docker compose up --build -d
```

Сайт открывается на [localhost:3000](http://localhost:3000). Compose дождётся готовности PostgreSQL, применит миграции и наполнит базу перед запуском Next.js. После первой сборки для повторного запуска достаточно `docker compose up -d`. Фотографии и PostgreSQL хранятся в отдельных томах.

Если меняешь порт сайта через `APP_PORT`, укажи тот же порт в `BETTER_AUTH_URL`. В контейнере используются параметры `POSTGRES_*` из `.env`.

Для демонстрации открой каталог `/animals`, выбери питомца со статусом «Ищет дом» и отправь заявку с вымышленными контактами. Затем войди через `/admin/login` как `staff@example.test` с паролем `DEMO_STAFF_PASSWORD` из `.env` и открой «Заявки». Для проверки сотрудников и настроек приюта войди как `admin@example.test` с паролем `DEMO_ADMIN_PASSWORD`.

## Разработка на компьютере

Скопируй `.env.example` в `.env`. Укажи пароль PostgreSQL и соответствующий ему `DATABASE_URL`, сгенерируй `BETTER_AUTH_SECRET` по примеру в файле. Для заполнения базы также задай `DEMO_ADMIN_PASSWORD` и `DEMO_STAFF_PASSWORD`.

```powershell
pnpm install
docker compose up -d db
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Сайт открывается на [localhost:3000](http://localhost:3000). Команда `pnpm db:seed` добавляет 22 демонстрационные анкеты, фотографии и три заявки, а также аккаунты `admin@example.test` и `staff@example.test`. Существующие записи и пароли сохраняются при повторном запуске. Фото берутся из папки `seed-photos`. [Источники снимков](seed-photos/README.md)

`pnpm test` запускает тесты Vitest. Интеграционный тест применяет миграции к временному PostgreSQL и проверяет повторное наполнение, вход и каталог.

## Первый администратор

Убедись, что в локальном `.env` заданы `DATABASE_URL`, `BETTER_AUTH_URL` и `BETTER_AUTH_SECRET`. Выполни `pnpm db:migrate` и убедись, что в базе есть приют.

В PowerShell введи пароль (не менее 8 символов) по запросу и запусти команду со своим email и именем:

```powershell
$password = Read-Host -AsSecureString "Пароль администратора"
$env:ADMIN_PASSWORD = [System.Net.NetworkCredential]::new("", $password).Password
try {
  pnpm create-admin admin@example.com "Имя администратора"
} finally {
  Remove-Item Env:ADMIN_PASSWORD
}
```

## Фотографии питомцев

Сервер хранит файлы в `UPLOAD_DIR` (по умолчанию `./uploads`). Для загрузки передавай файлы в `FormData` под повторяющимся ключом `photos`. Адрес файла имеет вид `/uploads/<имя>`. Для предпросмотра скрытой карточки используй прямой запрос из браузера, например `next/image` с `unoptimized`, чтобы сервер получил cookie сотрудника.

Если файл был недоступен при удалении, запись о нём остаётся в очереди. После восстановления доступа к папке её можно обработать командой `pnpm photos:cleanup`.

## Резервная копия базы

В PowerShell из папки проекта выполни команды для сохранения копии и проверки восстановления. Скрипт восстанавливает копию в новую базу с указанным именем.

```powershell
.\scripts\database-backup.ps1 -DumpPath .\backups\khvostoteka.dump
.\scripts\database-backup.ps1 -DumpPath .\backups\khvostoteka.dump -RestoreTo khvostoteka_restore
```

Фотографии находятся в томе `uploads`. Для переноса на другой компьютер сохрани их отдельно, например командой `docker compose cp app:/app/uploads/. ./backups/uploads`. Для полной копии останови запись в базу и загрузку файлов на время копирования.
