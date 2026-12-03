import { getStats, getVisibleProjects, state } from './state.js'

const template = document.querySelector('#project-template')
const list = document.querySelector('#projects')
const message = document.querySelector('#message')
const warning = document.querySelector('#warning')
const reset = document.querySelector('#reset')
const retry = document.querySelector('#retry')
const add = document.querySelector('#add')
const query = document.querySelector('#query')
const filter = document.querySelector('#filter')
const theme = document.querySelector('#theme')
export const systemTheme = matchMedia('(prefers-color-scheme: dark)')

export function renderTheme() {
  const dark = (state.theme ?? (systemTheme.matches ? 'dark' : 'light')) === 'dark'
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  theme.setAttribute('aria-pressed', String(dark))
}

function renderCard(project) {
  const card = template.content.firstElementChild.cloneNode(true)
  card.dataset.id = project.id
  card.querySelector('h2').textContent = project.title
  card.querySelector('p').textContent = project.description
  card.querySelector('select').value = project.status
  card.querySelector('progress').value = project.progress
  card.querySelector('.percent').textContent = project.progress + '%'
  return card
}

export function render() {
  const stats = getStats()
  const ready = state.phase === 'success'
  const projects = ready ? getVisibleProjects() : []
  const filtered = state.query.trim() !== '' || state.filter !== 'all'

  for (const id of Object.keys(stats)) {
    document.getElementById(id).textContent = ready ? stats[id] : '…'
  }

  query.value = state.query
  filter.value = state.filter
  add.disabled = !ready
  query.disabled = !ready
  filter.disabled = !ready
  theme.disabled = !ready
  retry.hidden = state.phase !== 'error'
  reset.hidden = !ready || projects.length > 0 || !filtered
  warning.textContent = state.warning

  if (state.phase === 'loading') {
    message.textContent = 'Загружаем проекты…'
  } else if (state.phase === 'error') {
    message.textContent = 'Не удалось загрузить проекты.'
  } else if (projects.length === 0) {
    message.textContent = filtered ? 'По заданным условиям ничего не найдено.' : 'Проектов пока нет.'
  } else {
    message.textContent = ''
  }

  list.replaceChildren(...projects.map(renderCard))
  renderTheme()
}
