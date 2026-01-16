import type { TaskDraft, TaskPriority } from '../types'

/**
 * Heuristic quick-add parser: splits priority, resolves relative/explicit dates,
 * and attaches an optional time fragment. It favours readable patterns to stay
 * lightweight and browser-friendly, gracefully falling back to raw text.
 */

const WEEKDAYS = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
] as const

const PRIORITY_KEYWORDS: Record<string, TaskPriority> = {
  high: 'high',
  urgent: 'high',
  medium: 'medium',
  normal: 'medium',
  low: 'low',
  chill: 'low',
}

const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

const sanitize = (text: string) => text.replace(/\s+/g, ' ').trim()
const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const clampFuture = (due: Date, now: Date) => {
  if (due.getTime() < now.getTime()) {
    return now
  }
  return due
}

const parseTimeFragment = (fragment: string) => {
  const timeMatch = fragment.match(
    /\b(?:at|@)?\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/,
  )
  if (!timeMatch) {
    return null
  }

  let hours = Number.parseInt(timeMatch[1] ?? '0', 10)
  const minutes = Number.parseInt(timeMatch[2] ?? '0', 10)
  const meridiem = timeMatch[3]?.toLowerCase()

  if (meridiem === 'am') {
    hours = hours % 12
  } else if (meridiem === 'pm') {
    hours = hours % 12 + 12
  }

  return { hours, minutes, matched: timeMatch[0] }
}

const parseExplicitDate = (fragment: string, now: Date) => {
  const isoMatch = fragment.match(/\b(\d{4})-(\d{2})-(\d{2})\b/)
  if (isoMatch) {
    const [year, month, day] = isoMatch.slice(1).map(Number)
    return {
      date: new Date(year, month - 1, day),
      matched: isoMatch[0],
    }
  }

  const shortMatch = fragment.match(/\b(\d{1,2})[/-](\d{1,2})\b/)
  if (shortMatch) {
    const month = Number(shortMatch[1])
    const day = Number(shortMatch[2])
    const date = new Date(now.getFullYear(), month - 1, day)
    if (date.getTime() < now.getTime()) {
      date.setFullYear(now.getFullYear() + 1)
    }
    return { date, matched: shortMatch[0] }
  }

  return null
}

const parseRelative = (fragment: string, now: Date) => {
  const relMatch = fragment.match(
    /\bin\s+(\d+)\s*(minutes?|mins?|hours?|hrs?|days?|weeks?)\b/,
  )
  if (!relMatch) {
    return null
  }

  const amount = Number.parseInt(relMatch[1], 10)
  const unit = relMatch[2].toLowerCase()

  const offset =
    unit.startsWith('min') || unit.startsWith('minute')
      ? amount * MINUTE
      : unit.startsWith('hour') || unit.startsWith('hr')
        ? amount * HOUR
        : unit.startsWith('week')
          ? amount * 7 * DAY
          : amount * DAY

  const date = new Date(now.getTime() + offset)
  return { date, matched: relMatch[0] }
}

const parseKeywordDate = (fragment: string, now: Date) => {
  if (fragment.includes('today')) {
    return { date: new Date(now), matched: 'today' }
  }

  if (fragment.includes('tomorrow')) {
    return { date: new Date(now.getTime() + DAY), matched: 'tomorrow' }
  }

  if (fragment.includes('tonight')) {
    const tonight = new Date(now)
    tonight.setHours(21, 0, 0, 0)
    if (tonight < now) {
      tonight.setDate(tonight.getDate() + 1)
    }
    return { date: tonight, matched: 'tonight' }
  }

  const nextMatch = fragment.match(/\bnext\s+(sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/)
  if (nextMatch) {
    const weekday = nextMatch[1]
    const targetIndex = WEEKDAYS.indexOf(weekday as (typeof WEEKDAYS)[number])
    const currentIndex = now.getDay()
    let delta = (targetIndex - currentIndex + 7) % 7
    if (delta === 0) {
      delta = 7
    }
    const date = new Date(now.getTime() + delta * DAY)
    return { date, matched: nextMatch[0] }
  }

  for (const day of WEEKDAYS) {
    if (fragment.includes(day)) {
      const targetIndex = WEEKDAYS.indexOf(day)
      const currentIndex = now.getDay()
      let delta = (targetIndex - currentIndex + 7) % 7
      if (delta === 0) {
        delta = 7
      }
      const date = new Date(now.getTime() + delta * DAY)
      return { date, matched: day }
    }
  }

  return null
}

const extractPriority = (input: string): { priority: TaskPriority; text: string } => {
  let chosen: TaskPriority = 'medium'
  let updated = input

  for (const [keyword, priority] of Object.entries(PRIORITY_KEYWORDS)) {
    const regex = new RegExp(
      `\\b(?:priority\\s*[:=]?\\s*)?${keyword}\\b|\\b${keyword}\\s+priority\\b|!${keyword}\\b`,
      'i',
    )
    if (regex.test(updated)) {
      chosen = priority
      updated = updated.replace(regex, ' ')
      break
    }
  }

  return { priority: chosen, text: updated }
}

export interface QuickAddResult extends TaskDraft {
  info: string[]
  rawText: string
  parsed: boolean
}

export const parseQuickAdd = (input: string, now = new Date()): QuickAddResult => {
  const trimmed = input.trim()
  if (!trimmed) {
    return {
      rawText: input,
      title: '',
      notes: '',
      dueDate: null,
      priority: 'medium',
      info: [],
      parsed: false,
    }
  }

  // Strip the priority first so the date parsing does not misinterpret words like "urgent".
  const { priority, text } = extractPriority(trimmed)

  let working = text
  let workingLower = working.toLowerCase()
  const info: string[] = []
  let dueDate: Date | null = null

  const relative = parseRelative(workingLower, now)
  if (relative) {
    dueDate = relative.date
    info.push(`Scheduled in ${relative.matched}`)
    working = working.replace(new RegExp(escapeRegex(relative.matched), 'i'), ' ')
    workingLower = working.toLowerCase()
  }

  if (!dueDate) {
    const explicit = parseExplicitDate(workingLower, now)
    if (explicit) {
      dueDate = explicit.date
      info.push(`Date ${explicit.matched}`)
      working = working.replace(new RegExp(escapeRegex(explicit.matched), 'i'), ' ')
      workingLower = working.toLowerCase()
    }
  }

  if (!dueDate) {
    const keywordDate = parseKeywordDate(workingLower, now)
    if (keywordDate) {
      dueDate = keywordDate.date
      info.push(`Date ${keywordDate.matched}`)
      working = working.replace(new RegExp(escapeRegex(keywordDate.matched), 'i'), ' ')
      workingLower = working.toLowerCase()
    }
  }

  const time = parseTimeFragment(workingLower)
  if (time) {
    if (!dueDate) {
      dueDate = new Date(now)
      info.push('Defaulted date to today')
    }
    dueDate.setHours(time.hours, time.minutes, 0, 0)
    info.push(`Time ${time.matched.trim()}`)
    working = working.replace(new RegExp(escapeRegex(time.matched), 'i'), ' ')
    workingLower = working.toLowerCase()
  }

  if (dueDate) {
    dueDate = clampFuture(dueDate, now)
  }

  const title = sanitize(working.length ? working : trimmed)

  return {
    rawText: input,
    title,
    notes: '',
    dueDate: dueDate ? dueDate.toISOString() : null,
    priority,
    info,
    parsed: info.length > 0 || priority !== 'medium',
  }
}
