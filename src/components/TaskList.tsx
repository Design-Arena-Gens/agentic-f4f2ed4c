import { useState } from 'react'
import type { Task, TaskDraft } from '../types'
import { formatDateTime, formatDateOnly, isOverdue, isToday } from '../utils/dates'

export type TaskSection = {
  key: string
  label: string
  tasks: Task[]
}

type TaskListProps = {
  sections: TaskSection[]
  onToggle: (id: string) => void
  onUpdate: (id: string, patch: Partial<TaskDraft>) => void
  onDelete: (id: string) => void
}

const PriorityBadge = ({ priority }: { priority: Task['priority'] }) => {
  const tone =
    priority === 'high'
      ? 'bg-rose-500 text-rose-950'
      : priority === 'medium'
        ? 'bg-amber-400 text-amber-950'
        : 'bg-emerald-400 text-emerald-950'
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${tone}`}>
      {priority.toUpperCase()}
    </span>
  )
}

type TaskEditorProps = {
  task: Task
  onSave: (patch: Partial<TaskDraft>) => void
  onCancel: () => void
  onDelete: () => void
}

const TaskEditor = ({ task, onSave, onCancel, onDelete }: TaskEditorProps) => {
  const [title, setTitle] = useState(task.title)
  const [notes, setNotes] = useState(task.notes)
  const [date, setDate] = useState(task.dueDate ? task.dueDate.slice(0, 10) : '')
  const [time, setTime] = useState(() => {
    if (!task.dueDate) {
      return ''
    }
    const dateObj = new Date(task.dueDate)
    return dateObj.toISOString().slice(11, 16)
  })
  const [priority, setPriority] = useState(task.priority)

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const patch: Partial<TaskDraft> = {
      title,
      notes,
      priority,
      dueDate: null,
    }

    if (date) {
      const base = new Date(date)
      if (time) {
        const [hour, minute] = time.split(':').map(Number)
        base.setHours(hour, minute, 0, 0)
      }
      patch.dueDate = base.toISOString()
    }

    onSave(patch)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-lg bg-slate-900/80 p-3">
      <div>
        <label className="text-xs font-semibold text-slate-300" htmlFor={`${task.id}-title`}>
          Title
        </label>
        <input
          id={`${task.id}-title`}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
        />
      </div>
      <div>
        <label className="text-xs font-semibold text-slate-300" htmlFor={`${task.id}-notes`}>
          Notes
        </label>
        <textarea
          id={`${task.id}-notes`}
          rows={3}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
        />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <label className="text-xs font-semibold text-slate-300">
          Date
          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
          />
        </label>
        <label className="text-xs font-semibold text-slate-300">
          Time
          <input
            type="time"
            value={time}
            onChange={(event) => setTime(event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
          />
        </label>
      </div>
      <label className="text-xs font-semibold text-slate-300">
        Priority
        <select
          value={priority}
          onChange={(event) => setPriority(event.target.value as Task['priority'])}
          className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
        >
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </label>
      <div className="flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={onDelete}
          className="rounded-lg bg-rose-500 px-3 py-1.5 text-xs font-semibold text-rose-950 hover:bg-rose-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-300"
        >
          Delete
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg bg-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-100 hover:bg-slate-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-emerald-950 hover:bg-emerald-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
        >
          Save
        </button>
      </div>
    </form>
  )
}

const TaskRow = ({
  task,
  onToggle,
  onUpdate,
  onDelete,
}: {
  task: Task
  onToggle: () => void
  onUpdate: (patch: Partial<TaskDraft>) => void
  onDelete: () => void
}) => {
  const [editing, setEditing] = useState(false)

  const dueText =
    task.dueDate && task.dueDate.includes('T')
      ? formatDateTime(task.dueDate)
      : task.dueDate
        ? formatDateOnly(task.dueDate)
        : null

  return (
    <li className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
      <div className="flex items-start gap-3">
        <input
          id={`${task.id}-toggle`}
          type="checkbox"
          checked={task.done}
          onChange={onToggle}
          className="mt-1 h-5 w-5 rounded border-slate-600 bg-slate-800 text-cyan-400 focus:ring-cyan-400"
        />
        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor={`${task.id}-toggle`} className="text-lg font-semibold text-slate-100">
              {task.title}
            </label>
            <div className="flex items-center gap-2">
              <PriorityBadge priority={task.priority} />
              {task.dueDate ? (
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    isOverdue(task.dueDate) && !task.done
                      ? 'bg-rose-500 text-rose-950'
                      : isToday(task.dueDate)
                        ? 'bg-cyan-400 text-cyan-950'
                        : 'bg-slate-700 text-slate-100'
                  }`}
                >
                  {dueText}
                </span>
              ) : null}
            </div>
          </div>
          {task.notes ? (
            <p className="text-sm text-slate-300 whitespace-pre-wrap">{task.notes}</p>
          ) : null}
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>
              Created {formatDateTime(task.createdAt)}
            </span>
            <span>Updated {formatDateTime(task.updatedAt)}</span>
            <button
              type="button"
              onClick={() => setEditing((value) => !value)}
              className="ml-auto rounded-full border border-slate-700 px-3 py-1 font-semibold text-slate-200 hover:border-cyan-400 hover:text-cyan-200"
            >
              {editing ? 'Close' : 'Edit'}
            </button>
          </div>
          {editing ? (
            <TaskEditor
              task={task}
              onSave={(patch) => {
                onUpdate(patch)
                setEditing(false)
              }}
              onCancel={() => setEditing(false)}
              onDelete={() => {
                onDelete()
              }}
            />
          ) : null}
        </div>
      </div>
    </li>
  )
}

export const TaskList = ({ sections, onToggle, onUpdate, onDelete }: TaskListProps) => {
  if (!sections.some((section) => section.tasks.length > 0)) {
    return (
      <p className="rounded-xl border border-dashed border-slate-800 bg-slate-900/30 p-8 text-center text-sm text-slate-400">
        No tasks yet. Add one manually or with the quick-add prompt above.
      </p>
    )
  }

  return (
    <div className="space-y-6">
      {sections.map((section) =>
        section.tasks.length ? (
          <section key={section.key} aria-label={section.label} className="space-y-3">
            <header className="flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
                {section.label}
              </h2>
              <span className="text-xs text-slate-500">{section.tasks.length} tasks</span>
            </header>
            <ul className="space-y-3">
              {section.tasks.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  onToggle={() => onToggle(task.id)}
                  onUpdate={(patch) => onUpdate(task.id, patch)}
                  onDelete={() => onDelete(task.id)}
                />
              ))}
            </ul>
          </section>
        ) : null,
      )}
    </div>
  )
}
