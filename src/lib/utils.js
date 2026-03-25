import clsx from 'clsx'

export function cn(...values) {
  return clsx(values)
}

export function createId(prefix) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`
}

export function createPin() {
  return Math.floor(1000 + Math.random() * 9000).toString()
}
