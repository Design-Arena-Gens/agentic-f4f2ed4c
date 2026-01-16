import { useState } from 'react'
import type { TaskDraft } from '../types'

type TaskFormProps = {
  onCreate: (draft: TaskDraft) => void
}

const initialState: TaskDraft = {
  title: '',
  notes: '',
  dueDate: null,
  priority: 'medium',
}

export const TaskForm = ({ onCreate }: TaskFormProps) => {
  const [state, setState] = useState<TaskDraft>(initialState)
  const [time, setTime] = useState('')
  const [feedback, setFeedback] = useState('')

  const reset = () => {
    setState(initialState)
    setTime('')
    setFeedback('')
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!state.title.trim()) {
      setFeedback('Please provide a task title.')
      return
    }

    let dueDate = state.dueDate
    if (dueDate && time) {
      const [hour, minute] = time.split(':').map(Number)
      const final = new Date(dueDate)
      final.setHours(hour, minute, 0, 0)
      dueDate = final.toISOString()
    } else if (dueDate) {
      const final = new Date(dueDate)
      dueDate = final.toISOString()
    }

    onCreate({
      ...state,
      dueDate,
    })
    reset()
  }

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 shadow-inner">
      <form onSubmit={handleSubmit} className="grid gap-3 md:grid-cols-2 md:gap-4">
        <div className="md:col-span-2">
          <label htmlFor="title" className="text-sm font-medium text-slate-200">
            Title
          </label>
          <input
            id="title"
            name="title"
            value={state.title}
            onChange={(event) =>
              setState((prev) => ({ ...prev, title: event.target.value }))
            }
            placeholder="Task title"
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-base text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
          />
        </div>

        <div className="md:col-span-2">
          <label htmlFor="notes" className="text-sm font-medium text-slate-200">
            Notes
          </label>
          <textarea
            id="notes"
            name="notes"
            value={state.notes}
            onChange={(event) =>
              setState((prev) => ({ ...prev, notes: event.target.value }))
            }
            rows={3}
            placeholder="Optional context or checklist"
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-base text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
          />
        </div>

        <div>
          <label htmlFor="due-date" className="text-sm font-medium text-slate-200">
            Due date
          </label>
          <input
            id="due-date"
            type="date"
            value={state.dueDate ? state.dueDate.slice(0, 10) : ''}
            onChange={(event) =>
              setState((prev) => ({ ...prev, dueDate: event.target.value || null }))
            }
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-base text-slate-100 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
          />
        </div>

        <div>
          <label htmlFor="due-time" className="text-sm font-medium text-slate-200">
            Due time
          </label>
          <input
            id="due-time"
            type="time"
            value={time}
            onChange={(event) => setTime(event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-base text-slate-100 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
          />
        </div>

        <div>
          <label htmlFor="priority" className="text-sm font-medium text-slate-200">
            Priority
          </label>
          <select
            id="priority"
            value={state.priority}
            onChange={(event) =>
              setState((prev) => ({
                ...prev,
                priority: event.target.value as TaskDraft['priority'],
              }))
            }
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-base text-slate-100 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
          >
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        <div className="md:col-span-2 flex items-center justify-end gap-2">
          {feedback ? <p className="text-sm text-amber-300">{feedback}</p> : null}
          <button
            type="submit"
            className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-emerald-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
          >
            Add task
          </button>
        </div>
      </form>
    </section>
  )
}
