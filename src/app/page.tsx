import type { Metadata } from 'next'
import Link from 'next/link'
import LazySection from '@/components/LazySection'

export const metadata: Metadata = {
  title: 'East Midlands Recruitment Specialists | Dame Recruitment',
  description: 'Permanent recruitment for manufacturing, engineering & production across the East Midlands. Fast shortlists, honest job descriptions, placements that last — Leicester, Nottingham, Derby.',
  keywords: ['recruitment', 'East Midlands', 'permanent jobs', 'manufacturing jobs', 'engineering jobs', 'production jobs', 'Leicester', 'Nottingham', 'Derby', 'permanent recruitment', 'career opportunities'],
  openGraph: {
    title: 'Dame Recruitment - Staff that show up. Results that count.',
    description: 'East Midlands permanent recruitment specialists delivering hires who stay.',
    url: 'https://damerecruitment.co.uk',
    siteName: 'Dame Recruitment',
    type: 'website',
    locale: 'en_GB',
  },
  alternates: {
    canonical: '/',
    languages: {
      'en-US': 'https://damerecruitment.com/',
      'en-GB': 'https://damerecruitment.co.uk/',
      'x-default': 'https://damerecruitment.com/',
    },
  },
}

export default function HomePage() {
  return (
    <div className="relative">
      {/* Hero Section */}
      <section className="relative bg-gradient-hero overflow-hidden min-h-[520px] lg:min-h-[70vh] flex items-center">
        
        <div className="relative max-w-container mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 w-full">
          <div className="text-center">
            {/* Main Headline */}
            <h1 className="text-h1 lg:text-h1-lg font-heading font-bold text-white mb-6">
              Recruitment made simple.
            </h1>
            
            {/* Sub-headline */}
            <p className="text-body-lg font-body mb-16 max-w-prose mx-auto" style={{ color: '#E8E8E8' }}>
              Permanent hires for manufacturing &amp; engineering — the right people, first time.
            </p>
            
            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-20">
              <Link
                href="/jobs/"
                className="bg-gradient-red text-white px-8 py-4 rounded-lg font-body font-semibold text-lg btn-lift hover:opacity-90 transition-opacity focus:outline-none focus:ring-2 focus:ring-primary-red focus:ring-offset-2 focus:ring-offset-charcoal"
                aria-label="Browse available jobs"
              >
                Browse Jobs
              </Link>
              <Link
                href="/employers"
                className="bg-white border-2 border-white text-charcoal px-8 py-4 rounded-lg font-body font-semibold text-lg btn-lift hover:bg-primary-red hover:text-white hover:border-primary-red transition-all focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-charcoal"
                aria-label="Learn about hiring with Dame Recruitment"
              >
                Hire with Dame
              </Link>
            </div>
            
            {/* Credibility Row */}
            <div className="inline-block bg-white/10 backdrop-blur-sm rounded-xl px-6 py-4 border border-white/20">
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8 text-white font-body text-body">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-accent-yellow rounded-full animate-pulse-subtle"></div>
                  <span>Local East Midlands specialists</span>
                </div>
                <div className="hidden sm:block w-px h-4 bg-white/20"></div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-accent-blue rounded-full animate-pulse-subtle" style={{ animationDelay: '1s' }}></div>
                  <span>90-day placement guarantee</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Wave Divider */}
      <div className="wave-divider bg-gradient-hero">
        <svg viewBox="0 0 1440 60" preserveAspectRatio="none">
          <path fill="#f4f1ea" d="M0,0 C240,60 480,60 720,30 C960,0 1200,0 1440,30 L1440,60 L0,60 Z"></path>
        </svg>
      </div>

      {/* Value Props Section */}
      <LazySection>
        <section className="py-20 bg-neutral-light">
            <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
              {/* Section Intro */}
              <div className="text-center mb-16">
                <p className="text-body-lg font-body text-charcoal/70 max-w-prose mx-auto">
                  Whether you&apos;re hiring or looking for work, we deliver what matters most: reliability, speed, and results.
                </p>
              </div>
              
              <div className="grid md:grid-cols-2 gap-12 lg:gap-16">
                
                {/* Employers Column */}
                <div>
                  <h2 className="text-h2 font-heading font-bold text-charcoal mb-8">
                    For Employers
                  </h2>
                  <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 bg-accent-teal rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <div className="w-3 h-3 bg-white rounded-full"></div>
                  </div>
                  <div>
                    <h3 className="text-h3 font-heading font-semibold text-charcoal mb-2">Fast, qualified shortlists</h3>
                    <p className="text-body font-body text-charcoal/70">We move quickly to find the right candidates — so you spend less time waiting and more time interviewing.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 bg-accent-yellow rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <div className="w-3 h-3 bg-white rounded-full"></div>
                  </div>
                  <div>
                    <h3 className="text-h3 font-heading font-semibold text-charcoal mb-2">Vetted, not just sent</h3>
                    <p className="text-body font-body text-charcoal/70">Every candidate is interviewed and reference-checked before they reach your shortlist — so interviews don&apos;t waste your time.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 bg-accent-blue rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <div className="w-3 h-3 bg-white rounded-full"></div>
                  </div>
                  <div>
                    <h3 className="text-h3 font-heading font-semibold text-charcoal mb-2">Placements that stick</h3>
                    <p className="text-body font-body text-charcoal/70">We stay involved through the notice period and beyond day one — backed by a 90-day placement guarantee.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 bg-accent-green rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <div className="w-3 h-3 bg-white rounded-full"></div>
                  </div>
                  <div>
                    <h3 className="text-h3 font-heading font-semibold text-charcoal mb-2">Transparent fees</h3>
                    <p className="text-body font-body text-charcoal/70">Fair fees agreed up front. No hidden charges, no complicated contracts.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Candidates Column */}
            <div>
              <h2 className="text-h2 font-heading font-bold text-charcoal mb-8">
                For Job Seekers
              </h2>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 bg-accent-teal rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <div className="w-3 h-3 bg-white rounded-full"></div>
                  </div>
                  <div>
                    <h3 className="text-h3 font-heading font-semibold text-charcoal mb-2">Real opportunities</h3>
                    <p className="text-body font-body text-charcoal/70">Permanent roles with employers who invest in their people — matched to your skills and where you want your career to go.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 bg-accent-yellow rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <div className="w-3 h-3 bg-white rounded-full"></div>
                  </div>
                  <div>
                    <h3 className="text-h3 font-heading font-semibold text-charcoal mb-2">Work close to home</h3>
                    <p className="text-body font-body text-charcoal/70">Local opportunities across Nottingham, Leicester, Derby, and surrounding areas.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 bg-accent-blue rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <div className="w-3 h-3 bg-white rounded-full"></div>
                  </div>
                  <div>
                    <h3 className="text-h3 font-heading font-semibold text-charcoal mb-2">Honest job briefings</h3>
                    <p className="text-body font-body text-charcoal/70">No surprises on day one. We tell you exactly what the role involves before you start.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 bg-accent-green rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <div className="w-3 h-3 bg-white rounded-full"></div>
                  </div>
                  <div>
                    <h3 className="text-h3 font-heading font-semibold text-charcoal mb-2">Support through to day one</h3>
                    <p className="text-body font-body text-charcoal/70">We stay in touch through your notice period and after you start — so the move actually sticks.</p>
                  </div>
                </div>
              </div>
            </div>
            
          </div>
          </div>
        </section>
      </LazySection>
    </div>
  )
}
