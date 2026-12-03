import { Link } from 'react-router-dom'
import {
  ArrowDown, ArrowRight, ArrowUpRight, BadgeCheck, BriefcaseBusiness,
  CircleAlert, CreditCard, Fingerprint, Link2, LockKeyhole, ScanSearch,
  Shield, ShieldAlert, ShieldCheck, ShoppingBag, Sparkles, UserRoundSearch,
} from 'lucide-react'
import './Home.css'

const features = [
  {
    icon: ScanSearch,
    number: '01',
    title: 'AI-Powered Scam Detection',
    description: 'Review suspicious messages, links, and websites with intelligent pattern analysis.',
  },
  {
    icon: ShieldAlert,
    number: '02',
    title: 'Intelligent Risk Assessment',
    description: 'Understand the signals behind a potential threat and make a more informed decision.',
  },
  {
    icon: UserRoundSearch,
    number: '03',
    title: 'Scam Recovery Guidance',
    description: 'Find clear next steps and trusted guidance when you think you have been targeted.',
  },
]

const categories = [
  { icon: Fingerprint, title: 'Phishing Attacks', text: 'Messages designed to steal personal details.' },
  { icon: BriefcaseBusiness, title: 'Fake Job Offers', text: 'Employment offers that ask for money or data.' },
  { icon: CreditCard, title: 'UPI & Payment Fraud', text: 'Payment requests and transfer tricks.' },
  { icon: ShoppingBag, title: 'Fake Shopping Websites', text: 'Stores and deals that may not be genuine.' },
  { icon: Link2, title: 'Suspicious Links', text: 'Unfamiliar URLs and unexpected redirects.' },
  { icon: UserRoundSearch, title: 'Social Engineering', text: 'Pressure tactics that exploit trust.' },
]

const steps = [
  { number: '01', title: 'Submit suspicious content', text: 'Share a message, a link, or details that do not feel right.' },
  { number: '02', title: 'Analyze suspicious patterns', text: 'Look for common signals associated with online scams.' },
  { number: '03', title: 'Understand the risk', text: 'Get context to help you assess what you are seeing.' },
  { number: '04', title: 'Take appropriate action', text: 'Use practical guidance to decide what to do next.' },
]

function SectionHeading({ eyebrow, title, description, centered = false }) {
  return (
    <div className={`section-heading${centered ? ' is-centered' : ''}`}>
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  )
}

function FeatureCard({ icon: Icon, number, title, description }) {
  return (
    <article className="feature-card">
      <div className="feature-card-top">
        <span className="icon-tile"><Icon size={21} strokeWidth={1.8} /></span>
        <span className="card-number">{number}</span>
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      <span className="feature-arrow" aria-hidden="true"><ArrowUpRight size={18} /></span>
    </article>
  )
}

function SecurityVisual() {
  return (
    <div className="security-visual" aria-label="ScamShield security analysis illustration">
      <div className="visual-orbit orbit-one" />
      <div className="visual-orbit orbit-two" />
      <div className="visual-glow" />
      <div className="visual-grid" />
      <div className="shield-halo">
        <div className="hero-shield"><ShieldCheck size={82} strokeWidth={1.35} /></div>
      </div>
      <div className="visual-label label-top"><span className="signal-dot" /> Threat monitoring <span>ACTIVE</span></div>
      <div className="visual-label label-bottom"><LockKeyhole size={15} /> Your safety comes first</div>
      <div className="floating-card card-scan">
        <span className="mini-icon cyan"><ScanSearch size={17} /></span>
        <span><strong>Link analysis</strong><small>Checking suspicious patterns</small></span>
        <span className="scan-pulse" />
      </div>
      <div className="floating-card card-protected">
        <span className="mini-icon green"><BadgeCheck size={18} /></span>
        <span><strong>Stay informed</strong><small>Make confident decisions</small></span>
      </div>
      <div className="floating-card card-score">
        <div className="score-ring"><Shield size={18} /></div>
        <span><strong>Risk insights</strong><small>Clear signals. Better context.</small></span>
      </div>
      <div className="visual-cross cross-a">+</div>
      <div className="visual-cross cross-b">+</div>
    </div>
  )
}

function Home() {
  return (
    <main className="home-page">
      <section className="hero-section" aria-labelledby="hero-title">
        <div className="hero-background-glow" />
        <div className="home-container hero-layout">
          <div className="hero-copy">
            <div className="hero-kicker"><span className="kicker-line" /> DIGITAL SAFETY, MADE CLEAR</div>
            <h1 id="hero-title">Stay One Step Ahead of <span>Online Scams.</span></h1>
            <p className="hero-description">ScamShield helps you spot suspicious messages, understand potential risks, and find a clearer path forward when something feels wrong.</p>
            <div className="hero-actions">
              <Link className="button button-primary" to="/detector">Analyze a Scam <ArrowRight size={17} /></Link>
              <a className="button button-secondary" href="#features">Explore Features <ArrowDown size={16} /></a>
            </div>
            <div className="hero-note"><ShieldCheck size={16} /> Thoughtful guidance for a safer digital life</div>
          </div>
          <SecurityVisual />
        </div>
        <div className="hero-bottom-rule" />
      </section>

      <section className="features-section section-space" id="features" aria-labelledby="features-title">
        <div className="home-container">
          <SectionHeading eyebrow="A SMARTER LAYER OF PROTECTION" title="Confidence in every click." description="Simple tools and practical guidance to help you navigate suspicious activity with more clarity." centered />
          <div className="feature-grid" aria-label="ScamShield platform features">
            {features.map((feature) => <FeatureCard key={feature.number} {...feature} />)}
          </div>
        </div>
      </section>

      <section className="detector-section section-space" id="detector" aria-labelledby="detector-title">
        <div className="home-container detector-layout">
          <div className="detector-copy">
            <span className="eyebrow">SCAM DETECTOR</span>
            <h2 id="detector-title">A second look can make all the difference.</h2>
            <p>Have a message or link you are unsure about? ScamShield is designed to help you examine it and understand what to watch for.</p>
            <div className="detector-assurance"><LockKeyhole size={16} /> Your peace of mind starts with a closer look.</div>
          </div>
          <form className="detector-panel" onSubmit={(event) => event.preventDefault()}>
            <div className="panel-heading"><span className="panel-icon"><ScanSearch size={19} /></span><div><strong>Check something suspicious</strong><span>Start with a message or URL</span></div><span className="panel-status"><i /> READY</span></div>
            <label className="sr-only" htmlFor="suspicious-content">Suspicious message or website URL</label>
            <textarea id="suspicious-content" placeholder="Paste a suspicious message or website URL..." rows="5" />
            <div className="panel-footer"><span>Supports message and URL analysis</span><button className="button button-primary" type="submit">Analyze <ArrowRight size={16} /></button></div>
            <div className="demo-note"><CircleAlert size={14} /> Preview only — analysis tools are coming soon.</div>
          </form>
        </div>
      </section>

      <section className="categories-section section-space" id="categories" aria-labelledby="categories-title">
        <div className="home-container">
          <div className="category-heading-row">
            <SectionHeading eyebrow="KNOW WHAT TO LOOK FOR" title="Scams take many forms." description="Recognize common tactics and stay alert to the details that matter." />
            <Link className="text-link" to="/detector">Explore the detector <ArrowRight size={16} /></Link>
          </div>
          <div className="category-grid">
            {categories.map(({ icon: Icon, title, text }) => (
              <article className="category-card" key={title}>
                <span className="category-icon"><Icon size={20} strokeWidth={1.8} /></span>
                <h3>{title}</h3>
                <p>{text}</p>
                <span className="category-corner" aria-hidden="true"><ArrowUpRight size={15} /></span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="steps-section section-space" id="how-it-works" aria-labelledby="steps-title">
        <div className="home-container">
          <SectionHeading eyebrow="A CLEARER WAY FORWARD" title="From uncertainty to next steps." description="A simple process designed to help you pause, understand, and respond." centered />
          <ol className="steps-grid">
            {steps.map((step, index) => (
              <li className="step-card" key={step.number}>
                <span className="step-number">{step.number}</span>
                {index < steps.length - 1 && <span className="step-connector" aria-hidden="true" />}
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="assistant-section" aria-labelledby="assistant-title">
        <div className="home-container">
          <div className="assistant-banner">
            <div className="assistant-decoration"><div className="assistant-orbit" /><span className="assistant-spark"><Sparkles size={20} /></span><span className="assistant-shield"><ShieldCheck size={47} /></span></div>
            <div className="assistant-copy"><span className="eyebrow">HERE WHEN YOU NEED A WAY FORWARD</span><h2 id="assistant-title">Meet your AI Recovery Assistant.</h2><p>Get step-by-step guidance after a suspected scam, with practical suggestions to help you understand what to do next.</p></div>
            <Link className="button button-primary assistant-button" to="/assistant">Explore the Assistant <ArrowRight size={17} /></Link>
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="home-container">
          <div className="footer-main">
            <div className="footer-brand-block">
              <Link className="footer-brand" to="/" aria-label="ScamShield home"><span className="footer-mark"><ShieldCheck size={20} /></span><span>Scam<span>Shield</span></span></Link>
              <p>Helping you navigate the digital world with more confidence, clarity, and care.</p>
            </div>
            <div className="footer-column"><h3>Explore</h3><Link to="/">Home</Link><Link to="/detector">Scam Detector</Link><Link to="/assistant">Recovery Assistant</Link><Link to="/report">Report Scam</Link></div>
            <div className="footer-column"><h3>Your safety</h3><a href="#privacy">Privacy-minded</a><a href="#security">Security first</a><a href="#how-it-works">How it works</a></div>
            <div className="footer-security"><span className="footer-lock"><LockKeyhole size={17} /></span><div><strong>Your safety matters.</strong><p>Designed with care for more informed digital decisions.</p></div></div>
          </div>
          <div className="footer-bottom"><span>© {new Date().getFullYear()} ScamShield. All rights reserved.</span><span>Stay alert. Stay protected.</span></div>
        </div>
      </footer>
    </main>
  )
}

export default Home
