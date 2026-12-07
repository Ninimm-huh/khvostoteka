# Хвостотека

Каталог питомцев приюта и кабинет сотрудников. Для разработки нужны Node.js 24 LTS, pnpm и Docker.

## Локальный запуск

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
