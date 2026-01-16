export type TaskPriority = 'low' | 'medium' | 'high'

export interface Task {
  id: string
  title: string
  notes: string
  dueDate: string | null
  done: boolean
  priority: TaskPriority
  createdAt: string
  updatedAt: string
}

export interface TaskDraft {
  title: string
  notes: string
  dueDate: string | null
  priority: TaskPriority
}
