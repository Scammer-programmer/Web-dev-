export const home = `
  <section class="panel intro">
    <p class="eyebrow">Рабочее пространство без лишних звонков</p>
    <h1>Найдите место для продуктивной работы</h1>
    <p>Выберите помещение, время и услуги. Оформите бронирование онлайн.</p>
    <a class="button" data-route href="/spaces">Открыть каталог</a>
  </section>`

export const catalog = `
  <h1>Каталог помещений</h1>
  <p class="muted" id="catalog-count"></p>
  <section class="grid" id="space-list" aria-label="Помещения"></section>`

export function card() {
  const item = document.createElement('article')
  item.className = 'space-card stack'
  item.innerHTML = `
    <div class="thumb"></div>
    <h2></h2>
    <p class="muted"></p>
    <p class="price"></p>
    <a class="button" data-route>Подробнее</a>`
  return item
}

export const detail = `
  <a data-route href="/spaces">← В каталог</a>
  <h1 id="space-name"></h1>
  <div class="layout">
    <section class="panel stack">
      <div class="thumb"></div>
      <p id="space-description"></p>
      <p id="space-capacity"></p>
      <p id="space-services"></p>
    </section>
    <aside class="panel stack">
      <p class="price" id="space-rate"></p>
      <a class="button" id="start-booking" data-route>Забронировать</a>
    </aside>
  </div>`

export const booking = `
  <a data-route href="/spaces">← Каталог</a>
  <h1>Оформление бронирования</h1>
  <ol class="steps" aria-label="Этапы">
    <li data-step="1">1. Помещение</li>
    <li data-step="2">2. Дата и время</li>
    <li data-step="3">3. Услуги</li>
    <li data-step="4">4. Проверка</li>
  </ol>
  <div class="layout">
    <section class="panel">
      <form id="booking-form" class="stack" novalidate>
        <div id="step-content" class="stack"></div>
        <div id="form-error" class="error" role="alert"></div>
        <div class="actions">
          <button type="button" class="secondary" id="prev-step">Назад</button>
          <button type="submit" id="next-step">Продолжить</button>
        </div>
        <button type="button" id="cancel-draft">Отменить оформление</button>
      </form>
    </section>
    <aside class="panel stack" aria-label="Расчёт стоимости">
      <h2>Ваше бронирование</h2>
      <div id="summary"></div>
      <p class="price" id="total" aria-live="polite"></p>
    </aside>
  </div>`

export const step1 = `
  <h2>Помещение</h2>
  <label>Выбранное помещение<select id="space-select" name="spaceId" required></select></label>
  <p id="capacity"></p>`

export const step2 = `
  <h2>Дата и время</h2>
  <div class="fields">
    <label>Дата<input name="date" type="date" required></label>
    <label>Начало (час)<input name="startHour" type="number" required></label>
    <label>Продолжительность (ч)<input name="hours" type="number" required></label>
    <label>Количество участников<input name="people" type="number" required></label>
  </div>
  <p class="muted" id="limits"></p>`

export const step3 = `
  <h2>Дополнительные услуги</h2>
  <fieldset>
    <legend>Выберите услуги</legend>
    <div id="service-options" class="stack"></div>
  </fieldset>`

export const step4 = `
  <h2>Проверьте данные</h2>
  <div id="review" class="stack"></div>`

export const confirmation = `
  <section class="panel stack">
    <h1>Бронирование оформлено</h1>
    <div id="booking-result" class="stack"></div>
    <div class="actions">
      <a class="button" data-route href="/my-bookings">Мои бронирования</a>
      <a class="button secondary" data-route href="/spaces">В каталог</a>
    </div>
  </section>`

export const history = `
  <h1>Мои бронирования</h1>
  <div id="bookings-list" class="grid"></div>`
  // Добавил шаблон 
export const analytics = ` 
  <h1>Аналитика бронирований</h1>
  <div class="stack">
    <div class="fields">
      <label>Дата начала<input type="date" id="date-from"></label>
      <label>Дата окончания<input type="date" id="date-to"></label>
    </div>
    <div class="grid" aria-live="polite">
      <div class="panel">Бронирований<p class="price" id="booking-count"></p></div>
      <div class="panel">Общая стоимость<p class="price" id="booking-sum"></p></div>
      <div class="panel">Средний чек<p class="price" id="booking-average"></p></div>
    </div>
    <section class="panel stack">
      <h2>Бронирования по типам помещений</h2>
      <div class="stack" id="chart" role="status"></div>
    </section>
  </div>`

export const notFound = `
  <section class="panel">
    <h1>404. Страница не найдена</h1>
    <a class="button" data-route href="/">На главную</a>
  </section>`

export const failure = `
  <section class="panel">
    <h1>Не удалось загрузить данные</h1>
    <p role="alert">Проверьте подключение к сети и попробуйте ещё раз.</p>
    <button type="button">Повторить</button>
  </section>`
