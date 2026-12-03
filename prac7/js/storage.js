import { validProjects } from './state.js'

const key = 'project-hub:v1'

export function readStorage() {
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return {}

    const data = JSON.parse(raw)
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return { warning: 'Сохранённые данные повреждены.' }
    }

    const theme = ['light', 'dark'].includes(data.theme) ? data.theme : null
    if (!validProjects(data.projects)) {
      return { theme, warning: 'Сохранённые проекты повреждены.' }
    }

    return { projects: data.projects, theme }
  } catch (error) {
    if (error instanceof SyntaxError) return { warning: 'Сохранённые данные повреждены.' }
    return { warning: 'Не удалось прочитать сохранённые данные.' }
  }
}

export function writeStorage(projects, theme) {
  try {
    localStorage.setItem(key, JSON.stringify({ projects, theme }))
    return true
  } catch {
    return false
  }
}
