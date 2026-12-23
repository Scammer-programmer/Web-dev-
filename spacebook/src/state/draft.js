export const DRAFT_KEY = 'spacebook:draft:v1'

function emptyDraft() {
  return { spaceId: null, date: '', startHour: 9, hours: 1, people: 1, serviceIds: [] }
}

function loadDraft() {
  try {
    const saved = JSON.parse(localStorage.getItem(DRAFT_KEY))
    if (saved?.version !== 1) return emptyDraft()
    const { spaceId, date, startHour, hours, people, serviceIds } = saved.data
    if (!Number.isInteger(spaceId) || typeof date !== 'string') return emptyDraft()
    if (![startHour, hours, people].every(n => n === null || Number.isFinite(n))) return emptyDraft()
    if (!Array.isArray(serviceIds) || !serviceIds.every(id => typeof id === 'string')) return emptyDraft()
    return { spaceId, date, startHour, hours, people, serviceIds }
  } catch {
    return emptyDraft()
  }
}

export let draft = loadDraft()

export function saveDraft() {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ version: 1, data: draft }))
    return true
  } catch {
    return false
  }
}

export function selectRoom(room) {
  draft.spaceId = room.id
  draft.serviceIds = room.services.filter(id => draft.serviceIds.includes(id))
}

export function resetDraft() {
  draft = emptyDraft()
  try {
    localStorage.removeItem(DRAFT_KEY)
  } catch {
    return false
  }
  return true
}
