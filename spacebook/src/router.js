let render

function match(path) {
  if (path === '/') return { page: 'home' }
  if (path === '/spaces') return { page: 'catalog' }
  if (path === '/my-bookings') return { page: 'history' }
  if (path === '/analytics') return { page: 'analytics' } //Добавлен роутер

  const detail = path.match(/^\/spaces\/(\d+)$/)
  if (detail) return { page: 'detail', id: Number(detail[1]) }

  const booking = path.match(/^\/booking\/(\d+)\/([1-4])$/)
  if (booking) return { page: 'booking', id: Number(booking[1]), step: Number(booking[2]) } 

  const result = path.match(/^\/confirmation\/(\d+)$/)
  if (result) return { page: 'confirmation', id: Number(result[1]) }

  return { page: 'notFound' }
}

export function navigate(url, replace = false, error = null) {
  if (replace) history.replaceState(null, '', url)
  else history.pushState(null, '', url)
  render(match(location.pathname), error)
}

export function startRouter(showPage) {
  render = showPage
  const openPage = () => render(match(location.pathname))
  window.addEventListener('popstate', openPage)
  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-route]')
    if (!link || link.origin !== location.origin || link.target || link.hasAttribute('download')) return
    if (event.defaultPrevented || event.button !== 0) return
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return

    event.preventDefault()
    navigate(link.href)
  })
  openPage()
}
