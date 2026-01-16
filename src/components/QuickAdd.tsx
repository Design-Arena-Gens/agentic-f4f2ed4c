import { useState } from 'react'
import { parseQuickAdd } from '../utils/nlp'
import { formatDateTime, formatDateOnly } from '../utils/dates'
import type { TaskDraft } from '../types'

type QuickAddProps = {
  onQuickAdd: (draft: TaskDraft) => void
}

const linesFromDraft = (draft: TaskDraft) => {
  const summary = [`Task: ${draft.title || '(empty)'}`, `Priority: ${draft.priority}`]
  if (draft.dueDate) {
    const dateText = draft.dueDate.includes('T')
      ? formatDateTime(draft.dueDate)
      : formatDateOnly(draft.dueDate)
    summary.splice(1, 0, `Due: ${dateText}`)
  } else {
    summary.splice(1, 0, 'Due: not set')
  }
  return summary
}

export const QuickAdd = ({ onQuickAdd }: QuickAddProps) => {
  const [input, setInput] = useState('')
  const [feedback, setFeedback] = useState<string[]>([])

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const result = parseQuickAdd(input)

    if (!result.title) {
      setFeedback([
        'Need a task description.',
        'Example: "tomorrow 9am submit report high priority".',
      ])
      return
    }

    const draft: TaskDraft = {
      title: result.title,
      notes: result.notes,
      dueDate: result.dueDate,
      priority: result.priority,
    }

    onQuickAdd(draft)
    setFeedback([
      ...linesFromDraft(draft),
      ...(result.info.length ? result.info.map((line) => `Parsed: ${line}`) : []),
    ])
    setInput('')
  }

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 shadow-sm">
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="flex flex-col gap-2 md:flex-row md:items-center">
          <label htmlFor="quick-add" className="sr-only">
            Quick add task
          </label>
          <input
            id="quick-add"
            name="quick-add"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder='Try: "remind me tomorrow at 9am buy milk high priority"'
            className="flex-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-base text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
            autoComplete="off"
          />
          <button
            type="submit"
            className="rounded-lg bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-cyan-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
          >
            Quick add
          </button>
        </div>
      </form>
      {feedback.length > 0 ? (
        <ul className="mt-3 space-y-1 text-sm text-cyan-200">
          {feedback.slice(0, 6).map((line, index) => (
            <li key={index} className="leading-tight">
              {line}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}
