import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Submit a Timesheet',
  robots: { index: false, follow: false },
}

export default function TimesheetLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
