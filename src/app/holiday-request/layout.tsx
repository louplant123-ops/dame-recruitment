import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Holiday Request',
  robots: { index: false, follow: false },
}

export default function HolidayRequestLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
