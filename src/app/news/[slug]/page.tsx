import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Calendar, Clock, Tag } from 'lucide-react'
import { OG_IMAGES } from '@/lib/seo'

interface BlogPost {
  id: number
  title: string
  slug: string
  excerpt: string
  content: string
  publishedAt: string
  category: string
  readTime: string
  author: string
  tags: string[]
}

// Mock blog posts data
const blogPosts: BlogPost[] = [
  {
    id: 6,
    title: 'East Midlands Manufacturing Salary Guide 2026',
    slug: 'east-midlands-manufacturing-salary-guide-2026',
    excerpt: 'What employers are actually paying for permanent manufacturing and engineering roles across the East Midlands, and where the market is moving.',
    content: `
      <p>Salary is usually the thing that decides whether a role fills or sits. Go in under market and the shortlist never arrives. Go in right and you're interviewing inside a fortnight. Here's what we're seeing employers pay for permanent manufacturing and engineering hires across the East Midlands right now.</p>

      <h2>Shop floor and production</h2>
      <ul>
        <li>Production Operative (perm): £26,000 to £30,000. Days sit lower, continental shifts higher.</li>
        <li>Production Supervisor / Team Leader: £30,000 to £36,000.</li>
        <li>Fabricator / Welder (MIG and TIG): £30,000 to £34,000. Coded welders push past that.</li>
      </ul>

      <h2>Skilled engineering</h2>
      <ul>
        <li>CNC Setter / Operator: £32,000 to £38,000. 5-axis and offline programming gets you past £40k.</li>
        <li>Multi-Skilled Maintenance Engineer: £42,000 to £48,000. The most fought-over skill set in the region.</li>
        <li>Electrical Maintenance Engineer: £44,000 to £50,000. Shortest supply of the lot.</li>
        <li>Toolmaker: £34,000 to £40,000. A shrinking pool, so expect the search to take longer.</li>
      </ul>

      <h2>Professional and technical</h2>
      <ul>
        <li>Quality Engineer (APQP/PPAP): £36,000 to £42,000. Automotive background carries a premium.</li>
        <li>Manufacturing / Process Engineer: £36,000 to £45,000.</li>
        <li>Mechanical Design Engineer: £38,000 to £45,000. SolidWorks is assumed at this level.</li>
        <li>Project Engineer (NPI): £40,000 to £46,000. These candidates rarely sit on the market long.</li>
      </ul>

      <h2>Where it's going</h2>
      <p>Pay is still drifting up. Logistics and distribution keep pulling shift-experienced people, the maintenance workforce is getting older, and counter-offers are now standard practice rather than the exception. If you're budgeting on last year's figures you're probably 5 to 8 percent light, and that gap is exactly what turns a four-week hire into a four-month one.</p>

      <h2>What to do with it</h2>
      <p>If a role's been open more than six weeks, check the salary against these bands before you blame anything else. Getting the number right up front costs less than re-advertising, and a lot less than a failed hire.</p>
    `,
    publishedAt: '2026-11-26',
    category: 'Market Insights',
    readTime: '6 min read',
    author: 'Dame Recruitment Team',
    tags: ['salaries', 'East Midlands', 'manufacturing', 'engineering', 'hiring'],
  },
  {
    id: 5,
    title: 'How to Stop Perm Hires Falling Through Before Day One',
    slug: 'stop-perm-hires-falling-through',
    excerpt: 'Most permanent hires that collapse do so during the notice period. Here\'s how to protect the hire from offer to start date.',
    content: `
      <p>You found the right person, they said yes, and then three weeks into their notice period they went quiet on you. It's the worst possible moment to lose a hire and it happens more than most employers expect.</p>

      <h2>Why offers collapse</h2>
      <p>Nearly every fall-through comes down to the same handful of causes:</p>
      <ul>
        <li><strong>The counter-offer.</strong> Their current employer matches your salary the minute they resign, and suddenly they're weighing your offer against staying somewhere comfortable.</li>
        <li><strong>Cold feet.</strong> The buzz of getting the offer wears off and the nerves about leaving kick in. Usually around week two.</li>
        <li><strong>A better offer lands.</strong> Good candidates are rarely only talking to you. Someone else moves faster while your contract sits in an inbox.</li>
      </ul>

      <h2>What actually stops it</h2>
      <p>We treat the notice period as part of the job, not the end of it:</p>

      <h3>Test the resignation talk before you offer</h3>
      <p>We ask candidates how they think their employer will react and what a counter-offer would have to look like. If someone's eyes light up at the idea of staying for more money, we find out before you've offered, not after they've withdrawn.</p>

      <h3>Keep them warm through the notice period</h3>
      <p>Silence is where doubt grows. Regular check-ins, one named person to call with questions, practical stuff like first-day plans and the new commute. It all keeps the hire feeling real.</p>

      <h3>Get the paperwork out fast</h3>
      <p>Verbal yes to written contract in days, not weeks. Every day you sit on it is a day a counter-offer or a competitor gets to work.</p>

      <h2>Does it work?</h2>
      <p>Employers who stay involved through the notice period lose far fewer hires. Our placements carry a 90-day guarantee, and the check-ins that protect them are just part of how we work, not a bolt-on.</p>

      <p>If you've lost someone between offer and start date recently, there's almost always a reason for it, and it's usually fixable.</p>
    `,
    publishedAt: '2026-11-19',
    category: 'Hiring Tips',
    readTime: '5 min read',
    author: 'Dame Recruitment Team',
    tags: ['hiring', 'notice period', 'counter-offer', 'retention', 'permanent recruitment'],
  },
  {
    id: 4,
    title: 'What Do Recruitment Fees Actually Cost? UK Perm Pricing Explained',
    slug: 'uk-perm-recruitment-fees-explained',
    excerpt: 'A straight answer on how permanent recruitment fees work in the UK. Typical percentages, what you\'re actually paying for, and what to ask before you sign.',
    content: `
      <p>Ask three agencies what a perm hire costs and you'll get three different answers. Percentages, flat fees, staged payments, sliding scales. Here's how it actually works, and what a fair deal looks like.</p>

      <h2>The usual model: a percentage of salary</h2>
      <p>Most UK agencies charge a cut of the candidate's first-year base salary. What you'll typically see quoted:</p>
      <ul>
        <li>Standard permanent hires: <strong>15 to 20%</strong></li>
        <li>Specialist or senior roles: <strong>20 to 25%</strong></li>
        <li>Retained executive search: <strong>25 to 33%</strong>, split into staged payments</li>
      </ul>
      <p>On a £40,000 maintenance engineer that's £6,000 to £10,000. Real money, so the structure matters as much as the headline number.</p>

      <h2>What the fee is supposed to cover</h2>
      <p>You're not paying for a CV. A proper perm service is sourcing, screening and interviewing people, managing the offer and the counter-offer risk, staying on it through the notice period, and a rebate or replacement if it goes wrong. The bit to check is the guarantee: 90 days with a sliding rebate is what you want to see in writing.</p>

      <h2>Contingent or retained</h2>
      <p><strong>Contingent</strong> means no start, no fee. That's the default for most perm roles and the safest way to try a new agency. <strong>Retained</strong> means part of the fee up front in exchange for exclusive, dedicated search. Worth it for senior or hard-to-find skills, where you want the agency properly committed rather than racing three competitors.</p>

      <h2>What to ask before you sign</h2>
      <ul>
        <li>If the hire leaves inside three months, what do I get back?</li>
        <li>Is the percentage on base salary or total package?</li>
        <li>Who does the screening, and how do they know the candidate genuinely wants to move?</li>
        <li>Am I one of five agencies on this role? You'll get more effort on an exclusive.</li>
      </ul>

      <p>Any decent agency will put the answers in writing before you commit. Ours include a 90-day guarantee as standard. If a hire doesn't stick, you shouldn't be paying full whack for it.</p>
    `,
    publishedAt: '2026-11-12',
    category: 'Industry Trends',
    readTime: '5 min read',
    author: 'Dame Recruitment Team',
    tags: ['recruitment fees', 'permanent recruitment', 'hiring costs', 'employers'],
  },
  {
    id: 3,
    title: 'Why Your Job Ad Is Not Getting Applicants (And How to Fix It)',
    slug: 'why-job-ad-not-getting-applicants',
    excerpt: 'If your manufacturing or engineering vacancy is sitting empty, the problem is usually the ad, the salary, or the speed. Here\'s how to work out which.',
    content: `
      <p>A perm vacancy sitting open for weeks costs you. Lost output, overtime, a team covering the gap. When a manufacturing or engineering role stalls it's almost always one of three things, and two of them you can fix this week.</p>

      <h2>The ad is a wish list, not an advert</h2>
      <p>Most job ads read like internal specs. Twelve bullet requirements, everything marked "must have", and nothing about why anyone would actually want the job. Good candidates are already employed and picky. They need a reason to move.</p>
      <p><strong>Fix:</strong> lead with what they get out of it. Salary band, shift pattern, the kit they'll work on, where it goes next. Cut the requirements down to the five that actually matter. If you're asking ten years' experience for a mid-level salary, that's the ad talking, not the market.</p>

      <h2>The salary is under market</h2>
      <p>Candidates check your number against live postings in about ten seconds. Advertise a maintenance engineer at £36k when the going rate is £42k and up, and the ad quietly filters itself out. You'll still get applicants. Just not the ones you want.</p>
      <p><strong>Fix:</strong> benchmark before you post, not after it flops. Even "up to £45k depending on experience" beats "competitive salary" every time. Ads with visible pay pull more applications and better ones.</p>

      <h2>The process drags</h2>
      <p>Skilled engineers and supervisors usually have options inside a fortnight. If your process is apply, wait two weeks for a shortlist, first interview, second interview, then maybe an offer, you lose to whoever moved first.</p>
      <p><strong>Fix:</strong> compress it. One proper interview plus a quick decision beats a drawn-out process. And reply to applicants inside 48 hours, even if it's just "we're looking at yours now". Warm candidates go cold fast.</p>

      <h2>Sometimes it really is a hard role</h2>
      <p>Some searches are slow for good reasons. Niche skills, awkward shifts, sites nobody can get to. That's when an agency working the market directly beats advertising, because adverts only reach people who are already looking. About half the people worth hiring aren't.</p>

      <p>If you've got a role that's been open more than six weeks, send us the ad. We'll tell you which of the three it is.</p>
    `,
    publishedAt: '2026-11-05',
    category: 'Hiring Tips',
    readTime: '5 min read',
    author: 'Dame Recruitment Team',
    tags: ['job ads', 'hiring', 'manufacturing', 'engineering', 'vacancies'],
  },
  {
    id: 1,
    title: 'How to Reduce No-Shows in Manufacturing Recruitment',
    slug: 'reduce-no-shows-manufacturing-recruitment',
    excerpt: 'Discover proven strategies to improve candidate reliability and reduce costly no-shows in your manufacturing hiring process.',
    content: `
      <p>No-shows are one of the biggest challenges facing manufacturing recruiters today. When candidates fail to turn up for their first day, it creates costly disruptions and delays production schedules.</p>
      
      <h2>Understanding the Root Causes</h2>
      <p>Before we can solve the problem, we need to understand why candidates don't show up:</p>
      <ul>
        <li>Unrealistic job expectations set during the interview process</li>
        <li>Better offers received from competing employers</li>
        <li>Lack of engagement between offer acceptance and start date</li>
        <li>Transport or childcare issues not addressed upfront</li>
      </ul>
      
      <h2>Proven Strategies That Work</h2>
      <p>At Dame Recruitment, we've developed a systematic approach that has reduced no-shows by over 70%:</p>
      
      <h3>1. Honest Job Descriptions</h3>
      <p>We provide detailed, realistic job descriptions that include shift patterns, physical requirements, and workplace environment. This ensures candidates know exactly what they're signing up for.</p>
      
      <h3>2. Pre-Start Engagement</h3>
      <p>We maintain regular contact with candidates between offer acceptance and start date, including welcome calls and practical support with transport arrangements.</p>
      
      <h3>3. Notice-Period Engagement</h3>
      <p>Most perm fall-throughs happen during the notice period. We keep candidates warm through it, checking in on counter-offers, doubts and logistics before they become no-shows.</p>
      
      <h2>The Results</h2>
      <p>Manufacturers working with Dame Recruitment see:</p>
      <ul>
        <li>70% reduction in first-day no-shows</li>
        <li>85% improvement in 30-day retention</li>
        <li>Faster time-to-productivity for new hires</li>
      </ul>
    `,
    publishedAt: '2024-01-15',
    category: 'Hiring Tips',
    readTime: '5 min read',
    author: 'Dame Recruitment Team',
    tags: ['manufacturing', 'no-shows', 'recruitment', 'retention'],
  },
  {
    id: 2,
    title: 'East Midlands Job Market Outlook 2024',
    slug: 'east-midlands-job-market-outlook-2024',
    excerpt: 'Analysis of employment trends, salary expectations, and growth sectors across Leicester, Nottingham, and Derby.',
    content: `
      <p>The East Midlands job market continues to show resilience and growth, with several key trends shaping the employment landscape in 2024.</p>
      
      <h2>Key Growth Sectors</h2>
      <p>Manufacturing remains the backbone of the East Midlands economy, with particular strength in:</p>
      <ul>
        <li>Automotive manufacturing (Rolls-Royce, Toyota, JCB)</li>
        <li>Food processing and packaging</li>
        <li>Logistics and distribution</li>
        <li>Engineering and advanced manufacturing</li>
      </ul>
      
      <h2>Salary Trends</h2>
      <p>Average salary increases across key sectors:</p>
      <ul>
        <li>Manufacturing operatives: £22,000-£28,000 (+8% from 2023)</li>
        <li>Warehouse operatives: £20,000-£25,000 (+6% from 2023)</li>
        <li>Engineering technicians: £28,000-£35,000 (+10% from 2023)</li>
      </ul>
      
      <h2>Skills in Demand</h2>
      <p>Employers are particularly seeking candidates with:</p>
      <ul>
        <li>Forklift licenses (FLT)</li>
        <li>Quality control experience</li>
        <li>Lean manufacturing knowledge</li>
        <li>Health and safety certifications</li>
      </ul>
    `,
    publishedAt: '2024-01-10',
    category: 'Market Insights',
    readTime: '7 min read',
    author: 'Dame Recruitment Team',
    tags: ['job market', 'East Midlands', 'salary trends', 'manufacturing'],
  },
]

export async function generateStaticParams() {
  return blogPosts.map((post) => ({
    slug: post.slug,
  }))
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const post = blogPosts.find(p => p.slug === params.slug)
  if (!post) {
    return { title: 'Article Not Found' }
  }
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: `${post.title} | Dame Recruitment`,
      description: post.excerpt,
      url: `https://damerecruitment.co.uk/news/${params.slug}`,
      siteName: 'Dame Recruitment',
      type: 'article',
      publishedTime: post.publishedAt,
      images: OG_IMAGES,
    },
    alternates: {
      canonical: `/news/${params.slug}`,
    },
  }
}

export default function BlogPostPage({ params }: { params: { slug: string } }) {
  // Find the post directly since this is now a static page
  const post = blogPosts.find(p => p.slug === params.slug)

  if (!post) {
    notFound()
  }

  return (
    <div className="relative">
      {/* Breadcrumb Navigation */}
      <nav className="bg-neutral-light py-4" aria-label="Breadcrumb">
        <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
          <ol className="flex items-center space-x-2 text-sm font-body">
            <li>
              <Link href="/" className="text-charcoal/60 hover:text-charcoal transition-colors">
                Home
              </Link>
            </li>
            <li className="text-charcoal/40">/</li>
            <li>
              <Link href="/news" className="text-charcoal/60 hover:text-charcoal transition-colors">
                News
              </Link>
            </li>
            <li className="text-charcoal/40">/</li>
            <li className="text-charcoal font-medium truncate">{post.title}</li>
          </ol>
        </div>
      </nav>

      {/* Article Header */}
      <section className="bg-neutral-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href="/news"
            className="inline-flex items-center gap-2 text-primary-red hover:text-primary-red/80 font-body font-medium mb-8 btn-lift focus:outline-none focus:ring-2 focus:ring-primary-red focus:ring-offset-2 rounded"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to News
          </Link>
          
          <div className="mb-6">
            <span className="bg-accent-teal/10 text-accent-teal px-3 py-1 rounded-full text-sm font-medium">
              {post.category}
            </span>
          </div>
          
          <h1 className="text-h1 font-heading font-bold text-charcoal mb-6">
            {post.title}
          </h1>
          
          <p className="text-body-lg font-body text-charcoal/70 mb-8 max-w-prose">
            {post.excerpt}
          </p>
          
          <div className="flex flex-wrap items-center gap-6 text-sm text-charcoal/60 font-body border-b border-neutral-light pb-6">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <time dateTime={post.publishedAt}>
                {new Date(post.publishedAt).toLocaleDateString('en-GB', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                })}
              </time>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              {post.readTime}
            </div>
            <div>By {post.author}</div>
          </div>
        </div>
      </section>

      {/* Article Content */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <article className="prose prose-lg max-w-none">
            <div 
              className="font-body text-charcoal leading-relaxed"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
          </article>
          
          {/* Tags */}
          <div className="mt-12 pt-8 border-t border-neutral-light">
            <div className="flex items-center gap-3 flex-wrap">
              <Tag className="h-4 w-4 text-charcoal/60" />
              <span className="text-sm font-body text-charcoal/60">Tags:</span>
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="bg-neutral-light text-charcoal px-3 py-1 rounded-full text-sm font-body"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Related Articles */}
      <section className="py-16 bg-neutral-light">
        <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-h2 font-heading font-semibold text-charcoal mb-8 text-center">
            Related Articles
          </h2>
          <div className="grid md:grid-cols-2 gap-8">
            {blogPosts
              .filter(p => p.id !== post.id)
              .slice(0, 2)
              .map((relatedPost) => (
                <article 
                  key={relatedPost.id}
                  className="bg-white rounded-lg shadow-sm border border-neutral-light overflow-hidden card-hover"
                >
                  <div className="p-6">
                    <span className="bg-accent-blue/10 text-accent-blue px-2 py-1 rounded text-xs font-medium mb-3 inline-block">
                      {relatedPost.category}
                    </span>
                    
                    <h3 className="text-h3 font-heading font-semibold text-charcoal mb-3">
                      <Link 
                        href={`/news/${relatedPost.slug}`}
                        className="hover:text-primary-red transition-colors focus:outline-none focus:ring-2 focus:ring-primary-red focus:ring-offset-2 rounded"
                      >
                        {relatedPost.title}
                      </Link>
                    </h3>
                    
                    <p className="text-body font-body text-charcoal/70 mb-4">
                      {relatedPost.excerpt}
                    </p>
                    
                    <Link
                      href={`/news/${relatedPost.slug}`}
                      className="text-primary-red hover:text-primary-red/80 font-body font-medium text-sm btn-lift focus:outline-none focus:ring-2 focus:ring-primary-red focus:ring-offset-2 rounded"
                    >
                      Read More →
                    </Link>
                  </div>
                </article>
              ))}
          </div>
        </div>
      </section>
    </div>
  )
}
