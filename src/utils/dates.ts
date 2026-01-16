const dateFormatter = new Intl.DateTimeFormat(undefined, {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
})

const timeFormatter = new Intl.DateTimeFormat(undefined, {
  hour: 'numeric',
  minute: '2-digit',
})

export const formatDateTime = (iso: string) => {
  const date = new Date(iso)
  return `${dateFormatter.format(date)} at ${timeFormatter.format(date)}`
}

export const formatDateOnly = (iso: string) => {
  const date = new Date(iso)
  return dateFormatter.format(date)
}

export const isOverdue = (iso: string) => new Date(iso).getTime() < Date.now()

export const isFuture = (iso: string) => new Date(iso).getTime() >= Date.now()

export const isToday = (iso: string) => {
  const now = new Date()
  const date = new Date(iso)
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  )
}
