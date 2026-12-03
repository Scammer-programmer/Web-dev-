import { addProject, changeStatus, removeProject, state, validProjects } from './state.js'
import { readStorage, writeStorage } from './storage.js'
import { render, renderTheme, systemTheme } from './render.js'

const list = document.querySelector('#projects')
const query = document.querySelector('#query')
const filter = document.querySelector('#filter')
const add = document.querySelector('#add')
const dialog = document.querySelector('#dialog')
const form = document.querySelector('#form')
const formError = document.querySelector('#form-error')
const theme = document.querySelector('#theme')

async function loadProjects() {
  state.phase = 'loading'
  render()

  const saved = readStorage()
  state.theme = saved.theme ?? null
  state.warning = saved.warning ?? ''

  try {
    if (saved.projects) {
      state.projects = saved.projects
    } else {
      const response = await fetch('./data/projects.json')
      if (!response.ok) throw new Error('Ошибка загрузки')
      const projects = await response.json()
      if (!validProjects(projects)) throw new Error('Ошибка в списке проектов')
      state.projects = projects
    }
    state.phase = 'success'
  } catch {
    state.phase = 'error'
  }

  render()
}

function save() {
  state.warning = writeStorage(state.projects, state.theme)
    ? ''
    : 'Не удалось сохранить изменения. Они доступны до перезагрузки.'
}

function resetFilters() {
  state.query = ''
  state.filter = 'all'
}

function showFormError(field, message) {
  formError.textContent = message
  field.setAttribute('aria-invalid', 'true')
  field.focus()
}

function submitProject(event) {
  event.preventDefault()
  const titleField = form.elements.title
  const descriptionField = form.elements.description
  const title = titleField.value.trim()
  const description = descriptionField.value.trim()

  titleField.removeAttribute('aria-invalid')
  descriptionField.removeAttribute('aria-invalid')

  if (title.length < 3 || title.length > 80) {
    showFormError(titleField, 'В названии должно быть от 3 до 80 символов.')
    return
  }

  if (description.length < 5 || description.length > 240) {
    showFormError(descriptionField, 'В описании должно быть от 5 до 240 символов.')
    return
  }

  addProject(title, description)
  resetFilters()
  save()
  render()
  dialog.close()
}

function updateCard(event) {
  const select = event.target.closest('select[data-action="status"]')
  if (!select) return

  const card = select.closest('.project')
  const index = Array.from(list.children).indexOf(card)
  changeStatus(card.dataset.id, select.value)
  save()
  render()

  const updated = Array.from(list.children).find(item => item.dataset.id === card.dataset.id)
  const nextCard = updated ?? list.children[index] ?? list.lastElementChild
  const nextControl = nextCard?.querySelector('select') ?? add
  nextControl.focus()
}

function deleteCard(event) {
  const button = event.target.closest('button[data-action="delete"]')
  if (!button) return

  const card = button.closest('.project')
  if (!window.confirm('Удалить проект «' + card.querySelector('h2').textContent + '»?')) return

  const index = Array.from(list.children).indexOf(card)
  removeProject(card.dataset.id)
  save()
  render()

  const nextCard = list.children[index] ?? list.lastElementChild
  const nextControl = nextCard?.querySelector('button') ?? add
  nextControl.focus()
}

query.addEventListener('input', () => {
  state.query = query.value
  render()
})

filter.addEventListener('change', () => {
  state.filter = filter.value
  render()
})

document.querySelector('#reset').addEventListener('click', () => {
  resetFilters()
  render()
  query.focus()
})

document.querySelector('#retry').addEventListener('click', async () => {
  await loadProjects()
  if (state.phase === 'success') query.focus()
  else document.querySelector('#retry').focus()
})

add.addEventListener('click', () => {
  form.reset()
  formError.textContent = ''
  form.elements.title.removeAttribute('aria-invalid')
  form.elements.description.removeAttribute('aria-invalid')
  dialog.showModal()
})

document.querySelector('#cancel').addEventListener('click', () => dialog.close())
dialog.addEventListener('close', () => add.focus())

dialog.addEventListener('keydown', event => {
  if (event.key !== 'Tab') return

  const first = form.elements.title
  const last = document.querySelector('#cancel')

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
})

form.addEventListener('submit', submitProject)
list.addEventListener('change', updateCard)
list.addEventListener('click', deleteCard)

theme.addEventListener('click', () => {
  state.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
  save()
  render()
})

systemTheme.addEventListener('change', renderTheme)
loadProjects()
