import type { Metadata, Viewport } from 'next'

export const metadata: Metadata = {
  title: 'Client Portal — Dame Recruitment',
  description: 'Manage your workforce, timesheets, and invoices with Dame Recruitment.',
  manifest: '/client-manifest.json',
  icons: {
    icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
    apple: [{ url: '/dame-mark.svg', type: 'image/svg+xml' }],
  },
}

export const viewport: Viewport = {
  themeColor: '#14181d',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

export default function ClientPortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#F0F2F5]">
      {children}
    </div>
  )
}
