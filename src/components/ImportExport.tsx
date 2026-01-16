import { useState } from 'react'
import type { Task } from '../types'

type ImportExportProps = {
  tasks: Task[]
  onImport: (tasks: Task[]) => void
}

export const ImportExport = ({ tasks, onImport }: ImportExportProps) => {
  const [buffer, setBuffer] = useState('')
  const [status, setStatus] = useState('')

  const handleExport = async () => {
    const payload = JSON.stringify(
      tasks.map(({ id, title, notes, dueDate, done, priority, createdAt, updatedAt }) => ({
        id,
        title,
        notes,
        dueDate,
        done,
        priority,
        createdAt,
        updatedAt,
      })),
      null,
      2,
    )
    setBuffer(payload)

    try {
      await navigator.clipboard.writeText(payload)
      setStatus('Copied tasks to clipboard.')
    } catch {
      setStatus('Export ready below. Copy manually if needed.')
    }
  }

  const handleImport = () => {
    try {
      const parsed = JSON.parse(buffer)
      if (!Array.isArray(parsed)) {
        setStatus('Import failed: JSON must be an array.')
        return
      }
      onImport(parsed as Task[])
      setStatus('Imported tasks successfully.')
    } catch (error) {
      console.error(error)
      setStatus('Import failed: invalid JSON.')
    }
  }

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleExport}
          className="rounded-lg bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-100 hover:bg-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500"
        >
          Export tasks
        </button>
        <button
          type="button"
          onClick={handleImport}
          className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-200"
        >
          Import JSON
        </button>
        {status ? <span className="text-sm text-cyan-200">{status}</span> : null}
      </div>
      <label className="block">
        <span className="text-sm font-medium text-slate-200">
          JSON buffer (paste or inspect)
        </span>
        <textarea
          rows={6}
          value={buffer}
          onChange={(event) => setBuffer(event.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
        />
      </label>
    </section>
  )
}
