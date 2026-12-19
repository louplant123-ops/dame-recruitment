import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Complete Your Registration',
  robots: { index: false, follow: false },
}

export default function Part2RegistrationLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
