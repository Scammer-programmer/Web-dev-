import { startRouter } from './router.js'
import { api } from './services/api.js'
import * as views from './views/templates.js'
import { line, when, serviceNames } from './views/format.js'
import { showBooking } from './views/booking.js'

const app = document.querySelector('#app')
const types = { desk: 'Рабочее место', meeting: 'Переговорная', office: 'Кабинет', hall: 'Конференц-зал' }
let pageNumber = 0
let bookingData

function showCatalog(rooms) {
  document.querySelector('#catalog-count').textContent = `${rooms.length} помещений`
  const list = document.querySelector('#space-list')
  for (const room of rooms) {
    const item = views.card()
    item.querySelector('.thumb').textContent = types[room.type]
    item.querySelector('h2').textContent = room.name
    item.querySelector('.muted').textContent = `До ${room.capacity} чел.`
    item.querySelector('.price').textContent = `${room.hourlyRate} ₽/час`
    const link = item.querySelector('a')
    link.href = '/spaces/' + room.id
    link.setAttribute('aria-label', 'Подробнее про ' + room.name)
    list.append(item)
  }
}

function showDetail(room, services) {
  document.querySelector('#space-name').textContent = room.name
  document.querySelector('.thumb').textContent = types[room.type]
  document.querySelector('#space-description').textContent = room.description
  document.querySelector('#space-capacity').textContent = `Вместимость до ${room.capacity} чел.`
  document.querySelector('#space-services').textContent = 'Услуги: ' + serviceNames(room.services, services)
  document.querySelector('#space-rate').textContent = `${room.hourlyRate} ₽/час`
  document.querySelector('#start-booking').href = `/booking/${room.id}/1`
}

function showResult(booking, room) {
  document.querySelector('#booking-result').append(
    line(`Бронь № ${booking.id}`, 'h2'), line(room.name), line(when(booking)),
    line(`Итого: ${booking.total} ₽`)
  )
}

function showHistory(bookings, rooms) {
  const list = document.querySelector('#bookings-list')
  for (const booking of bookings) {
    if (booking.seed) continue
    const room = rooms.find(item => item.id === booking.spaceId)
    const item = document.createElement('article')
    item.className = 'panel stack'
    item.append(line(room.name, 'h2'), line(`Бронь № ${booking.id}`), line(when(booking)), line(`${booking.total} ₽`))
    list.append(item)
  }
  if (!list.childElementCount) list.textContent = 'У вас пока нет бронирований.'
}

function showAnalytics(bookings, rooms) {
  const from = document.querySelector('#date-from') //нач дата
  const to = document.querySelector('#date-to') // конеч дата
  const chart = document.querySelector('#chart') // блок для диаграммы
 
  function update() {
    let count = 0
    let sum = 0
    const byType = {}

    for (const booking of bookings) {
      /* пропускаем тестовые брони и даты вне периода */
      if (booking.seed) continue
      if (from.value && booking.date < from.value) continue
      if (to.value && booking.date > to.value) continue
      count++
      sum += booking.total

      /* считаем брони по типам помещений */
      const room = rooms.find(item => item.id === booking.spaceId)
      const type = room.type
      byType[type] = (byType[type] || 0) + 1
    }

    /* если броней нет, на ноль не делим */
    let average 

    if (count > 0) {
      average = sum / count
    } else {
      average = 0
    }

    document.querySelector('#booking-count').textContent = count
    document.querySelector('#booking-sum').textContent = sum.toLocaleString('ru-RU') + ' ₽'
    document.querySelector('#booking-average').textContent = average.toLocaleString('ru-RU', { maximumFractionDigits: 2 }) + ' ₽'

    chart.replaceChildren()
    if (from.value && to.value && from.value > to.value) {
      chart.textContent = 'Дата начала позже даты окончания.'
    } else if (count === 0) {
      chart.textContent = 'За выбранный период бронирований нет.'
    }

    for (const type in byType) {
      const row = document.createElement('div')
      row.className = 'chart-row'
      const bar = document.createElement('div')
      bar.className = 'bar'
      /* ширина полоски в процентах */
      bar.style.width = byType[type] / count * 100 + '%'
      row.append(line(types[type]), bar, line(byType[type], 'strong'))
      chart.append(row)
    }
  }

  from.oninput = update
  to.oninput = update
  update()
}

async function load({ page, id }) {
  if (page !== 'booking') bookingData = null
  if (page === 'catalog') return [await api.spaces()]
  if (page === 'detail') return Promise.all([api.space(id), api.services()])
  if (page === 'booking') {
    if (!bookingData) {
      bookingData = Promise.all([api.spaces(), api.services(), api.tariffs(), api.meta()])
    }
    const [rooms, services, tariffs, meta] = await bookingData
    const room = rooms.find(item => item.id === id)
    return [room, { rooms, services, tariffs, meta }]
  }
  if (page === 'confirmation') {
    const booking = await api.booking(id)
    return [booking, await api.space(booking.spaceId)]
  }
  if (page === 'history' || page === 'analytics') return Promise.all([api.bookings(), api.spaces()])
  return [] // Получение данных
}

async function render(route, error) {
  const current = ++pageNumber
  let { page } = route
  let data
  try {
    data = await load(route)
  } catch (err) {
    if (current !== pageNumber) return
    bookingData = null
    page = err.status === 404 ? 'notFound' : 'failure'
  }

  if (current !== pageNumber) return
  if (page === 'booking' && !data[0]) page = 'notFound'
  app.innerHTML = views[page]
  if (page === 'catalog') showCatalog(...data)
  if (page === 'detail') showDetail(...data)
  if (page === 'confirmation') showResult(...data)
  if (page === 'history') showHistory(...data)
  if (page === 'analytics') showAnalytics(...data) // запуск аналитики 
  if (page === 'booking') showBooking(route, error, ...data) 
  if (page === 'failure') app.querySelector('button').onclick = () => render(route)

  if (current !== pageNumber) return
  const title = app.querySelector('#step-content h2') || app.querySelector('h1')
  document.title = title.textContent + ' | SpaceBook'
  for (const link of document.querySelectorAll('header a')) {
    if (link.pathname === location.pathname) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  }
  title.tabIndex = -1
  title.focus({ preventScroll: true })
  window.scrollTo(0, 0)
}

startRouter(render)
