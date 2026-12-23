export function line(text, tag = 'p') {
  const element = document.createElement(tag)
  element.textContent = text
  return element
}

export function time(hour) {
  return String(hour).padStart(2, '0') + ':00'
}

export function interval(start, hours) {
  return `${time(start)} – ${time(start + hours)}`
}

export function when(booking) {
  const date = booking.date.split('-').reverse().join('.')
  return `${date}, ${interval(booking.startHour, booking.hours)}`
}

export function serviceNames(ids, services) {
  return services.filter(item => ids.includes(item.id)).map(item => item.name).join(', ') || 'нет'
}
