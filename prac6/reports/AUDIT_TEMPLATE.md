# 01. Аудит CSS-архитектуры

Автор / группа: Прилуцкий Владислав Олегович, 2024-ФГИИБ-ИС-2б · Репозиторий: https://github.com/Scammer-programmer/Web-dev-/tree/main/prac6 · Commit до правок: `a55d7f3`

## Гипотеза о причине (до изменения кода)

legacy.css подключён без `layer()`. Правила вне слоёв сильнее любого слоя при normal важности, поэтому чужой CSS перебивает библиотеку независимо от специфичности. @layer решает порядок между слоями. Он не решает `!important` (у него обратный порядок слоёв), глобальные классы внутри одного слоя, неверную семантику HTML и логику JS.

## Инвентаризация дефектов (минимум 12 доказанных причин)

| ID | Симптом и шаги воспроизведения | Файл:строка | Применённое правило и выигравший каскад | Первопричина | Минимальное исправление | Регрессионный тест |
|---|---|---|---|---|---|---|
| A-01 | Стили библиотеки в #workbench не работают. DevTools, Styles у любой кнопки | css/app.css:3 | `@import url('./legacy.css')` без слоя. Правила unlayered выше всех слоёв | Подрядный CSS вне каскадных слоёв | `@import ... layer(legacy)` | test 02 |
| A-02 | Все кнопки в #workbench одного синего цвета #2939a8. Скрин devtools/кнопка.png | css/legacy.css:3 | `#workbench .ui-button` (1,1,0) unlayered побеждает `.ui-button--primary` (0,1,0) в components | Вендор целится в классы библиотеки через ID | Правило убрано из вендора, вендор ограничен `.legacy-widget` | test 18, e2e тема |
| A-03 | Кнопка «Удалить» всегда #a41e24. Скрин devtools/удалить.png | css/legacy.css:4 | `#workbench .ui-button.is-danger` `!important`. После переноса в слой legacy important самого раннего слоя стал бы сильнее всех | !important во внешнем коде | !important удалён, правило ограничено `.legacy-widget .is-danger` | test 03 |
| A-04 | У всех кнопок прямые углы | css/legacy.css:2 | `button` (0,0,1) unlayered сильнее `.ui-button` border-radius в components | Глобальный тег в чужом CSS | `.legacy-widget button` | test 18 |
| A-05 | У полей нет кольца фокуса | css/legacy.css:7 | `input { outline: none }` unlayered сильнее `:where(:focus-visible)` в base | Глобальный сброс фокуса у подрядчика | Правило удалено из области библиотеки | test 18, ручной Tab |
| A-06 | Текст в карточке и во вложенном уведомлении 11px | css/legacy.css:6, css/components.css:21 | `.ui-card p` (0,1,1) unlayered задаёт .69rem. Также `.ui-card p` в components цепляет `.ui-alert p` того же веса и позже по порядку | Селектор потомка вместо прямого ребёнка | `.ui-card > p`, вендор без `.ui-card` | матрица card nested-alert |
| A-07 | Danger-метка и danger-уведомление стали как кнопка удаления. Скрин devtools/метка.png | css/states.css:11, index.html:36,39,40,41 | `.is-danger` (0,1,0) в слое states позже components, перебивает `.ui-tag--danger` и `.ui-alert--danger` | Глобальный служебный класс на разных семействах | Класс убран из HTML и CSS, работают модификаторы `--danger` | test 08, 17 |
| A-08 | У меток в карточках лишний отступ | css/states.css:12 | `:is(.ui-card, #workbench) .ui-tag` получает специфичность (1,1,0) от ID внутри `:is()` | `:is()` берёт самый сильный аргумент | Правило удалено | test 13 |
| A-09 | Метка выглядит кликабельной при наведении | css/states.css:13 | `.ui-tag:hover` cursor pointer и filter | Ложное интерактивное состояние | Правило удалено | матрица tag static |
| A-10 | Обязательные поля красные до ввода. Скрин devtools/поле.png | css/states.css:9-10 | `.ui-field:has(input:invalid) input` (0,2,2) срабатывает сразу, пустое required уже invalid | Визуал завязан на :invalid, а не на состояние JS | `.ui-field:has(input[aria-invalid="true"])` | test 09, e2e blur |
| A-11 | Нет видимого фокуса на кнопках | css/states.css:6 | `.ui-button:focus { outline: none }` в states сильнее base | Сброс фокуса без замены | `.ui-button:focus-visible` с outline токеном | test 05 |
| A-12 | Переключатель недоступен с клавиатуры | css/components.css:44 | `.ui-switch input { display: none }` убирает input из дерева доступности и порядка Tab | Скрытие нативного контрола | Визуально скрытый input `position: absolute` и `opacity: 0`, фокус на треке | test 06, e2e switch |
| A-13 | Окно не модальное, Tab уходит на страницу | js/app.js:15 | Каскад ни при чём, вызывается `dialog.show()` | Ошибка JS | `showModal()` и возврат фокуса в `close` | test 04, e2e dialog |
| A-14 | Горизонтальный скролл на 320 и 375 px. Скрин before/375 тёмная.png | css/components.css:12,17 | `min-width: 20rem` у поля и `22rem` у карточки больше ширины трека сетки | Фиксированная минимальная ширина | `min-width: 0` | test 10, e2e overflow |
| A-15 | Тёмная тема не меняет кнопки, текст уведомлений тёмный на тёмном | css/components.css:4,7,29 | Жёсткие `#3659d9`, `#b42336`, `#111827` не зависят от `data-theme` | Цвета вне токенов | Токены `--color-accent`, `--color-danger-strong`, `--color-ink` | test 07, e2e тема |
| A-16 | Отступы кнопки зависят от порядка двух блоков | css/components.css:2-3 | Второй `.ui-button` той же специфичности перезаписывает padding | Дублирование базового селектора | Один базовый блок | test 11 |
| A-17 | Анимации не отключаются при reduced motion | css/states.css, css/components.css | Нет `@media (prefers-reduced-motion: reduce)` | Нет режима для пользователей | Медиа-запрос отключает transition и transform | test 12 |

## Три трассировки каскада

Для каждой: **элемент → CSS-свойство → кандидаты с происхождением/важностью/слоем/специфичностью/порядком → победившее правило**.

1. primary button в legacy workbench. `#buttons .ui-button--primary` → `background-color`. Кандидаты author normal. `.ui-button--primary` слой components (0,1,0) значение #3659d9. `#workbench .ui-button` вне слоёв (1,1,0) значение #2939a8. Вне слоёв сильнее любого слоя, специфичность уже не сравнивается. Победило `#workbench .ui-button`, итог rgb(41, 57, 168). Скрин devtools/кнопка.png. После правки победило `.ui-button--primary` со значением `var(--color-accent)`, скрин devtools/кнопка после.png
2. danger tag во вложенной карточке. `#cards .ui-tag--danger` → `background-color`, `color`, `padding-inline`. `.ui-tag--danger` components (0,1,0) даёт var(--color-danger-bg). `.is-danger` states (0,1,0) даёт #c12236 и #ffffff. Слой states позже components, побеждает states. `.is-danger` вне слоёв задаёт только color #fff и он сильнее всех. padding от `:is(.ui-card, #workbench) .ui-tag` states (1,1,0) против `.ui-tag` components. Итог фон rgb(193, 34, 54), текст белый, отступ 16px. Скрин devtools/метка.png. После правки остался только `.ui-tag--danger`, скрин devtools/метка после.png
3. input с required до взаимодействия. `#user-email` → `border-color`, `background`. `.ui-field input` components (0,1,1) даёт var(--color-border). `.ui-field:has(input:invalid) input` states (0,2,2) даёт #b42336 и #fff0f2. Пустое required поле сразу `:invalid`, слой states позже, побеждает он. Итог красное поле до ввода. Скрин devtools/поле.png. Более сильный селектор не поможет, проблема в условии. Нужен признак состояния взаимодействия `aria-invalid`, который ставит JS после blur или submit

## Вывод

Архитектура. Подрядный CSS вне слоёв, !important, ID в селекторах, глобальный `.is-danger`, `:is()` с ID, селекторы потомков у карточки, жёсткие цвета вне токенов, фиксированные min-width, дубли базового блока. JS и семантика. `dialog.show()` вместо `showModal()`, `display: none` у checkbox, логика ошибки поля по `:invalid` вместо `aria-invalid`, отсутствие `aria-describedby` у поля имени.
