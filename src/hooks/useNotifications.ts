import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Task } from '../types'

const MAX_TIMEOUT = 2_147_000_000 // ~24 days
const WINDOW_MS = 7 * 24 * 60 * 60 * 1000

export const useNotifications = (tasks: Task[]) => {
  const [permission, setPermission] = useState<NotificationPermission>(
    typeof Notification !== 'undefined' ? Notification.permission : 'default',
  )
  const timers = useRef<number[]>([])

  const upcoming = useMemo(
    () =>
      tasks.filter(
        (task) =>
          !task.done &&
          task.dueDate &&
          new Date(task.dueDate).getTime() > Date.now() &&
          new Date(task.dueDate).getTime() - Date.now() <= WINDOW_MS,
      ),
    [tasks],
  )

  const requestPermission = useCallback(async () => {
    if (typeof Notification === 'undefined') {
      throw new Error('Notifications are not supported in this browser.')
    }
    const next = await Notification.requestPermission()
    setPermission(next)
    return next
  }, [])

  useEffect(() => {
    if (permission !== 'granted' || typeof Notification === 'undefined') {
      return
    }

    timers.current.forEach((id) => window.clearTimeout(id))
    timers.current = []

    for (const task of upcoming) {
      const dueAt = new Date(task.dueDate!).getTime()
      const delay = dueAt - Date.now()
      if (delay <= 0 || delay > MAX_TIMEOUT) {
        continue
      }

      // We rely on the app staying open; if the user closes it the reminder will not fire.
      const timerId = window.setTimeout(() => {
        new Notification('FocusAgent Reminder', {
          body: `${task.title} is due now`,
          tag: task.id,
        })
      }, delay)

      timers.current.push(timerId)
    }

    return () => {
      timers.current.forEach((id) => window.clearTimeout(id))
      timers.current = []
    }
  }, [permission, upcoming])

  return {
    permission,
    requestPermission,
    scheduledCount: upcoming.length,
  }
}
