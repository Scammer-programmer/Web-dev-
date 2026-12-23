import * as views from './templates.js'
import { interval, line, serviceNames, time, when } from './format.js'
import { navigate } from '../router.js'
import { api } from '../services/api.js'
import { draft, saveDraft, resetDraft, selectRoom } from '../state/draft.js'
import { calculatePrice } from '../domain/pricing.js'
import { firstInvalidStep, freeHour, validateStep } from '../domain/validation.js'

let sending = false

function showPrice(room, services, tariffs, meta) {
  const summary = document.querySelector('#summary')
  const total = document.querySelector('#total')
  summary.replaceChildren(line(room.name, 'strong'), line(`${room.hourlyRate} ₽/час`))
  if (firstInvalidStep(draft, room, meta, tariffs) < 4) {
    total.textContent = 'Итого: — ₽'
    return
  }

  const price = calculatePrice(room, draft, services, tariffs)
  const rent = price.weekend ? 'Аренда в выходной' : 'Аренда'
  summary.append(line(when(draft)), line(`${rent}: ${price.rent} ₽`),
    line(`Скидка: ${price.discount} ₽`), line(`Услуги: ${price.extras} ₽`))
  total.textContent = `Итого: ${price.total} ₽`
}

function fillStep(form, step, room, data) {
  const { rooms, services, tariffs, meta } = data
  document.querySelector(`[data-step="${step}"]`).setAttribute('aria-current', 'step')
  document.querySelector('#step-content').innerHTML = views['step' + step]
  const fields = form.elements

  if (step === 1) {
    for (const item of rooms) {
      fields.spaceId.add(new Option(item.name, item.id))
    }
    fields.spaceId.value = room.id
    document.querySelector('#capacity').textContent = `Вместимость: ${room.capacity} чел.`
  }

  if (step === 2) {
    const { openHour, closeHour, minHours, maxHours } = tariffs
    fields.date.min = meta.today
    fields.startHour.min = openHour
    fields.startHour.max = closeHour - 1
    fields.hours.min = minHours
    fields.hours.max = maxHours
    fields.people.min = 1
    fields.people.max = room.capacity
    for (const input of form.querySelectorAll('input')) {
      input.value = draft[input.name] ?? ''
    }
    document.querySelector('#limits').textContent =
      `С ${time(openHour)} до ${time(closeHour)}, от ${minHours} до ${maxHours} ч. До ${room.capacity} чел.`
  }

  if (step === 3) {
    const options = document.querySelector('#service-options')
    if (!room.services.length) options.textContent = 'Для этого помещения нет дополнительных услуг.'
    for (const service of services) {
      if (!room.services.includes(service.id)) continue
      const label = document.createElement('label')
      label.className = 'check'
      const input = document.createElement('input')
      input.type = 'checkbox'
      input.name = 'serviceIds'
      input.value = service.id
      input.checked = draft.serviceIds.includes(service.id)
      label.append(input, `${service.name} +${service.price} ₽`)
      options.append(label)
    }
  }

  if (step === 4) {
    document.querySelector('#review').append(
      line(room.name, 'strong'), line(when(draft)), line(`Участников: ${draft.people}`),
      line('Услуги: ' + serviceNames(draft.serviceIds, services))
    )
    document.querySelector('#next-step').textContent = 'Подтвердить'
  }
}

function showErrors(form, errors) {
  for (const input of form.querySelectorAll('.fields input')) {
    const message = errors[input.name]
    const id = input.name + '-error'
    document.getElementById(id)?.remove()
    input.removeAttribute('aria-invalid')
    input.removeAttribute('aria-describedby')
    if (message) {
      const hint = line(message, 'span')
      hint.className = 'error'
      hint.id = id
      hint.setAttribute('role', 'alert')
      input.setAttribute('aria-invalid', 'true')
      input.setAttribute('aria-describedby', id)
      input.after(hint)
    }
  }
}

async function showConflict(message, tariffs) {
  const { spaceId, date, hours } = draft
  const hint = line('Загрузка занятых часов...')
  message.append(hint)
  try {
    const bookings = await api.bookings({ spaceId, date })
    const busy = bookings.map(b => interval(b.startHour, b.hours))
    const start = freeHour(bookings, hours, tariffs)
    const advice = start === null ? 'Выберите другую дату.' : `Свободно: ${interval(start, hours)}.`
    hint.textContent = busy.length ? `Занято: ${busy.join(', ')}. ${advice}` : advice
  } catch {
    hint.textContent = 'Не удалось загрузить занятые часы. Проверьте соединение.'
  }
}

async function confirmBooking(form, message) {
  if (sending) return
  sending = true
  for (const field of form.elements) field.disabled = true
  message.replaceChildren()
  const url = `/booking/${draft.spaceId}/`
  try {
    const request = JSON.stringify(draft)
    const result = await api.createBooking(draft)
    if (request === JSON.stringify(draft)) resetDraft()
    if (form.isConnected) navigate('/confirmation/' + result.id, true)
  } catch (error) {
    if (!form.isConnected) return
    saveDraft()
    if (error.status === 409) {
      navigate(url + 2, true, error)
    } else if (error.status === 422) {
      let step = 2
      if (/помещени/i.test(error.message)) step = 1
      if (/услуг/i.test(error.message)) step = 3
      navigate(url + step, true, error)
    } else {
      const link = line('Мои бронирования', 'a')
      link.href = '/my-bookings'
      link.dataset.route = ''
      message.append('Нет ответа от сервера. Перед повторной отправкой проверьте раздел «', link, '».')
    }
  } finally {
    sending = false
    for (const field of form.elements) field.disabled = false
  }
}

export function showBooking({ id, step }, error, room, data) {
  const { services, tariffs, meta } = data
  const url = `/booking/${id}/`
  const first = firstInvalidStep(draft, room, meta, tariffs)
  if (step > first) return navigate(url + first, true)

  selectRoom(room)
  const form = document.querySelector('#booking-form')
  const message = document.querySelector('#form-error')
  fillStep(form, step, room, data)
  let checked = step === 2 && draft.people > room.capacity

  function update() {
    if (!saveDraft()) message.textContent = 'Черновик доступен только до обновления страницы.'
    showPrice(room, services, tariffs, meta)
    if (checked) showErrors(form, validateStep(step, draft, room, meta, tariffs))
  }

  update()
  if (error) {
    form.querySelector('h2').after(message)
    message.textContent = error.message
    if (error.status === 409) showConflict(message, tariffs)
  }

  form.oninput = event => {
    const input = event.target
    message.replaceChildren()
    if (step === 1) return navigate(`/booking/${input.value}/1`, true)
    if (step === 2) {
      if (input.type === 'date') draft.date = input.value
      else draft[input.name] = input.value === '' ? null : input.valueAsNumber
    }
    if (step === 3) draft.serviceIds = new FormData(form).getAll('serviceIds')
    update()
  }

  document.querySelector('#prev-step').onclick = () => {
    navigate(step === 1 ? '/spaces/' + id : url + (step - 1))
  }
  document.querySelector('#cancel-draft').onclick = () => {
    if (confirm('Удалить черновик бронирования?')) {
      resetDraft()
      navigate('/spaces', true)
    }
  }

  form.onsubmit = event => {
    event.preventDefault()
    const invalid = firstInvalidStep(draft, room, meta, tariffs)
    if (invalid < step) return navigate(url + invalid, true)
    if (step < 4 && invalid === step) {
      checked = true
      update()
      form.querySelector('[aria-invalid]')?.focus()
      return
    }
    if (step < 4) navigate(url + (step + 1))
    else confirmBooking(form, message)
  }
}
