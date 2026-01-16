import type { TaskPriority } from '../types'

export type StatusFilter = 'all' | 'active' | 'completed'
export type DueFilter = 'any' | 'today' | 'overdue' | 'upcoming'

type TaskFiltersProps = {
  search: string
  onSearchChange: (value: string) => void
  status: StatusFilter
  onStatusChange: (value: StatusFilter) => void
  priority: TaskPriority | 'all'
  onPriorityChange: (value: TaskPriority | 'all') => void
  due: DueFilter
  onDueChange: (value: DueFilter) => void
}

export const TaskFilters = ({
  search,
  onSearchChange,
  status,
  onStatusChange,
  priority,
  onPriorityChange,
  due,
  onDueChange,
}: TaskFiltersProps) => {
  return (
    <section className="grid gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4 md:grid-cols-5 md:gap-4">
      <label className="md:col-span-2">
        <span className="text-sm font-medium text-slate-200">Search</span>
        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search by title or notes"
          className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-base text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
        />
      </label>

      <label>
        <span className="text-sm font-medium text-slate-200">Status</span>
        <select
          value={status}
          onChange={(event) => onStatusChange(event.target.value as StatusFilter)}
          className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-base text-slate-100 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
        >
          <option value="all">All</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
        </select>
      </label>

      <label>
        <span className="text-sm font-medium text-slate-200">Priority</span>
        <select
          value={priority}
          onChange={(event) =>
            onPriorityChange(event.target.value as TaskPriority | 'all')
          }
          className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-base text-slate-100 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
        >
          <option value="all">All</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </label>

      <label>
        <span className="text-sm font-medium text-slate-200">Due</span>
        <select
          value={due}
          onChange={(event) => onDueChange(event.target.value as DueFilter)}
          className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-base text-slate-100 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
        >
          <option value="any">Any</option>
          <option value="today">Today</option>
          <option value="overdue">Overdue</option>
          <option value="upcoming">Upcoming</option>
        </select>
      </label>
    </section>
  )
}
