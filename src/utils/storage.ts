import type { Task } from '../types'

const STORAGE_KEY = 'focusagent.tasks.v1'

export const loadTasks = (): Task[] => {
  if (typeof window === 'undefined') {
    return []
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return []
    }

    const parsed = JSON.parse(raw) as Task[]
    return Array.isArray(parsed) ? parsed : []
  } catch (error) {
    console.error('Failed to load tasks from storage', error)
    return []
  }
}

export const saveTasks = (tasks: Task[]): void => {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  } catch (error) {
    console.error('Failed to persist tasks', error)
  }
}
