export const escapeSoql = (value: string) => value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")

export const parseJson = <T>(value: unknown, fallback: T): T => {
  if (!value) return fallback
  if (typeof value !== 'string') return fallback
  try {
    return JSON.parse(value) as T
  } catch {
    return fallback
  }
}

export const serializeJson = (value: unknown): string => {
  try {
    return JSON.stringify(value ?? null)
  } catch {
    return 'null'
  }
}

export const toDate = (value: unknown): Date | null => {
  if (!value) return null
  const date = new Date(value as string)
  return Number.isNaN(date.getTime()) ? null : date
}

export const toDateTime = (value: unknown): Date => {
  const date = new Date(value as string)
  return Number.isNaN(date.getTime()) ? new Date(0) : date
}
