# 04. Регрессионный отчёт

## Сборка и окружение

Node: v22.22.1 · Browser/version: Google Chrome 157, Playwright Chromium 159 · Commit: `a1a3f3d`

## Тестирование

- `npm test`: 18 / 18 пройдено. До правок было 4 / 18, лог в npm-test-before.txt и npm-test-after.txt
- `npm run test:e2e`: 6 / 6 пройдено, лог в e2e-after.txt
- 320 / 375 / 768 / 1024 / 1440 / 1920 px: overflow 0 на всех ширинах в обеих темах, скрины в screenshots/after
- light / dark / reduced-motion / Tab / Shift+Tab / Space / Enter / Escape: темы переключаются через токены, reduced-motion даёт transition 0s, Tab проходит переключатели и пропускает disabled, Space переключает, Escape закрывает окно и возвращает фокус, Enter отправляет форму
- Нет глобального горизонтального скролла: да, overflow на body не скрывался
- Сторонний виджет сохранён и не влияет на библиотеку: да, Georgia и радиус 0 только внутри `.legacy-widget`, кнопки библиотеки радиус 12px

## Доказательства

| Проверка | Команда/сценарий | Результат | Скриншот/ссылка |
|---|---|---|---|
| Контраст уведомлений | qa-result.txt, 4 роли в 2 темах | от 8.56 до 14.33 | screenshots/after/768 тёмная.png |
| Фокус переключателя | e2e switch, Tab и Space | outline solid на треке, checked true | screenshots/after/фокус переключателя.png |
| Действительно модальное окно | e2e dialog | `:modal` true, фокус вернулся на #open-dialog | screenshots/after/диалог.png |
| Контракт кнопки | test 11, e2e primary | один базовый блок, цвет из токена | screenshots/devtools/кнопка после.png |
| Длинный текст карточки | e2e overflow, 320 px | перенос, overflow 0 | screenshots/after/320 светлая.png |

## Известные ограничения

1. Правила вне слоёв по-прежнему сильнее всех. Если кто-то подключит новый CSS без `layer()`, конфликт вернётся. Защита только тест 02 и ревью.
2. Тесты проверяют CSS регулярными выражениями. Корректное решение другой записью может упасть, а ошибка в иной форме пройти.
3. Контраст и hover проверены скриптом qa-result.txt, а не тестом в CI. Визуальной регрессии по скриншотам нет.

## До/после

Кнопки в #workbench. До `#workbench .ui-button` вне слоёв давал фон #2939a8 всем вариантам, скрин devtools/кнопка.png. После импорта legacy в слой и ограничения вендора областью `.legacy-widget` побеждает `.ui-button--primary` со значением `var(--color-accent)`, скрин devtools/кнопка после.png. Без ID и !important новый вариант кнопки добавляется одним классом-модификатором, а тема меняется только в tokens.css.

```diff
-@import url('./legacy.css');
+@import url('./legacy.css') layer(legacy);
-#workbench .ui-button { background: #2939a8; padding: .45rem .65rem; }
-#workbench .ui-button.is-danger { background: #a41e24 !important; }
+.legacy-widget .is-danger { background: #a41e24; color: #fff; }
```
