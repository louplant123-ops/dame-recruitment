import type { Metadata } from 'next'
import JobsClient from './JobsClient'
import { OG_IMAGES } from '@/lib/seo'

export const metadata: Metadata = {
  title: 'Current Vacancies',
  description: 'Browse permanent job vacancies across the East Midlands. Manufacturing, engineering and production roles with career pathways and honest job descriptions.',
  keywords: ['jobs', 'vacancies', 'East Midlands', 'permanent jobs', 'warehouse jobs', 'manufacturing jobs', 'engineering jobs', 'production jobs', 'career opportunities', 'Leicester', 'Nottingham', 'Derby', 'Coventry'],
  openGraph: {
    title: 'Current Vacancies | Dame Recruitment',
    description: 'Browse live permanent vacancies across the East Midlands. Honest job descriptions, and roles that lead somewhere.',
    url: 'https://damerecruitment.co.uk/jobs',
    siteName: 'Dame Recruitment',
    images: OG_IMAGES,
  },
  alternates: {
    canonical: '/jobs',
  },
}

export default function JobsPage() {
  return <JobsClient />
}
