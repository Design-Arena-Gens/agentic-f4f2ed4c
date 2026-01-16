import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Task, TaskDraft } from '../types'
import { loadTasks, saveTasks } from '../utils/storage'

const createId = () => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `task-${Math.random().toString(36).slice(2, 10)}`
}

export const useTaskStore = () => {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks())

  useEffect(() => {
    saveTasks(tasks)
  }, [tasks])

  const addTask = useCallback((draft: TaskDraft) => {
    const now = new Date().toISOString()
    setTasks((current) => [
      {
        id: createId(),
        title: draft.title,
        notes: draft.notes,
        dueDate: draft.dueDate,
        done: false,
        priority: draft.priority,
        createdAt: now,
        updatedAt: now,
      },
      ...current,
    ])
  }, [])

  const updateTask = useCallback((id: string, patch: Partial<TaskDraft>) => {
    setTasks((current) =>
      current.map((task) =>
        task.id === id
          ? {
              ...task,
              ...patch,
              updatedAt: new Date().toISOString(),
            }
          : task,
      ),
    )
  }, [])

  const toggleTask = useCallback((id: string) => {
    setTasks((current) =>
      current.map((task) =>
        task.id === id
          ? {
              ...task,
              done: !task.done,
              updatedAt: new Date().toISOString(),
            }
          : task,
      ),
    )
  }, [])

  const removeTask = useCallback((id: string) => {
    setTasks((current) => current.filter((task) => task.id !== id))
  }, [])

  const replaceAll = useCallback((entries: Task[]) => {
    const sanitized = entries.map((entry) => ({
      ...entry,
      id: entry.id ?? createId(),
      title: entry.title ?? '',
      notes: entry.notes ?? '',
      dueDate: entry.dueDate ?? null,
      done: Boolean(entry.done),
      priority: entry.priority ?? 'medium',
      createdAt: entry.createdAt ?? new Date().toISOString(),
      updatedAt: entry.updatedAt ?? new Date().toISOString(),
    }))
    setTasks(sanitized)
  }, [])

  const stats = useMemo(() => {
    const total = tasks.length
    const completed = tasks.filter((task) => task.done).length
    return { total, completed, active: total - completed }
  }, [tasks])

  return {
    tasks,
    stats,
    addTask,
    updateTask,
    toggleTask,
    removeTask,
    replaceAll,
  }
}
