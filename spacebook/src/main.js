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
  if (page === 'history') return Promise.all([api.bookings(), api.spaces()])
  return []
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
