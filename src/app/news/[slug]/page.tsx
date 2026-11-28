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
    excerpt: 'What employers are actually paying for permanent manufacturing and engineering roles across the East Midlands — and where the market is moving.',
    content: `
      <p>Salary is the single biggest lever in permanent hiring. Pitch below market and the shortlist dries up; pitch right and roles fill in weeks. Here is what employers across the East Midlands are actually paying for permanent manufacturing and engineering hires right now.</p>

      <h2>Shop floor and production</h2>
      <ul>
        <li>Production Operative (perm): £26,000–£30,000 — days patterns at the lower end, continental shifts higher</li>
        <li>Production Supervisor / Team Leader: £30,000–£36,000 — leadership premium over senior operatives</li>
        <li>Fabricator / Welder (MIG & TIG): £30,000–£34,000 — coded welders command more</li>
      </ul>

      <h2>Skilled engineering</h2>
      <ul>
        <li>CNC Setter / Operator: £32,000–£38,000 — 5-axis and offline programming skills push past £40k</li>
        <li>Multi-Skilled Maintenance Engineer: £42,000–£48,000 — the most contested skill set in the region</li>
        <li>Electrical Maintenance Engineer: £44,000–£50,000 — electrically biased engineers are in shortest supply</li>
        <li>Toolmaker: £34,000–£40,000 — a shrinking talent pool; plan for longer searches</li>
      </ul>

      <h2>Professional and technical</h2>
      <ul>
        <li>Quality Engineer (APQP/PPAP): £36,000–£42,000 — automotive experience carries a premium</li>
        <li>Manufacturing / Process Engineer: £36,000–£45,000 — NPI and lean experience push to the top of band</li>
        <li>Mechanical Design Engineer: £38,000–£45,000 — SolidWorks fluency is assumed at this level</li>
        <li>Project Engineer (NPI): £40,000–£46,000 — launch-exposed candidates rarely sit on the market long</li>
      </ul>

      <h2>Where the market is moving</h2>
      <p>Three things are pushing salaries up across the region: competition from logistics and distribution for shift-experienced staff, an ageing maintenance engineering workforce, and counter-offers becoming standard practice. Employers budgeting on last year's figures are typically 5–8% light — which is exactly the gap that turns a four-week hire into a four-month one.</p>

      <h2>The practical takeaway</h2>
      <p>If a role has been open more than six weeks, check the salary against these bands before anything else. Getting the number right at the start is cheaper than re-advertising — and far cheaper than a failed hire.</p>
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
    excerpt: 'Most permanent hires that collapse do so during the notice period. Here is how to protect the hire from offer to start date.',
    content: `
      <p>You found the right person, they accepted the offer — and then, three weeks into their notice period, they went quiet. It is the most expensive moment in permanent recruitment to lose someone, and it happens more often than most employers realise.</p>

      <h2>Why offers collapse</h2>
      <p>Almost every fall-through traces back to one of three causes:</p>
      <ul>
        <li><strong>The counter-offer.</strong> Their current employer matches or beats your salary the moment they resign — suddenly your offer is competing against comfort.</li>
        <li><strong>Cold feet.</strong> The excitement of the offer wears off and the anxiety of leaving kicks in, usually around week two of the notice period.</li>
        <li><strong>A competing offer.</strong> Good candidates are rarely talking to just one employer. A faster competitor closes while your paperwork sits in an inbox.</li>
      </ul>

      <h2>What actually prevents it</h2>
      <p>At Dame Recruitment we treat the notice period as part of the placement, not the end of it:</p>

      <h3>1. Test the resignation conversation before offer</h3>
      <p>We ask candidates how they expect their employer to react and what a counter-offer would need to look like. If someone lights up at the idea of staying for more money, we know before you offer — not after they withdraw.</p>

      <h3>2. Keep momentum through the notice period</h3>
      <p>Silence is where doubt grows. Regular check-ins, a named contact for questions, and practical help — start dates, first-day logistics, even a look at their new commute — keep the hire emotionally committed.</p>

      <h3>3. Move fast at offer stage</h3>
      <p>Verbal offer to written contract in days, not weeks. Every day of delay is a day a competitor or counter-offer gets to work.</p>

      <h2>The numbers</h2>
      <p>Employers who engage their recruiter through the notice period see fall-through rates drop dramatically — our own placements hold a 90-day guarantee, and the check-ins that protect them are part of the service, not an extra.</p>

      <p>If you have lost a hire between offer and start date recently, the cause is almost always diagnosable — and fixable.</p>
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
    excerpt: 'A straight answer on how permanent recruitment fees work in the UK — typical percentages, what you are paying for, and what to ask before you sign.',
    content: `
      <p>Permanent recruitment fees are one of the least transparent parts of hiring — some agencies quote percentages, some flat fees, some tiered scales. Here is how the pricing actually works and what a fair structure looks like.</p>

      <h2>The standard model: percentage of salary</h2>
      <p>Most UK agencies charge a percentage of the candidate's first-year base salary. The typical market range:</p>
      <ul>
        <li>Standard permanent placements: <strong>15–20%</strong> of base salary</li>
        <li>Specialist or senior roles: <strong>20–25%</strong></li>
        <li>Executive search (retained): <strong>25–33%</strong>, usually split into staged payments</li>
      </ul>
      <p>On a £40,000 maintenance engineer, that means a fee somewhere between £6,000 and £10,000 — meaningful money, which is why the structure matters as much as the number.</p>

      <h2>What the fee should include</h2>
      <p>A fee is not just for a CV. A proper permanent service covers sourcing, screening and interviewing candidates, managing the offer and counter-offer risk, staying engaged through the notice period, and — critically — a rebate or replacement guarantee if the hire does not last. Ask what the guarantee period is: 90 days with a sliding rebate scale is the norm to look for.</p>

      <h2>Contingent vs retained</h2>
      <p><strong>Contingent</strong> means you pay only when the hire starts — the default for most permanent roles and the lowest-risk way to try an agency. <strong>Retained</strong> means part of the fee is committed up front in exchange for exclusive, dedicated search — worth it for senior or scarce-skill roles where you want the agency's full attention.</p>

      <h2>Questions worth asking before you sign</h2>
      <ul>
        <li>What happens if the hire leaves in the first three months — rebate, replacement, or nothing?</li>
        <li>Is the fee on base salary or total package?</li>
        <li>Who actually does the screening, and how do they check the candidate is real about moving?</li>
        <li>How many agencies will they compete against on your role — exclusivity usually buys more effort.</li>
      </ul>

      <p>A good agency will answer all of these in writing before you commit. Ours come with a 90-day placement guarantee as standard — if a hire does not stick, you should not be paying full price for it.</p>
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
    excerpt: 'If your manufacturing or engineering vacancy is sitting empty, the problem is usually the ad, the salary, or the speed — here is how to diagnose it.',
    content: `
      <p>A permanent vacancy sitting open for weeks is expensive — lost output, overtime, and a team covering the gap. When a manufacturing or engineering role stalls, the cause is almost always one of three things, and two of them are fixable this week.</p>

      <h2>1. The ad is a wish list, not an advert</h2>
      <p>Most job ads read like internal specs: twelve bullet requirements, "must have" everything, nothing about why someone would want the job. Good candidates are employed and fussy — they need a reason to move.</p>
      <p><strong>Fix:</strong> lead with what the role offers (salary band, shift pattern, progression, kit they will work on) and cut the requirements to the five that actually matter. If you are asking for ten years' experience for a mid-level salary, the ad is the problem.</p>

      <h2>2. The salary is below market</h2>
      <p>Candidates compare your number to live postings in seconds. If a maintenance engineer role is advertised at £36k when the regional band is £42–48k, the ad filters itself out — you will get applicants, just not the ones you want.</p>
      <p><strong>Fix:</strong> benchmark before you post, not after it fails. Even stating a realistic band ("to £45k depending on experience") outperforms "competitive salary" — ads with visible pay consistently pull more and better applications.</p>

      <h2>3. The process is too slow</h2>
      <p>Skilled engineers and supervisors typically have multiple options within two weeks. If your process is apply → shortlist in a fortnight → interview → second interview → offer, you lose to whoever moves first.</p>
      <p><strong>Fix:</strong> compress to one interview plus a decision where possible, and respond to applications within 48 hours — even a "we're reviewing" message keeps warm candidates warm.</p>

      <h2>When it is genuinely a hard role</h2>
      <p>Some searches are slow for real reasons — niche skills, unsociable shift patterns, remote sites. That is when proactive sourcing (an agency working the market directly) outperforms advertising. Adverts only reach people already looking; roughly half the candidates worth hiring are not.</p>

      <p>If you have a role that has been open more than six weeks, send us the ad — we will tell you which of the three it is.</p>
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
      <p>Most perm fall-throughs happen during the notice period. We keep candidates warm through it — checking in on counter-offers, doubts and logistics before they become no-shows.</p>
      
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
