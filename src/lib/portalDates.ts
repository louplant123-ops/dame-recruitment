/** Normalise Postgres / ISO date values for UK portal display. */
export function parsePortalDate(value: string | Date | null | undefined): Date | null {
  if (value == null || value === '') return null
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value
  }
  const raw = String(value).trim()
  if (!raw) return null
  const dateKey = raw.split('T')[0]
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return null
  const [y, m, d] = dateKey.split('-').map(Number)
  const parsed = new Date(y, m - 1, d)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

export function formatPortalDate(
  value: string | Date | null | undefined,
  options: Intl.DateTimeFormatOptions
): string {
  const parsed = parsePortalDate(value)
  if (!parsed) return 'Date unknown'
  return parsed.toLocaleDateString('en-GB', options)
}
