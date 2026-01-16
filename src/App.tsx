import { useMemo, useState } from 'react'
import { QuickAdd } from './components/QuickAdd'
import { TaskForm } from './components/TaskForm'
import { TaskFilters, type DueFilter, type StatusFilter } from './components/TaskFilters'
import { TaskList, type TaskSection } from './components/TaskList'
import { ImportExport } from './components/ImportExport'
import { useTaskStore } from './hooks/useTaskStore'
import { useNotifications } from './hooks/useNotifications'
import type { Task, TaskDraft } from './types'
import { formatDateOnly, isOverdue, isToday, isFuture } from './utils/dates'

const matchesSearch = (task: Task, term: string) => {
  const lower = term.toLowerCase()
  return (
    task.title.toLowerCase().includes(lower) ||
    task.notes.toLowerCase().includes(lower)
  )
}

const matchesStatus = (task: Task, status: StatusFilter) => {
  if (status === 'all') {
    return true
  }
  return status === 'completed' ? task.done : !task.done
}

const matchesPriority = (task: Task, required: Task['priority'] | 'all') => {
  return required === 'all' || task.priority === required
}

const matchesDue = (task: Task, filter: DueFilter) => {
  if (filter === 'any' || !task.dueDate) {
    return filter === 'any'
  }
  if (filter === 'today') {
    return isToday(task.dueDate)
  }
  if (filter === 'overdue') {
    return isOverdue(task.dueDate) && !task.done
  }
  if (filter === 'upcoming') {
    return isFuture(task.dueDate) && !isToday(task.dueDate)
  }
  return true
}

const groupTasks = (tasks: Task[]): TaskSection[] => {
  const overdue: Task[] = []
  const today: Task[] = []
  const upcomingMap = new Map<string, Task[]>()
  const pastMap = new Map<string, Task[]>()
  const undated: Task[] = []

  for (const task of tasks) {
    if (!task.dueDate) {
      undated.push(task)
      continue
    }

    if (isToday(task.dueDate)) {
      today.push(task)
      continue
    }

    if (isOverdue(task.dueDate)) {
      if (!task.done) {
        overdue.push(task)
      } else {
        const label = `Completed · ${formatDateOnly(task.dueDate)}`
        if (!pastMap.has(label)) {
          pastMap.set(label, [])
        }
        pastMap.get(label)!.push(task)
      }
      continue
    }

    const dateLabel = formatDateOnly(task.dueDate)
    if (!upcomingMap.has(dateLabel)) {
      upcomingMap.set(dateLabel, [])
    }
    upcomingMap.get(dateLabel)!.push(task)
  }

  const sections: TaskSection[] = []
  if (overdue.length) {
    sections.push({
      key: 'overdue',
      label: 'Overdue',
      tasks: [...overdue].sort(
        (a, b) => new Date(a.dueDate ?? 0).getTime() - new Date(b.dueDate ?? 0).getTime(),
      ),
    })
  }
  if (today.length) {
    sections.push({
      key: 'today',
      label: "Today's Focus",
      tasks: [...today].sort(
        (a, b) => new Date(a.dueDate ?? 0).getTime() - new Date(b.dueDate ?? 0).getTime(),
      ),
    })
  }
  if (upcomingMap.size) {
    const sortedDates = Array.from(upcomingMap.keys())
    sections.push(
      ...sortedDates.map((label) => ({
        key: `upcoming-${label}`,
        label: `Upcoming · ${label}`,
        tasks: upcomingMap
          .get(label)!
          .slice()
          .sort(
            (a, b) =>
              new Date(a.dueDate ?? 0).getTime() - new Date(b.dueDate ?? 0).getTime(),
          ),
      })),
    )
  }
  if (pastMap.size) {
    const sortedPast = Array.from(pastMap.keys())
    sections.push(
      ...sortedPast.map((label) => ({
        key: `past-${label}`,
        label,
        tasks: pastMap
          .get(label)!
          .slice()
          .sort(
            (a, b) =>
              new Date(b.dueDate ?? 0).getTime() - new Date(a.dueDate ?? 0).getTime(),
          ),
      })),
    )
  }
  if (undated.length) {
    sections.push({
      key: 'undated',
      label: 'No Due Date',
      tasks: undated.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    })
  }
  return sections
}

const App = () => {
  const { tasks, addTask, updateTask, toggleTask, removeTask, replaceAll, stats } =
    useTaskStore()
  const { permission, requestPermission, scheduledCount } = useNotifications(tasks)

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<StatusFilter>('all')
  const [priority, setPriority] = useState<Task['priority'] | 'all'>('all')
  const [due, setDue] = useState<DueFilter>('any')

  const filtered = useMemo(() => {
    return tasks
      .filter((task) => (!search ? true : matchesSearch(task, search)))
      .filter((task) => matchesStatus(task, status))
      .filter((task) => matchesPriority(task, priority))
      .filter((task) => matchesDue(task, due))
      .sort((a, b) => {
        const dateA = a.dueDate ? new Date(a.dueDate).getTime() : Number.POSITIVE_INFINITY
        const dateB = b.dueDate ? new Date(b.dueDate).getTime() : Number.POSITIVE_INFINITY
        if (dateA !== dateB) {
          return dateA - dateB
        }
        return a.title.localeCompare(b.title)
      })
  }, [tasks, search, status, priority, due])

  const sections = useMemo(() => groupTasks(filtered), [filtered])

  const handleCreate = (draft: TaskDraft) => {
    addTask(draft)
  }

  return (
    <div className="mx-auto min-h-screen max-w-5xl space-y-6 px-4 pb-16 pt-10 text-slate-100 sm:px-6 lg:px-8">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-bold tracking-tight text-white">FocusAgent</h1>
          <button
            type="button"
            onClick={async () => {
              try {
                await requestPermission()
              } catch (error) {
                console.warn(error)
              }
            }}
            className="rounded-lg border border-cyan-400 px-4 py-2 text-sm font-semibold text-cyan-200 hover:bg-cyan-500/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
          >
            {permission === 'granted'
              ? `Notifications on (${scheduledCount})`
              : permission === 'denied'
                ? 'Notifications blocked'
                : 'Enable reminders'}
          </button>
        </div>
        <p className="max-w-2xl text-sm text-slate-400">
          Local, single-user task and reminder assistant. Notifications require an active
          tab; the browser must stay open for reminders to fire.
        </p>
        <dl className="flex flex-wrap gap-4 text-xs text-slate-400">
          <div>
            <dt className="font-semibold text-slate-300">Total</dt>
            <dd>{stats.total}</dd>
          </div>
          <div>
            <dt className="font-semibold text-slate-300">Active</dt>
            <dd>{stats.active}</dd>
          </div>
          <div>
            <dt className="font-semibold text-slate-300">Completed</dt>
            <dd>{stats.completed}</dd>
          </div>
        </dl>
      </header>

      <QuickAdd onQuickAdd={handleCreate} />

      <TaskForm onCreate={handleCreate} />

      <TaskFilters
        search={search}
        onSearchChange={setSearch}
        status={status}
        onStatusChange={setStatus}
        priority={priority}
        onPriorityChange={setPriority}
        due={due}
        onDueChange={setDue}
      />

      <TaskList
        sections={sections}
        onToggle={toggleTask}
        onUpdate={updateTask}
        onDelete={removeTask}
      />

      <ImportExport tasks={tasks} onImport={replaceAll} />
    </div>
  )
}

export default App
