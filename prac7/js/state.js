const statuses = ['new', 'in_progress', 'done']

export const state = {
  projects: [],
  query: '',
  filter: 'all',
  theme: null,
  phase: 'loading',
  warning: ''
}

function validProject(project) {
  if (!project || typeof project.id !== 'string' || !project.id.trim()) return false
  if (typeof project.title !== 'string' || typeof project.description !== 'string') return false
  if (!statuses.includes(project.status) || !Number.isInteger(project.progress)) return false

  if (project.status === 'new') return project.progress === 0
  if (project.status === 'done') return project.progress === 100
  return project.progress > 0 && project.progress < 100
}

export function validProjects(projects) {
  if (!Array.isArray(projects) || !projects.every(validProject)) return false
  return new Set(projects.map(project => project.id)).size === projects.length
}

export function getVisibleProjects() {
  const query = state.query.trim().toLowerCase()

  return state.projects.filter(project => {
    const matchesStatus = state.filter === 'all' || state.filter === project.status
    const matchesQuery = project.title.toLowerCase().includes(query) ||
      project.description.toLowerCase().includes(query)

    return matchesStatus && matchesQuery
  })
}

export function getStats() {
  return {
    total: state.projects.length,
    working: state.projects.filter(project => project.status === 'in_progress').length,
    done: state.projects.filter(project => project.status === 'done').length
  }
}

export function addProject(title, description) {
  state.projects.push({
    id: crypto.randomUUID(),
    title,
    description,
    status: 'new',
    progress: 0
  })
}

export function changeStatus(id, status) {
  const project = state.projects.find(item => item.id === id)
  if (!project || !statuses.includes(status)) return

  project.status = status
  if (status === 'new') project.progress = 0
  if (status === 'done') project.progress = 100
  if (status === 'in_progress' && (project.progress <= 0 || project.progress >= 100)) {
    project.progress = 50
  }
}

export function removeProject(id) {
  state.projects = state.projects.filter(project => project.id !== id)
}
