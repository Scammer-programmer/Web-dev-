function validDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false
  const day = new Date(date + 'T12:00:00Z')
  return !Number.isNaN(day.getTime()) && day.toISOString().slice(0, 10) === date
}

function inRange(value, min, max) {
  return Number.isInteger(value) && value >= min && value <= max
}

export function validateStep(step, draft, room, meta, tariffs) {
  const errors = {}
  if (step === 1 && (!room || room.id !== draft.spaceId)) {
    errors.spaceId = 'Выберите помещение'
  }

  if (step === 2) {
    const { date, startHour, hours, people } = draft
    const { openHour, closeHour, minHours, maxHours } = tariffs
    if (!validDate(date) || date < meta.today) {
      errors.date = 'Выберите сегодня или более позднюю дату'
    }
    if (!inRange(startHour, openHour, closeHour - 1)) {
      errors.startHour = `Укажите целый час от ${openHour} до ${closeHour - 1}`
    }
    if (!inRange(hours, minHours, maxHours)) {
      errors.hours = `Введите целое число от ${minHours} до ${maxHours}`
    } else if (!errors.startHour && startHour + hours > closeHour) {
      errors.hours = `Бронь должна закончиться до ${closeHour}:00 включительно`
    }
    if (!inRange(people, 1, room.capacity)) {
      errors.people = `Укажите от 1 до ${room.capacity} чел.`
    }
  }

  if (step === 3) {
    const ids = draft.serviceIds
    if (!Array.isArray(ids) || new Set(ids).size !== ids.length || ids.some(id => !room.services.includes(id))) {
      errors.serviceIds = 'Проверьте выбранные услуги'
    }
  }
  return errors
}

export function firstInvalidStep(draft, room, meta, tariffs) {
  for (const step of [1, 2, 3]) {
    const errors = validateStep(step, draft, room, meta, tariffs)
    if (Object.keys(errors).length) return step
  }
  return 4
}

export function freeHour(bookings, hours, tariffs) {
  for (let start = tariffs.openHour; start + hours <= tariffs.closeHour; start++) {
    const busy = bookings.some(b => start < b.startHour + b.hours && b.startHour < start + hours)
    if (!busy) return start
  }
  return null
}
