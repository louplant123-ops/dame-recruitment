/** Shared helpers for client portal timesheet APIs. */

function normalizeDateKey(value) {
  if (!value) return null
  if (value instanceof Date) {
    return value.toISOString().split('T')[0]
  }
  return String(value).split('T')[0]
}

function statusRank(status) {
  if (status === 'paid') return 6
  if (status === 'invoiced') return 5
  if (status === 'approved') return 4
  if (status === 'submitted') return 3
  if (status === 'rejected') return 2
  return 1
}

/** Hide consultant drafts; keep the best row per week ending date. */
function pickVisibleTimesheets(rows) {
  const byWeek = new Map()

  for (const row of rows) {
    if (row.status === 'draft') continue
    const weekKey = normalizeDateKey(row.week_ending_date)
    if (!weekKey) continue

    const current = byWeek.get(weekKey)
    if (!current) {
      byWeek.set(weekKey, row)
      continue
    }

    const rowRank = statusRank(row.status)
    const curRank = statusRank(current.status)
    const rowHours = parseFloat(row.total_hours || 0)
    const curHours = parseFloat(current.total_hours || 0)

    if (
      rowRank > curRank
      || (rowRank === curRank && rowHours > curHours)
      || (rowRank === curRank && rowHours === curHours && String(row.id) > String(current.id))
    ) {
      byWeek.set(weekKey, row)
    }
  }

  return Array.from(byWeek.values()).sort((a, b) => {
    const aKey = normalizeDateKey(a.week_ending_date) || ''
    const bKey = normalizeDateKey(b.week_ending_date) || ''
    return bKey.localeCompare(aKey)
  })
}

/** Pending = consultant sent a completed timesheet for client sign-off. */
function isPendingClientApproval(row) {
  return (
    row.status === 'submitted'
    && row.submitted_by === 'consultant'
    && parseFloat(row.total_hours || 0) > 0
  )
}

function serializeTimesheetRow(row) {
  return {
    ...row,
    week_ending_date: normalizeDateKey(row.week_ending_date),
    submitted_at: row.submitted_at ? new Date(row.submitted_at).toISOString() : null,
    approved_at: row.approved_at ? new Date(row.approved_at).toISOString() : null,
  }
}

async function removeDuplicateTimesheetsForWeek(client, clientId, weekEnding, keepTimesheetId) {
  const others = await client.query(
    `SELECT id, status, total_hours, submitted_by
     FROM timesheets
     WHERE client_id = $1
       AND week_ending_date::date = $2::date
       AND id != $3`,
    [clientId, weekEnding, keepTimesheetId]
  )

  for (const row of others.rows) {
    const hours = parseFloat(row.total_hours || 0)
    const shouldRemove =
      row.status === 'draft'
      || hours === 0
      || (row.status === 'submitted' && row.submitted_by !== 'consultant')
      || row.status === 'submitted'

    if (!shouldRemove) continue

    await client.query(`DELETE FROM timesheet_entries WHERE timesheet_id = $1`, [row.id])
    await client.query(`DELETE FROM timesheets WHERE id = $1`, [row.id])
  }
}

module.exports = {
  normalizeDateKey,
  pickVisibleTimesheets,
  isPendingClientApproval,
  serializeTimesheetRow,
  removeDuplicateTimesheetsForWeek,
}
