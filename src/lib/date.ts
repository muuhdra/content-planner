import { format, isValid, parseISO } from "date-fns"

export function formatDateForDatabase(date: Date) {
  return format(date, "yyyy-MM-dd")
}

export function parseStoredDate(value: string) {
  const parsed = parseISO(value)
  return isValid(parsed) ? parsed : new Date(value)
}
