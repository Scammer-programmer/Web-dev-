# SpaceBook

Практическая работа № 8. Сайт для бронирования помещений.

## Запуск

Нужен Node.js 22.12 или новее. В папке `spacebook` запустить

```sh
npm run dev
```

Открыть [сайт](http://127.0.0.1:4173). После перезапуска сервера новые брони пропадают.

## Тесты

Сначала остановить сервер через Ctrl+C.

```sh
npm ci
npx playwright install chromium
npm run test:e2e
```

На Ubuntu 26.04 для установки Chromium подошла такая команда.

```sh
PLAYWRIGHT_HOST_PLATFORM_OVERRIDE=ubuntu24.04-x64 npx playwright install chromium
```

## Сборка

После `npm ci` выполнить

```sh
npm run build
npm start
```

Адрес тот же.
