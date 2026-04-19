import { useState, useEffect, useRef } from 'react'
import { BrowserRouter, Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, useInView, useScroll, useTransform, AnimatePresence } from 'framer-motion'
import DynamicPage from './components/DynamicPage'
import ContactForm from './components/ContactForm'

/* ─── SCROLL TO TOP ON ROUTE CHANGE ─────────────────────── */
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

/* ─── LENIS SMOOTH SCROLL ─────────────────────────────────── */
function useLenis() {
  useEffect(() => {
    let lenis
    async function init() {
      try {
        const { default: Lenis } = await import('https://cdn.jsdelivr.net/npm/lenis@1.1.9/dist/lenis.mjs')
        lenis = new Lenis({ duration: 1.2, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true })
        function raf(time) { lenis.raf(time); requestAnimationFrame(raf) }
        requestAnimationFrame(raf)
      } catch (e) {}
    }
    init()
    return () => { if (lenis) lenis.destroy() }
  }, [])
}

/* ─── THEME CONTEXT ──────────────────────────────────────── */
// We apply the theme class to <body> and use CSS variables.
// All C.* references that can change per theme now use var(--X).
function applyThemeToBody(theme) {
  document.body.classList.remove('dark-theme', 'light-theme')
  document.body.classList.add(`${theme}-theme`)
}

/* ─── DESIGN TOKENS ─────────────────────────────────────── */
// Static tokens (never change with theme) stay as hex.
// Theme-sensitive tokens use CSS variables.
const C = {
  // These are used in JS style props - they reference CSS vars
  bg:        'var(--bg)',
  bgDeep:    'var(--bg-deep)',
  bgCard:    'var(--bg-card)',
  blue:      '#2563EB',
  blueDeep:  '#1E40AF',
  blueBright:'#3B82F6',
  silver:    '#C8C8C8',
  textPri:   'var(--text-pri)',
  textSec:   'var(--text-sec)',
  accent:    '#3B82F6',
  white:     'var(--text-pri)',
  border:    'var(--border)',
  borderMd:  'var(--border-md)',
  grad:      'linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1E40AF 100%)',
  gradSilver:'linear-gradient(135deg, #F5F5F5 0%, #D4D4D4 50%, #A3A3A3 100%)',
  glow:      '0 0 60px rgba(59,130,246,0.3), 0 0 120px rgba(37,99,235,0.4)',
  glowSm:    '0 0 30px rgba(59,130,246,0.22)',
}

/* ─── GLOBAL STYLES ─────────────────────────────────────── */
const GlobalStyle = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Syne:wght@400;500;600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html { scroll-behavior: smooth; }

    /* ── DARK THEME (default) ── */
    .dark-theme {
      --bg:        #0A0A0A;
      --bg-deep:   #050505;
      --bg-card:   #111111;
      --text-pri:  #F5F5F5;
      --text-sec:  #9CA3AF;
      --border:    rgba(255,255,255,0.08);
      --border-md: rgba(255,255,255,0.18);
      --nav-bg-scrolled: rgba(7,7,7,0.98);
      --nav-bg:    rgba(7,7,7,0.7);
      --mega-bg:   rgba(7,7,7,0.98);
      --mobile-menu-bg: rgba(7,7,7,0.99);
      --glass-bg:  rgba(255,255,255,0.025);
      --input-bg:  rgba(255,255,255,0.03);
      --select-bg: #111;
      --card-overlay: rgba(7,7,7,0.9);
    }

    /* ── LIGHT THEME ── */
    .light-theme {
      --bg:        #F8F8F8;
      --bg-deep:   #EFEFEF;
      --bg-card:   #FFFFFF;
      --text-pri:  #0A0A0A;
      --text-sec:  #555555;
      --border:    rgba(0,0,0,0.10);
      --border-md: rgba(0,0,0,0.22);
      --nav-bg-scrolled: rgba(248,248,248,0.98);
      --nav-bg:    rgba(248,248,248,0.85);
      --mega-bg:   rgba(255,255,255,0.98);
      --mobile-menu-bg: rgba(255,255,255,0.99);
      --glass-bg:  rgba(0,0,0,0.03);
      --input-bg:  rgba(0,0,0,0.04);
      --select-bg: #fff;
      --card-overlay: rgba(240,240,240,0.92);
    }

    body {
      background: var(--bg);
      color: var(--text-pri);
      font-family: 'DM Sans', sans-serif;
      overflow-x: hidden;
      transition: background 0.35s ease, color 0.35s ease;
    }
    ::selection { background: #3B82F6; color: #fff; }
    ::-webkit-scrollbar { width: 3px; }
    ::-webkit-scrollbar-track { background: var(--bg-deep); }
    ::-webkit-scrollbar-thumb { background: #3B82F6; border-radius: 2px; }
    .serif    { font-family: 'DM Serif Display', serif; }
    .syne     { font-family: 'Syne', sans-serif; }
    .dm       { font-family: 'DM Sans', sans-serif; }
    .grad-text {
      background: linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1E40AF 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    .silver-text {
      background: linear-gradient(135deg, #F5F5F5 0%, #D4D4D4 50%, #A3A3A3 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    .glass {
      background: var(--glass-bg);
      backdrop-filter: blur(20px);
      border: 1px solid var(--border);
      transition: background 0.35s ease, border-color 0.35s ease;
    }
    @keyframes ticker { from{transform:translateX(0)} to{transform:translateX(-50%)} }
    .ticker-wrap  { overflow: hidden; white-space: nowrap; }
    .ticker-inner { display: inline-flex; animation: ticker 36s linear infinite; }
    img { display: block; }
    a { text-decoration: none; color: inherit; }
    button { font-family: 'Syne', sans-serif; }
    input, textarea, select {
      font-family: 'DM Sans', sans-serif;
      color: var(--text-pri);
    }
    input::placeholder, textarea::placeholder { color: var(--text-sec); }
    h1, h2 { text-align: center; }

    /* ── Theme toggle button ── */
    .theme-toggle-btn {
      background: var(--glass-bg);
      border: 1px solid var(--border);
      color: var(--text-pri);
      cursor: pointer;
      font-size: 14px;
      font-family: 'Syne', sans-serif;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      padding: 10px 14px;
      border-radius: 2px;
      transition: background 0.3s ease, border-color 0.3s ease, color 0.3s ease;
      margin-left: 12px;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    /* ── Light theme overrides for specific elements ── */
    .light-theme .glass {
      box-shadow: 0 2px 16px rgba(0,0,0,0.06);
    }

    @media(max-width:900px) { .hide-mob { display: none !important; } }
    @media(max-width:600px) {
      .mob-stack { grid-template-columns: 1fr !important; }
      .mob-pad   { padding: 0 24px !important; }
    }
  `}</style>
)

/* ─── ANIMATION VARIANTS ──────────────────────────────── */
const fadeUp  = { hidden:{ opacity:0, y:48 }, visible:(i=0)=>({ opacity:1, y:0, transition:{ duration:0.8, delay:i*0.1, ease:[0.22,1,0.36,1] } }) }
const fadeIn  = { hidden:{ opacity:0 }, visible:(i=0)=>({ opacity:1, transition:{ duration:0.7, delay:i*0.08 } }) }
const slideL  = { hidden:{ opacity:0, x:-56 }, visible:(i=0)=>({ opacity:1, x:0, transition:{ duration:0.8, delay:i*0.1, ease:[0.22,1,0.36,1] } }) }
const slideR  = { hidden:{ opacity:0, x:56 }, visible:(i=0)=>({ opacity:1, x:0, transition:{ duration:0.8, delay:i*0.1, ease:[0.22,1,0.36,1] } }) }
const scaleIn = { hidden:{ opacity:0, scale:0.9 }, visible:(i=0)=>({ opacity:1, scale:1, transition:{ duration:0.65, delay:i*0.08, ease:[0.22,1,0.36,1] } }) }

/* ─── REVEAL ─────────────────────────────────────────── */
function Reveal({ children, variants=fadeUp, custom=0, style={}, className='' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once:true, margin:'-70px' })
  return (
    <motion.div ref={ref} initial="hidden" animate={inView?'visible':'hidden'}
      variants={variants} custom={custom} style={style} className={className}>
      {children}
    </motion.div>
  )
}

/* ─── WORD REVEAL ─────────────────────────────────────── */
function WordReveal({ text, className='', style={}, stagger=0.045 }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once:true, margin:'-60px' })
  return (
    <span ref={ref} className={className} style={{ display:'inline', ...style }}>
      {text.split(' ').map((word,i) => (
        <motion.span key={i}
          initial={{ opacity:0, y:26 }} animate={inView ? { opacity:1, y:0 } : {}}
          transition={{ duration:0.7, delay:i*stagger, ease:[0.22,1,0.36,1] }}
          style={{ display:'inline-block', marginRight:'0.28em' }}
        >{word}</motion.span>
      ))}
    </span>
  )
}

/* ─── SECTION LABEL ──────────────────────────────────── */
function SectionLabel({ children, center=false, light=false }) {
  return (
    <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:16,
      justifyContent: center ? 'center' : 'flex-start' }}>
      {!center && <div style={{ width:28, height:1, background:C.accent }} />}
      <span className="syne" style={{ fontSize:10, fontWeight:700, letterSpacing:'0.32em',
        color: light ? 'rgba(255,255,255,0.5)' : C.accent, textTransform:'uppercase' }}>
        {children}
      </span>
      {center && <div style={{ width:28, height:1, background:C.accent }} />}
    </div>
  )
}

/* ─── PAGE HERO ──────────────────────────────────────── */
function PageHero({ label, title, italic, subtitle, img }) {
  return (
    <section style={{ position:'relative', minHeight:'55vh', display:'flex', alignItems:'center', overflow:'hidden' }}>
      <img src={img} alt="" style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover', opacity:0.18 }} />
      <div style={{ position:'absolute', inset:0, background:'linear-gradient(135deg, rgba(10,10,10,0.97) 0%, rgba(30,64,175,0.55) 55%, rgba(10,10,10,0.95) 100%)' }} />
      <div style={{ position:'absolute', inset:0,
        backgroundImage:`linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)`,
        backgroundSize:'90px 90px' }} />
      <div style={{ position:'relative', zIndex:1, maxWidth:1200, margin:'0 auto', padding:'140px 48px 80px', width:'100%' }} className="mob-pad">
        <Reveal variants={fadeIn}><SectionLabel>{label}</SectionLabel></Reveal>
        <Reveal variants={fadeUp} custom={1}>
          <h1 className="serif" style={{ fontSize:'clamp(42px,7vw,96px)', fontWeight:400, lineHeight:0.96, color:'#F5F5F5', marginBottom:20 }}>
            {title}<br />{italic && <em className="grad-text">{italic}</em>}
          </h1>
        </Reveal>
        {subtitle && (
          <Reveal variants={fadeUp} custom={2}>
            <p className="dm" style={{ fontSize:16, color:'#9CA3AF', maxWidth:560, lineHeight:1.8 }}>{subtitle}</p>
          </Reveal>
        )}
      </div>
    </section>
  )
}

/* ─── COUNT UP ───────────────────────────────────────── */
function CountUp({ end, suffix='', duration=2.4 }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once:true })
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!inView) return
    const numEnd = parseInt(end.toString().replace(/\D/g,''))
    const startTime = performance.now()
    function update(now) {
      const p = Math.min((now-startTime)/1000/duration, 1)
      setCount(Math.floor((1-Math.pow(1-p,3))*numEnd))
      if (p < 1) requestAnimationFrame(update); else setCount(numEnd)
    }
    requestAnimationFrame(update)
  }, [inView])
  return <span ref={ref} style={{ fontVariantNumeric:'tabular-nums' }}>{count}{suffix}</span>
}

/* ─── IMG ────────────────────────────────────────────── */
function Img({ src, alt='', ratio='56.25%', hoverZoom=true }) {
  return (
    <div style={{ position:'relative', width:'400px', height:'225px', overflow:'hidden' }}>
      <motion.img src={src} alt={alt} loading="lazy"
        whileHover={hoverZoom ? { scale:1.05 } : {}}
        transition={{ duration:0.65 }}
        style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover' }}
      />
    </div>
  )
}

/* ─── INPUT / TEXTAREA / SELECT ──────────────────────── */
function InputField({ placeholder, type='text', name, value, onChange, required=false }) {
  const [focused, setFocused] = useState(false)
  return (
    <input type={type} placeholder={placeholder} name={name} value={value} onChange={onChange}
      onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
      required={required}
      style={{ background:'var(--input-bg)', border:`1px solid ${focused ? '#3B82F6' : 'var(--border)'}`,
        color:'var(--text-pri)', fontFamily:'DM Sans', fontSize:14, padding:'13px 16px', outline:'none',
        transition:'border-color 0.2s', borderRadius:1, width:'100%' }} />
  )
}
function TextAreaField({ placeholder, rows=5, value, onChange, required=false }) {
  const [focused, setFocused] = useState(false)
  return (
    <textarea rows={rows} placeholder={placeholder} value={value} onChange={onChange}
      onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
      required={required}
      style={{ background:'var(--input-bg)', border:`1px solid ${focused ? '#3B82F6' : 'var(--border)'}`,
        color:'var(--text-pri)', fontFamily:'DM Sans', fontSize:14, padding:'13px 16px', outline:'none',
        transition:'border-color 0.2s', resize:'vertical', borderRadius:1, width:'100%' }} />
  )
}
function SelectField({ placeholder, options, value, onChange, required=false }) {
  const [focused, setFocused] = useState(false)
  return (
    <select defaultValue="" value={value} onChange={onChange}
      onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
      required={required}
      style={{ background:'var(--select-bg)', border:`1px solid ${focused ? '#3B82F6' : 'var(--border)'}`,
        color:'var(--text-sec)', fontFamily:'DM Sans', fontSize:14, padding:'13px 16px', outline:'none',
        borderRadius:1, width:'100%', cursor:'pointer' }}>
      <option value="" disabled>{placeholder}</option>
      {options.map(o => <option key={o} value={o} style={{ background:'var(--select-bg)' }}>{o}</option>)}
    </select>
  )
}

/* ─── TICKER BAND ────────────────────────────────────── */
function TickerBand() {
  const items = ['Media Relations','Crisis Management','Brand Strategy','Executive Communications','Reputation Management','Cultural Intelligence','Stakeholder Engagement']
  return (
    <div style={{ background:'linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1E40AF 100%)', padding:'13px 0', overflow:'hidden' }}>
      <motion.div animate={{ x:['0%','-50%'] }} transition={{ repeat:Infinity, duration:28, ease:'linear' }}
        style={{ display:'flex', gap:48, whiteSpace:'nowrap', width:'max-content' }}>
        {[...items,...items].map((t,i) => (
          <span key={i} className="syne" style={{ fontSize:10, fontWeight:700, letterSpacing:'0.22em',
            textTransform:'uppercase', color:'rgba(255,255,255,0.85)' }}>
            {t}<span style={{ marginLeft:48, opacity:0.45 }}>◆</span>
          </span>
        ))}
      </motion.div>
    </div>
  )
}

/* ─── CLIENT STRIP ───────────────────────────────────── */
const CLIENTS = ['Forbes','CNN','Vogue','Bloomberg','Reuters','BBC','Financial Times','The Times','Wired','Fast Company','Le Monde','The Guardian','Harvard Business Review','TIME','Rolling Stone']
function ClientStrip() {
  return (
    <div style={{ background:'var(--bg-deep)', padding:'44px 0',
      borderTop:`1px solid var(--border)`, borderBottom:`1px solid var(--border)`, overflow:'hidden' }}>
      <Reveal variants={fadeIn}>
        <p className="syne" style={{ textAlign:'center', fontSize:9, fontWeight:700, letterSpacing:'0.32em',
          color:'var(--text-sec)', textTransform:'uppercase', marginBottom:26 }}>Trusted By The World's Leading Organisations</p>
      </Reveal>
      <div className="ticker-wrap">
        <div className="ticker-inner">
          {[...CLIENTS,...CLIENTS].map((c,i) => (
            <motion.span key={i} whileHover={{ color:'#3B82F6', scale:1.04 }} className="syne"
              style={{ display:'inline-block', fontSize:11, fontWeight:700, letterSpacing:'0.18em',
                color:'var(--text-sec)', opacity:0.5, textTransform:'uppercase', marginRight:56,
                cursor:'default', transition:'color 0.2s' }}>
              {c}
            </motion.span>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════
   MEGA MENU DATA
═══════════════════════════════════════════════════════ */
const MEGA_MENU = {
  About: {
    items: [
      { label:'About Verve',       slug:'about-verve', path:'/about/about-verve' },
      { label:'Leadership',        slug:'leadership', path:'/about/leadership' },
      { label:'Diversity & Inclusion', slug:'diversity-and-inclusion', path:'/about/diversity-and-inclusion' },
      { label:'Climate Commitments', slug:'climate-commitments', path:'/about/climate-commitments' },
      { label:'Global Offices',    slug:'global-offices', path:'/about/global-offices' },
    ],
    featured: {
      title: 'Our Story',
      desc: 'From a single vision to a global force — VERVE has spent two decades building trust, shaping narratives, and redefining communications.',
      cta: 'Learn More', slug: 'about-verve', path: '/about/about-verve',
      img: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=420&h=260&fit=crop&q=85',
    }
  },
  Services: {
    items: [
      { label:'Media Relations',        slug:'media-relations', path:'/services/media-relations' },
      { label:'Crisis Management',      slug:'crisis-management', path:'/services/crisis-management' },
      { label:'Brand Strategy',         slug:'brand-strategy', path:'/services/brand-strategy' },
      { label:'Influencer PR',          slug:'influencer-pr', path:'/services/influencer-pr' },
      { label:'Digital PR',             slug:'digital-pr', path:'/services/digital-pr' },
      { label:'Corporate Communications',slug:'corporate-communications', path:'/services/corporate-communications' },
      { label:'Event PR',               slug:'event-pr', path:'/services/event-pr' },
      { label:'Reputation Management',  slug:'reputation-management', path:'/services/reputation-management' },
    ],
    featured: {
      title: 'Full-Spectrum Expertise',
      desc: 'From crisis to culture — we bring full-spectrum capability to every brief across 65+ global markets.',
      cta: 'Explore Services', slug: 'media-relations', path:'/services/media-relations',
      img: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=420&h=260&fit=crop&q=85',
    }
  },
  'Case Studies': {
    items: [
      { label:'All Case Studies',   slug:'all-case-studies', path:'/case-studies/all-case-studies' },
      { label:'Luxury & Fashion',   slug:'luxury-fashion', path:'/case-studies/luxury-fashion' },
      { label:'Financial Services', slug:'financial-services', path:'/case-studies/financial-services' },
      { label:'Healthcare',         slug:'healthcare', path:'/case-studies/healthcare' },
      { label:'Clean Energy',       slug:'clean-energy', path:'/case-studies/clean-energy' },
      { label:'Deep Tech',          slug:'deep-tech', path:'/case-studies/deep-tech' },
    ],
    featured: {
      title: 'Results That Define Categories',
      desc: 'Our work has shaped narratives for the world\'s most ambitious brands — and the numbers prove it.',
      cta: 'View All Work', slug: 'all-case-studies', path:'/case-studies/all-case-studies',
      img: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=420&h=260&fit=crop&q=85',
    }
  },
  Newsroom: {
    items: [
      { label:'All Insights',       slug:'all-insights', path:'/newsroom/all-insights' },
      { label:'PR Strategy',        slug:'pr-strategy', path:'/newsroom/pr-strategy' },
      { label:'Media Trends',       slug:'media-trends', path:'/newsroom/media-trends' },
      { label:'Crisis PR',          slug:'crisis-pr', path:'/newsroom/crisis-pr' },
      { label:'Digital PR',         slug:'digital-pr-newsroom', path:'/newsroom/digital-pr' },
      { label:'Media Coverage',     slug:'media-coverage', path:'/newsroom/media-coverage' },
    ],
    featured: {
      title: 'Latest Insights',
      desc: 'Perspectives from VERVE leaders on the forces shaping business, culture, and communications today.',
      cta: 'View All Insights', slug: 'all-insights', path:'/newsroom/all-insights',
      img: 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=420&h=260&fit=crop&q=85',
    }
  },
  'Join Us': {
    items: [
      { label:'Life at VERVE',       slug:'life-at-verve', path:'/careers/life-at-verve' },
      { label:'Open Positions',      slug:'open-positions', path:'/careers/open-positions' },
      { label:'Graduate Programme',  slug:'graduate-programme', path:'/careers/graduate-programme' },
      { label:'Benefits & Culture',  slug:'benefits-and-culture', path:'/careers/benefits-and-culture' },
      { label:'Meet The Team',       slug:'meet-the-team', path:'/careers/meet-the-team' },
    ],
    featured: {
      title: 'Build Your Career',
      desc: 'Join a global community of communicators, strategists, and storytellers who are passionate about making a difference.',
      cta: 'See Open Roles', slug: 'life-at-verve', path:'/careers/life-at-verve',
      img: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=420&h=260&fit=crop&q=85',
    }
  },
}

/* ═══════════════════════════════════════════════════════
   NAVBAR
═══════════════════════════════════════════════════════ */
function Navbar() {
  const [scrolled, setScrolled]     = useState(false)
  const [megaOpen, setMegaOpen]     = useState(null)
  const [mobileOpen, setMobileOpen] = useState(false)

  // ── THEME STATE (the one source of truth) ──────────────
  const [theme, setTheme] = useState(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('verve-theme') : null
    return saved || 'dark'
  })

  // Apply theme to <body> whenever it changes
  useEffect(() => {
    applyThemeToBody(theme)
    localStorage.setItem('verve-theme', theme)
  }, [theme])

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark')
  // ──────────────────────────────────────────────────────

  const navRef = useRef(null)
  const navigate = useNavigate()
  const { pathname } = useLocation()

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', fn)
    return () => window.removeEventListener('scroll', fn)
  }, [])

  useEffect(() => {
    function outside(e) {
      if (navRef.current && !navRef.current.contains(e.target)) setMegaOpen(null)
    }
    document.addEventListener('mousedown', outside)
    return () => document.removeEventListener('mousedown', outside)
  }, [])

  useEffect(() => { setMobileOpen(false); setMegaOpen(null) }, [pathname])

  const simpleLinks = [
    { label:'Home',           path:'/' },
    { label:'Team',           path:'/team' },
    { label:'Media Coverage', path:'/media-coverage' },
    { label:'Contact',        path:'/contact' },
  ]

  const allNavItems = ['About','Services','Case Studies','Newsroom','Join Us']

  return (
    <>
      <motion.nav ref={navRef}
        initial={{ y:-100, opacity:0 }} animate={{ y:0, opacity:1 }}
        transition={{ duration:1, ease:[0.22,1,0.36,1] }}
        style={{
          position:'fixed', top:0, left:0, right:0, zIndex:1000,
          background: scrolled ? 'var(--nav-bg-scrolled)' : 'var(--nav-bg)',
          backdropFilter: 'blur(20px)',
          borderBottom: scrolled ? `1px solid #3B82F6` : `1px solid rgba(59,130,246,0.15)`,
          boxShadow: scrolled ? `0 4px 30px rgba(59,130,246,0.15), 0 0 60px rgba(59,130,246,0.05)` : 'none',
          transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        <div style={{ maxWidth:1400, margin:'0 auto', padding:'0 48px', display:'flex',
          alignItems:'center', justifyContent:'space-between',
          height: scrolled ? 70 : 85,
          transition: 'height 0.3s ease' }}>

          {/* LOGO */}
          <Link to="/" style={{ display:'flex', alignItems:'center', gap:10, userSelect:'none', textDecoration:'none' }}>
            <motion.div style={{ display:'flex', alignItems:'center', gap:10 }}
              whileHover={{ scale:1.05 }} whileTap={{ scale:0.95 }}
              transition={{ type:'spring', stiffness:400, damping:17 }}>
              <motion.div
                animate={{ rotate: [0, 360], scale: [1, 1.05, 1] }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                style={{ width:40, height:40, background:'linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1E40AF 100%)', display:'flex', alignItems:'center', justifyContent:'center',
                  clipPath:'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
                  boxShadow: `0 0 20px rgba(59,130,246,0.4)` }}>
                <span className="syne" style={{ color:'#fff', fontWeight:800, fontSize:14, letterSpacing:'0.05em' }}>V</span>
              </motion.div>
              <div>
                <span className="syne" style={{ fontSize:24, fontWeight:800, letterSpacing:'0.2em', color:'var(--text-pri)', display:'block', lineHeight:1,
                  textShadow: scrolled ? '0 0 20px rgba(59,130,246,0.3)' : 'none', transition:'color 0.35s ease' }}>VERVE</span>
                <span className="dm" style={{ fontSize:8, color:'#3B82F6', fontWeight:600, letterSpacing:'0.35em', textTransform:'uppercase', display:'block', lineHeight:1, marginTop:3 }}>Communications</span>
              </div>
            </motion.div>
          </Link>

          {/* DESKTOP NAV */}
          <div className="hide-mob" style={{ display:'flex', gap:4, alignItems:'center' }}>
            {allNavItems.map(n => (
              <div key={n} style={{ position:'relative' }}
                onMouseEnter={() => setMegaOpen(n)}
                onMouseLeave={() => setMegaOpen(null)}
              >
                <motion.button
                  onClick={() => { setMegaOpen(null); navigate(MEGA_MENU[n]?.featured?.path || '/') }}
                  style={{
                    background:'none', border:'none', cursor:'pointer',
                    color: megaOpen===n ? 'var(--text-pri)' : 'var(--text-sec)',
                    fontSize:11, fontFamily:'Syne', fontWeight:700, letterSpacing:'0.14em',
                    textTransform:'uppercase', padding:'10px 14px', position:'relative',
                    transition: 'color 0.3s ease'
                  }}
                  whileHover={{ color:'var(--text-pri)', scale:1.05 }}
                  whileTap={{ scale:0.95 }}
                >
                  {n}
                  <motion.span style={{ marginLeft:4, fontSize:7, display:'inline-block', color:'#3B82F6' }}
                    animate={{ rotate: megaOpen===n ? 180 : 0 }} transition={{ duration:0.3 }}>▼</motion.span>
                  {megaOpen===n && (
                    <motion.div initial={{ scaleX:0 }} animate={{ scaleX:1 }} exit={{ scaleX:0 }}
                      transition={{ duration:0.3, ease:"easeInOut" }}
                      style={{ position:'absolute', bottom:2, left:'10%', right:'10%', height:2,
                        background:'linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1E40AF 100%)', borderRadius:1,
                        boxShadow: `0 0 10px rgba(59,130,246,0.5)` }} />
                  )}
                </motion.button>
              </div>
            ))}
            {simpleLinks.slice(1,3).map(l => (
              <Link key={l.path} to={l.path}>
                <motion.button style={{
                    background:'none', border:'none', cursor:'pointer',
                    color: pathname===l.path ? 'var(--text-pri)' : 'var(--text-sec)',
                    fontSize:11, fontFamily:'Syne', fontWeight:700, letterSpacing:'0.14em',
                    textTransform:'uppercase', padding:'10px 14px',
                    transition: 'color 0.3s ease'
                  }}
                  whileHover={{ color:'var(--text-pri)', scale:1.05 }}
                  whileTap={{ scale:0.95 }}
                >
                  {l.label}
                </motion.button>
              </Link>
            ))}

            {/* ── THEME TOGGLE (desktop) ── */}
            <motion.button
              onClick={toggleTheme}
              className="theme-toggle-btn"
              whileHover={{ scale:1.07 }}
              whileTap={{ scale:0.93 }}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              <motion.span
                key={theme}
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                transition={{ duration: 0.3 }}
                style={{ fontSize:16, display:'flex' }}
              >
                {theme === 'dark' ? '🌙' : '☀️'}
              </motion.span>
              <motion.span
                key={`label-${theme}`}
                initial={{ opacity: 0, x: 6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.25 }}
              >
                {theme === 'dark' ? 'Dark' : 'Light'}
              </motion.span>
            </motion.button>
          </div>

          {/* CTA */}
          <Link to="/contact" className="hide-mob">
            <motion.button
              whileHover={{ scale:1.05, boxShadow:'0 0 30px rgba(59,130,246,0.5), 0 0 60px rgba(37,99,235,0.3)' }}
              whileTap={{ scale:0.95 }}
              animate={{
                boxShadow: ['0 0 15px rgba(59,130,246,0.2)', '0 0 30px rgba(59,130,246,0.4)', '0 0 15px rgba(59,130,246,0.2)']
              }}
              transition={{ duration:2, repeat:Infinity, ease:"easeInOut" }}
              style={{
                background:'linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1E40AF 100%)', border:'none', cursor:'pointer', color:'#fff',
                fontSize:11, fontFamily:'Syne', fontWeight:800, letterSpacing:'0.18em',
                textTransform:'uppercase', padding:'13px 28px', borderRadius:2,
                position:'relative', overflow:'hidden'
              }}
            >
              <span style={{ position:'relative', zIndex:1 }}>Work With Us</span>
              <motion.div
                initial={{ x:'-100%' }}
                animate={{ x:'100%' }}
                transition={{ duration:1.5, repeat:Infinity, ease:"easeInOut", repeatDelay:0.5 }}
                style={{
                  position:'absolute', inset:0,
                  background:'linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)'
                }}
              />
            </motion.button>
          </Link>

          {/* HAMBURGER */}
          <motion.button onClick={() => setMobileOpen(!mobileOpen)} id="ham-btn"
            whileHover={{ scale:1.1 }} whileTap={{ scale:0.9 }}
            style={{ display:'none', background:'none', border:'none', cursor:'pointer',
              flexDirection:'column', gap:5, padding:8, position:'relative', width:32, height:32,
              alignItems:'center', justifyContent:'center' }}>
            {[0,1,2].map(i => (
              <motion.div key={i}
                animate={{
                  rotate: mobileOpen&&i===0 ? 45 : mobileOpen&&i===2 ? -45 : 0,
                  y: mobileOpen&&i===0 ? 6 : mobileOpen&&i===2 ? -6 : 0,
                  opacity: mobileOpen&&i===1 ? 0 : 1,
                  width: mobileOpen ? 24 : 22
                }}
                transition={{ duration:0.3 }}
                style={{ height:2, background: mobileOpen ? '#3B82F6' : 'var(--text-pri)', borderRadius:2,
                  boxShadow: mobileOpen ? `0 0 10px rgba(59,130,246,0.5)` : 'none' }}
              />
            ))}
          </motion.button>
        </div>

        {/* MEGA MENU PANEL */}
        <AnimatePresence>
          {megaOpen && MEGA_MENU[megaOpen] && (
            <motion.div
              initial={{ opacity:0, y:-12 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-12 }}
              transition={{ duration:0.28, ease:[0.22,1,0.36,1] }}
              onMouseEnter={() => setMegaOpen(megaOpen)}
              onMouseLeave={() => setMegaOpen(null)}
              style={{
                position:'absolute', left:0, right:0, top:'100%',
                background:'var(--mega-bg)', backdropFilter:'blur(30px)',
                borderBottom:`1px solid var(--border)`, borderTop:`2px solid #3B82F6`,
              }}
            >
              <div style={{ maxWidth:1400, margin:'0 auto', padding:'48px 48px 52px',
                display:'grid', gridTemplateColumns:'200px 1fr 320px', gap:64 }}>
                <div>
                  <div className="syne" style={{ fontSize:10, fontWeight:700, letterSpacing:'0.32em',
                    color:'#3B82F6', textTransform:'uppercase', marginBottom:28 }}>{megaOpen}</div>
                  <div style={{ width:28, height:1, background:'var(--border)', marginBottom:20 }} />
                  <p className="dm" style={{ fontSize:12, color:'var(--text-sec)', lineHeight:1.8 }}>
                    {megaOpen === 'About' && 'Learn who we are, what we stand for, and how we\'re building a more equitable future for communications.'}
                    {megaOpen === 'Services' && 'From crisis to culture — we bring full-spectrum capability to every brief.'}
                    {megaOpen === 'Case Studies' && 'Real work. Real results. Explore campaigns that moved the needle.'}
                    {megaOpen === 'Newsroom' && 'Perspectives, research and commentary from VERVE\'s global leadership team.'}
                    {megaOpen === 'Join Us' && 'Shape the future of communications. Join one of the world\'s great agencies.'}
                  </p>
                </div>
                <div style={{ display:'flex', flexDirection:'column', gap:2 }}>
                  {MEGA_MENU[megaOpen].items.map((item, i) => (
                    <Link key={item.label} to={item.path} onClick={() => setMegaOpen(null)}>
                      <motion.div
                        initial={{ opacity:0, x:-12 }} animate={{ opacity:1, x:0 }}
                        transition={{ delay:i*0.05 }}
                        style={{ color:'var(--text-sec)', fontSize:17, fontFamily:'DM Serif Display',
                          padding:'10px 0', borderBottom:`1px solid var(--border)`, cursor:'pointer' }}
                        whileHover={{ color:'var(--text-pri)', x:6, paddingLeft:6 }}
                      >{item.label}</motion.div>
                    </Link>
                  ))}
                </div>
                <div>
                  <div style={{ overflow:'hidden', borderRadius:2 }}>
                    <Img src={MEGA_MENU[megaOpen].featured.img} alt="featured" ratio='58%' />
                  </div>
                  <div style={{ marginTop:16 }}>
                    <div className="syne" style={{ fontSize:13, fontWeight:700, color:'var(--text-pri)', marginBottom:8 }}>
                      {MEGA_MENU[megaOpen].featured.title}
                    </div>
                    <p className="dm" style={{ fontSize:12, color:'var(--text-sec)', lineHeight:1.72, marginBottom:14 }}>
                      {MEGA_MENU[megaOpen].featured.desc}
                    </p>
                    <Link to={MEGA_MENU[megaOpen].featured.path} onClick={() => setMegaOpen(null)}>
                      <motion.span whileHover={{ color:'var(--text-pri)' }}
                        style={{ color:'#3B82F6', fontFamily:'Syne', fontWeight:700, fontSize:11,
                          letterSpacing:'0.16em', textTransform:'uppercase', display:'flex', alignItems:'center', gap:6, cursor:'pointer' }}>
                        {MEGA_MENU[megaOpen].featured.cta} →
                      </motion.span>
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      {/* MOBILE MENU */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div initial={{ opacity:0, y:-20 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-20 }}
            style={{ position:'fixed', top:64, left:0, right:0, zIndex:999, maxHeight:'90vh', overflowY:'auto',
              background:'var(--mobile-menu-bg)', backdropFilter:'blur(28px)',
              padding:'28px 32px 40px', borderBottom:`1px solid var(--border)` }}>
            {[
              { label:'Home',           path:'/' },
              { label:'About',          path:'/about' },
              { label:'Services',       path:'/services' },
              { label:'Team',           path:'/team' },
              { label:'Case Studies',   path:'/case-studies' },
              { label:'Media Coverage', path:'/media-coverage' },
              { label:'Blog / Insights',path:'/blog' },
              { label:'Careers',        path:'/careers' },
              { label:'Contact',        path:'/contact' },
            ].map((n,i) => (
              <Link key={n.path} to={n.path} onClick={() => setMobileOpen(false)}>
                <motion.div
                  initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }}
                  transition={{ delay:i*0.05 }}
                  style={{ display:'block', width:'100%', textAlign:'left',
                    color: pathname===n.path ? 'var(--text-pri)' : 'var(--text-sec)', fontSize:20, fontFamily:'DM Serif Display',
                    padding:'14px 0', borderBottom:`1px solid var(--border)` }}>
                  {n.label}
                </motion.div>
              </Link>
            ))}
            <Link to="/contact" onClick={() => setMobileOpen(false)}>
              <motion.button initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.5 }}
                style={{ marginTop:24, background:'linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1E40AF 100%)', border:'none', cursor:'pointer', color:'#fff',
                  fontFamily:'Syne', fontWeight:700, fontSize:12, letterSpacing:'0.16em',
                  textTransform:'uppercase', padding:'14px 32px', borderRadius:2, display:'block' }}>
                Work With Us
              </motion.button>
            </Link>
            {/* Theme Toggle (mobile) */}
            <motion.button
              onClick={toggleTheme}
              initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.6 }}
              whileHover={{ scale:1.05 }} whileTap={{ scale:0.95 }}
              className="theme-toggle-btn"
              style={{ marginTop:16, width:'100%', justifyContent:'center' }}
            >
              <motion.span
                key={`mob-${theme}`}
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                transition={{ duration: 0.3 }}
                style={{ fontSize:16 }}
              >
                {theme === 'dark' ? '🌙' : '☀️'}
              </motion.span>
              {theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
      <style>{`#ham-btn{display:none!important}@media(max-width:900px){#ham-btn{display:flex!important}}`}</style>
    </>
  )
}

/* ═══════════════════════════════════════════════════════
   PAGE: HOME
═══════════════════════════════════════════════════════ */
const HOME_EXPERTISE = [
  { title:'Media Relations',     sub:'Tier-1 placements that move markets',     img:'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=600&h=380&fit=crop&q=85', tags:['Print','Digital','Broadcast'] },
  { title:'Crisis Management',   sub:'24/7 response for reputation-critical moments', img:'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600&h=380&fit=crop&q=85', tags:['Rapid Response','Legal Liaison'] },
  { title:'Brand Strategy',      sub:'Narrative architecture for cultural longevity', img:'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=600&h=380&fit=crop&q=85', tags:['Positioning','Identity','Launch'] },
  { title:'Executive Comms',     sub:'C-suite personal branding & thought leadership', img:'https://images.unsplash.com/photo-1560472355-536de3962603?w=600&h=380&fit=crop&q=85', tags:['Ghostwriting','Speaking'] },
]

function HomePage() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target:ref, offset:['start start','end start'] })
  const bgY = useTransform(scrollYProgress, [0,1], ['0%','30%'])
  const op  = useTransform(scrollYProgress, [0,0.7], [1,0])

  return (
    <>
      <section ref={ref} id="hero" style={{ position:'relative', minHeight:'100vh', display:'flex', alignItems:'center', overflow:'hidden' }}>
        <motion.div style={{ y:bgY, position:'absolute', inset:0, zIndex:0 }}>
          <img src="https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=1920&h=1080&fit=crop&q=85"
            alt="" style={{ width:'100%', height:'100%', objectFit:'cover', opacity:0.45 }} />
          <video autoPlay loop muted playsInline
            style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover', opacity:0.55 }}
            src="/pr-agency-video.mp4"
          />
          <div style={{ position:'absolute', inset:0, background:'linear-gradient(135deg, rgba(10,10,10,0.97) 0%, rgba(30,64,175,0.6) 55%, rgba(10,10,10,0.95) 100%)' }} />
          <motion.div animate={{ scale:[1,1.25,1], opacity:[0.15,0.28,0.15] }}
            transition={{ duration:8, repeat:Infinity, ease:'easeInOut' }}
            style={{ position:'absolute', top:'5%', right:'10%', width:600, height:600, borderRadius:'50%',
              background:'radial-gradient(circle, rgba(59,130,246,0.2) 0%, transparent 70%)', filter:'blur(60px)' }} />
          <div style={{ position:'absolute', inset:0,
            backgroundImage:`linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)`,
            backgroundSize:'90px 90px' }} />
        </motion.div>

        <motion.div style={{ opacity:op, position:'relative', zIndex:1, maxWidth:1200,
          margin:'0 auto', padding:'160px 48px 90px', width:'100%' }} className="mob-pad">
          <Reveal variants={fadeIn}><SectionLabel>Global PR & Communications</SectionLabel></Reveal>
          <h1 className="serif" style={{ fontSize:'clamp(56px,9vw,122px)', fontWeight:400,
            lineHeight:0.93, letterSpacing:'-0.01em', color:'#F5F5F5', marginBottom:32, marginTop:24 }}>
            <WordReveal text="Shaping Influence." style={{ display:'block' }} />
            <span style={{ display:'block' }}>
              <WordReveal text="Building" style={{ fontStyle:'italic', color:'#9CA3AF' }} stagger={0.07} />
              {' '}
              <WordReveal text="Trust." className="grad-text" stagger={0.07} />
            </span>
          </h1>
          <Reveal variants={fadeUp} custom={3} style={{ marginTop:32 }}>
            <p className="dm" style={{ fontSize:16, lineHeight:1.85, color:'#9CA3AF', maxWidth:540, marginBottom:48 }}>
              VERVE is a global communications firm that engineers narratives for the world's most ambitious brands, executives, and institutions — with precision, reach, and unmatched creative intelligence.
            </p>
          </Reveal>
          <Reveal variants={fadeUp} custom={4}>
            <div style={{ display:'flex', gap:14, flexWrap:'wrap' }}>
              <Link to="/contact">
                <motion.button whileHover={{ scale:1.03, boxShadow:'0 0 60px rgba(59,130,246,0.3), 0 0 120px rgba(37,99,235,0.4)' }} whileTap={{ scale:0.97 }}
                  style={{ background:'linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1E40AF 100%)', border:'none', cursor:'pointer', color:'#fff',
                    fontFamily:'Syne', fontWeight:700, fontSize:11, letterSpacing:'0.18em',
                    textTransform:'uppercase', padding:'15px 42px', borderRadius:2 }}>Work With Us →</motion.button>
              </Link>
              <Link to="/case-studies">
                <motion.button whileHover={{ borderColor:'rgba(255,255,255,0.45)', color:'#F5F5F5' }}
                  style={{ background:'transparent', border:`1px solid rgba(255,255,255,0.15)`,
                    cursor:'pointer', color:'#9CA3AF', fontFamily:'Syne', fontWeight:700, fontSize:11,
                    letterSpacing:'0.18em', textTransform:'uppercase', padding:'15px 42px', borderRadius:2, transition:'all 0.3s' }}>
                  Explore Our Work
                </motion.button>
              </Link>
            </div>
          </Reveal>
          <Reveal variants={fadeUp} custom={5} style={{ marginTop:90 }}>
            <div style={{ display:'flex', gap:56, flexWrap:'wrap' }}>
              {[['50+','Global Clients'],['200+','Campaigns Delivered'],['25+','Industry Awards'],['10+','Countries Served']].map(([n,l]) => (
                <div key={l}>
                  <div className="syne silver-text" style={{ fontSize:'clamp(30px,4.2vw,52px)', fontWeight:800, lineHeight:1 }}>{n}</div>
                  <div className="dm" style={{ fontSize:11, color:'#9CA3AF', letterSpacing:'0.12em', textTransform:'uppercase', marginTop:8 }}>{l}</div>
                </div>
              ))}
            </div>
          </Reveal>
        </motion.div>

        <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:2.2 }}
          style={{ position:'absolute', bottom:40, left:'50%', transform:'translateX(-50%)',
            display:'flex', flexDirection:'column', alignItems:'center', gap:8, zIndex:1 }}>
          <span className="syne" style={{ fontSize:8, letterSpacing:'0.28em', color:'rgba(255,255,255,0.22)', textTransform:'uppercase' }}>Scroll</span>
          <motion.div animate={{ y:[0,10,0] }} transition={{ repeat:Infinity, duration:1.9 }}
            style={{ width:1, height:40, background:'linear-gradient(to bottom, #3B82F6, transparent)' }} />
        </motion.div>
      </section>

      <ClientStrip />
      <TickerBand />

      {/* SERVICES TEASER */}
      <section style={{ background:'var(--bg-deep)', padding:'110px 0' }}>
        <div style={{ maxWidth:1200, margin:'0 auto', padding:'0 48px' }} className="mob-pad">
          <Reveal variants={slideL}><SectionLabel>Our Services</SectionLabel></Reveal>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-end', marginBottom:56, flexWrap:'wrap', gap:24 }}>
            <Reveal variants={slideL} custom={1}>
              <h2 className="serif" style={{ fontSize:'clamp(34px,5vw,68px)', fontWeight:400, lineHeight:1.05, color:'var(--text-pri)' }}>
                Full-Spectrum<br /><em className="grad-text">Communications.</em>
              </h2>
            </Reveal>
            <Reveal variants={slideR}>
              <Link to="/services">
                <motion.button whileHover={{ scale:1.03 }}
                  style={{ background:'transparent', border:`1px solid var(--border)`, cursor:'pointer',
                    color:'var(--text-sec)', fontFamily:'Syne', fontWeight:700, fontSize:11,
                    letterSpacing:'0.16em', textTransform:'uppercase', padding:'12px 28px', borderRadius:2 }}>
                  All Services →
                </motion.button>
              </Link>
            </Reveal>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(280px,1fr))', gap:2 }} className="mob-stack">
            {HOME_EXPERTISE.map((e,i) => (
              <Reveal key={e.title} custom={i} variants={scaleIn}>
                <Link to="/services">
                  <motion.div whileHover={{ y:-6, boxShadow:'0 24px 80px rgba(0,0,0,0.5)' }} className="glass"
                    style={{ cursor:'pointer', overflow:'hidden' }}>
                    <div style={{ position:'relative', overflow:'hidden' }}>
                      <Img src={e.img} alt={e.title} ratio='60%' />
                      <div style={{ position:'absolute', top:0, left:0, right:0, height:2, background:'linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1E40AF 100%)' }} />
                    </div>
                    <div style={{ padding:'22px 22px 26px' }}>
                      <h3 className="syne" style={{ fontSize:14, fontWeight:700, color:'var(--text-pri)', marginBottom:6 }}>{e.title}</h3>
                      <p className="dm" style={{ fontSize:13, color:'var(--text-sec)', lineHeight:1.7, marginBottom:14 }}>{e.sub}</p>
                      <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                        {e.tags.map(t => (
                          <span key={t} className="syne" style={{ fontSize:9, fontWeight:700, letterSpacing:'0.16em',
                            textTransform:'uppercase', padding:'3px 9px', border:`1px solid var(--border)`, color:'#3B82F6', borderRadius:1 }}>{t}</span>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED CASE STUDIES */}
      <section style={{ background:'var(--bg)', padding:'110px 0' }}>
        <div style={{ maxWidth:1200, margin:'0 auto', padding:'0 48px' }} className="mob-pad">
          <Reveal variants={slideR}><SectionLabel>Featured Work</SectionLabel></Reveal>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-end', marginBottom:56, flexWrap:'wrap', gap:24 }}>
            <Reveal variants={slideR} custom={1}>
              <h2 className="serif" style={{ fontSize:'clamp(34px,5vw,68px)', fontWeight:400, lineHeight:1.05, color:'var(--text-pri)' }}>
                Results That<br /><em className="grad-text">Define Categories.</em>
              </h2>
            </Reveal>
            <Link to="/case-studies">
              <motion.button whileHover={{ scale:1.03 }}
                style={{ background:'transparent', border:`1px solid var(--border)`, cursor:'pointer',
                  color:'var(--text-sec)', fontFamily:'Syne', fontWeight:700, fontSize:11,
                  letterSpacing:'0.16em', textTransform:'uppercase', padding:'12px 28px', borderRadius:2 }}>
                All Case Studies →
              </motion.button>
            </Link>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(340px,1fr))', gap:20 }} className="mob-stack">
            {[
              { client:'Luminary Fashion', cat:'Luxury & Fashion', result:'+380% Brand Mentions', problem:'Heritage brand losing relevance with Gen Z audiences globally.', img:'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=700&h=420&fit=crop&q=85' },
              { client:'Axiom Capital', cat:'Financial Services', result:'$3.1B Valuation Story', problem:'Series D announcement needed to cut through in a crowded funding cycle.', img:'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=700&h=420&fit=crop&q=85' },
              { client:'NOVA Electric', cat:'Clean Energy', result:'1.2B Earned Media Reach', problem:'Launching a premium EV brand into the most competitive automotive category in history.', img:'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=700&h=420&fit=crop&q=85' },
            ].map((c,i) => (
              <Reveal key={c.client} custom={i} variants={fadeUp}>
                <Link to="/case-studies">
                  <motion.div whileHover={{ y:-7 }} className="glass" style={{ overflow:'hidden', cursor:'pointer' }}>
                    <div style={{ position:'relative' }}>
                      <Img src={c.img} alt={c.client} ratio='60%' hoverZoom={false} />
                      <div style={{ position:'absolute', inset:0, background:'linear-gradient(to bottom, transparent 35%, rgba(7,7,7,0.9))' }} />
                      <div style={{ position:'absolute', top:0, left:0, right:0, height:2, background:'linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1E40AF 100%)' }} />
                      <div style={{ position:'absolute', bottom:14, left:16 }}>
                        <span className="syne" style={{ fontSize:9, fontWeight:700, letterSpacing:'0.16em',
                          textTransform:'uppercase', color:'#3B82F6', background:'rgba(7,7,7,0.8)', padding:'4px 9px', borderRadius:1 }}>{c.cat}</span>
                      </div>
                    </div>
                    <div style={{ padding:'20px 22px 26px' }}>
                      <h3 className="syne" style={{ fontSize:16, fontWeight:700, color:'var(--text-pri)', marginBottom:6 }}>{c.client}</h3>
                      <div className="serif" style={{ fontSize:20, color:'#3B82F6', marginBottom:8, fontStyle:'italic' }}>{c.result}</div>
                      <p className="dm" style={{ fontSize:13, color:'var(--text-sec)', lineHeight:1.72 }}>{c.problem}</p>
                    </div>
                  </motion.div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section style={{ background:'linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1E40AF 100%)', padding:'100px 48px', textAlign:'center', position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', inset:0,
          backgroundImage:`linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)`,
          backgroundSize:'70px 70px' }} />
        <div style={{ position:'relative', zIndex:1, maxWidth:640, margin:'0 auto' }}>
          <Reveal>
            <h2 className="serif" style={{ fontSize:'clamp(32px,5vw,68px)', fontWeight:400, color:'#fff', lineHeight:1.1, marginBottom:20 }}>
              Let's Build Your<br /><em>Brand Story.</em>
            </h2>
          </Reveal>
          <Reveal custom={1}>
            <p className="dm" style={{ fontSize:16, color:'rgba(255,255,255,0.75)', lineHeight:1.8, marginBottom:40 }}>
              Ready to shape your narrative? Our team is ready to engineer the communications strategy that will define your next chapter.
            </p>
          </Reveal>
          <Reveal custom={2}>
            <Link to="/contact">
              <motion.button whileHover={{ scale:1.04, background:'rgba(255,255,255,0.95)' }} whileTap={{ scale:0.97 }}
                style={{ background:'#fff', border:'none', cursor:'pointer', color:'#2563EB',
                  fontFamily:'Syne', fontWeight:800, fontSize:12, letterSpacing:'0.18em',
                  textTransform:'uppercase', padding:'16px 48px', borderRadius:2 }}>
                Contact Us →
              </motion.button>
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  )
}

/* ═══════════════════════════════════════════════════════
   PAGE: ABOUT
═══════════════════════════════════════════════════════ */
function AboutPage() {
  return (
    <>
      <PageHero label="About Verve" title="We Don't Just Tell Stories." italic="We Engineer Them."
        subtitle="VERVE is a next-generation PR agency helping brands navigate influence, reputation, and culture across 65+ global markets."
        img="https://images.unsplash.com/photo-1557804506-669a67965ba0?w=1600&h=900&fit=crop&q=85" />

      <section style={{ background:'var(--bg)', padding:'100px 0' }}>
        <div style={{ maxWidth:1200, margin:'0 auto', padding:'0 48px' }} className="mob-pad">
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:80, alignItems:'center' }} className="mob-stack">
            <div>
              <Reveal variants={slideL}><SectionLabel>Our Mission</SectionLabel></Reveal>
              <Reveal variants={slideL} custom={1}>
                <h2 className="serif" style={{ fontSize:'clamp(28px,4vw,52px)', fontWeight:400, lineHeight:1.1, color:'var(--text-pri)', marginBottom:24 }}>
                  Building Trust in a<br /><em className="grad-text">Skeptical World.</em>
                </h2>
              </Reveal>
              <Reveal variants={slideL} custom={2}>
                <p className="dm" style={{ fontSize:15, color:'var(--text-sec)', lineHeight:1.85, marginBottom:16 }}>
                  Founded on the belief that trust is the most valuable currency in business, VERVE has spent over two decades building the systems, relationships, and cultural intelligence needed to move minds at scale.
                </p>
                <p className="dm" style={{ fontSize:15, color:'var(--text-sec)', lineHeight:1.85 }}>
                  We operate at the intersection of strategy, creativity, and data — delivering communications that don't just reach audiences, but resonate with them across every market on earth.
                </p>
              </Reveal>
            </div>
            <Reveal variants={slideR}>
              <div style={{ position:'relative' }}>
                <div style={{ overflow:'hidden', borderRadius:2 }}>
                  <Img src="https://images.unsplash.com/photo-1497366216548-37526070297c?w=720&h=540&fit=crop&q=85" ratio='75%' />
                </div>
                <div style={{ position:'absolute', top:0, left:0, right:0, height:2, background:'linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1E40AF 100%)' }} />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section style={{ background:'var(--bg-deep)', padding:'100px 0' }}>
        <div style={{ maxWidth:1200, margin:'0 auto', padding:'0 48px' }} className="mob-pad">
          <Reveal style={{ textAlign:'center', marginBottom:64 }}>
            <SectionLabel center>Our Values</SectionLabel>
            <h2 className="serif" style={{ fontSize:'clamp(28px,4vw,52px)', fontWeight:400, color:'var(--text-pri)' }}>
              What We Stand For
            </h2>
          </Reveal>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))', gap:20 }} className="mob-stack">
            {[
              { icon:'◈', title:'Trust', desc:'Every strategy we build starts with trust — trust in our clients, trust in the truth, and trust that authentic communication outlasts any campaign.' },
              { icon:'◉', title:'Innovation', desc:'We don\'t follow the playbook. We rewrite it. Our teams are constantly pushing the boundaries of what communications can achieve.' },
              { icon:'◆', title:'Impact', desc:'We measure success in outcomes, not outputs. Real business results, real cultural shifts, real reputational value.' },
              { icon:'◇', title:'Inclusion', desc:'The world is diverse. Our thinking must be too. We champion equity and belonging at every level of our organisation.' },
            ].map((v,i) => (
              <Reveal key={v.title} custom={i} variants={fadeUp}>
                <div className="glass" style={{ padding:'36px 28px', borderRadius:2, height:'100%', position:'relative' }}>
                  <div style={{ position:'absolute', top:0, left:0, right:0, height:2, background:'linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1E40AF 100%)' }} />
                  <div style={{ fontSize:22, color:'#3B82F6', marginBottom:16, marginTop:8 }}>{v.icon}</div>
                  <h3 className="syne" style={{ fontSize:16, fontWeight:700, color:'var(--text-pri)', marginBottom:12 }}>{v.title}</h3>
                  <p className="dm" style={{ fontSize:13, color:'var(--text-sec)', lineHeight:1.8 }}>{v.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section style={{ background:'var(--bg)', padding:'100px 0' }}>
        <div style={{ maxWidth:900, margin:'0 auto', padding:'0 48px' }} className="mob-pad">
          <Reveal style={{ textAlign:'center', marginBottom:64 }}>
            <SectionLabel center>Our Journey</SectionLabel>
            <h2 className="serif" style={{ fontSize:'clamp(28px,4vw,52px)', fontWeight:400, color:'var(--text-pri)' }}>
              Two Decades of Shaping Narratives
            </h2>
          </Reveal>
          {[
            { year:'1997', event:'VERVE founded in London by Sarah Wentworth with a team of three.' },
            { year:'2003', event:'First Trust Barometer published. Immediate global recognition and media coverage.' },
            { year:'2008', event:'Navigated multiple Fortune 500 clients through the Global Financial Crisis — cementing our crisis management reputation.' },
            { year:'2012', event:'Expanded to 20 markets. Opened New York, Dubai, and Singapore offices.' },
            { year:'2017', event:'Launched VERVE Digital — our dedicated digital PR practice for an evolving media landscape.' },
            { year:'2021', event:'Reached 4,000 employees globally. Ranked #1 independent PR agency worldwide.' },
            { year:'2025', event:'Operating across 65+ markets, 4,500 employees, serving 600+ clients with the Trust Barometer in its 28th year.' },
          ].map((t,i) => (
            <Reveal key={t.year} custom={i} variants={slideL}>
              <div style={{ display:'flex', gap:32, marginBottom:32, alignItems:'flex-start' }}>
                <div className="syne" style={{ minWidth:60, fontSize:13, fontWeight:800, color:'#3B82F6' }}>{t.year}</div>
                <div style={{ flex:1, paddingBottom:32, borderBottom:`1px solid var(--border)` }}>
                  <p className="dm" style={{ fontSize:14, color:'var(--text-sec)', lineHeight:1.8 }}>{t.event}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="dei" style={{ background:'linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1E40AF 100%)', padding:'100px 0' }}>
        <div style={{ maxWidth:1200, margin:'0 auto', padding:'0 48px', textAlign:'center' }} className="mob-pad">
          <Reveal>
            <SectionLabel center light>Diversity, Equity & Inclusion</SectionLabel>
            <h2 className="serif" style={{ fontSize:'clamp(28px,4vw,56px)', fontWeight:400, color:'#fff', marginBottom:24, lineHeight:1.1 }}>
              Every Voice. Every Market.<br /><em>Every Perspective.</em>
            </h2>
            <p className="dm" style={{ fontSize:16, color:'rgba(255,255,255,0.75)', maxWidth:600, margin:'0 auto 40px', lineHeight:1.85 }}>
              VERVE's DE&I commitments go beyond policy. We are building a firm that reflects the diversity of the world we communicate for — in our hiring, our leadership, and our work.
            </p>
            <Link to="/contact">
              <motion.button whileHover={{ scale:1.04 }} whileTap={{ scale:0.97 }}
                style={{ background:'#fff', border:'none', cursor:'pointer', color:'#2563EB',
                  fontFamily:'Syne', fontWeight:800, fontSize:11, letterSpacing:'0.18em',
                  textTransform:'uppercase', padding:'14px 40px', borderRadius:2 }}>
                Learn More →
              </motion.button>
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  )
}

/* ═══════════════════════════════════════════════════════
   PAGE: SERVICES
═══════════════════════════════════════════════════════ */
const ALL_SERVICES = [
  { title:'Media Relations',         icon:'📡', sub:'Tier-1 placements that move markets and minds.', desc:'We build and maintain relationships with the journalists, editors, and broadcasters who shape public opinion. From exclusive features in global publications to broadcast appearances, we secure the coverage that defines brands.', img:'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=700&h=420&fit=crop&q=85' },
  { title:'Crisis Management',        icon:'🛡', sub:'Rapid response for reputation-critical moments.', desc:'When a crisis hits, every minute counts. Our 24/7 crisis team is ready to deploy globally — managing media, stakeholders, and narrative simultaneously to protect your brand when it matters most.', img:'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=700&h=420&fit=crop&q=85' },
  { title:'Brand Strategy',           icon:'◈', sub:'Narrative architecture for cultural longevity.', desc:'We build brands from the inside out — defining your purpose, values, and story before translating them into communications that resonate across cultures, channels, and years.', img:'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=700&h=420&fit=crop&q=85' },
  { title:'Influencer PR',            icon:'◉', sub:'Authentic cultural moments at scale.', desc:'We go beyond follower counts. Our influencer strategy is built on cultural relevance, audience trust, and measurable brand equity — connecting your brand to the voices that genuinely move your audience.', img:'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=700&h=420&fit=crop&q=85' },
  { title:'Digital PR',               icon:'⚡', sub:'Earned media in a digital-first world.', desc:'SEO-driven PR, digital content strategies, and online reputation management for brands competing in an always-on, algorithm-driven media environment.', img:'https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?w=700&h=420&fit=crop&q=85' },
  { title:'Corporate Communications', icon:'◆', sub:'Institutional voice. Board-level counsel.', desc:'We advise the world\'s largest organisations on how to communicate with employees, investors, regulators, and the public — crafting messages that build stakeholder trust at every level.', img:'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=700&h=420&fit=crop&q=85' },
  { title:'Executive Communications', icon:'◇', sub:'C-suite personal branding & thought leadership.', desc:'We transform senior executives into industry authorities — through speaking engagements, ghostwritten opinion pieces, media training, and a holistic personal brand strategy.', img:'https://images.unsplash.com/photo-1560472355-536de3962603?w=700&h=420&fit=crop&q=85' },
  { title:'Event PR',                 icon:'★', sub:'Campaigns that turn moments into movements.', desc:'From global product launches to intimate media dinners, we design and execute events that generate earned media, cultural conversation, and lasting brand impressions.', img:'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=700&h=420&fit=crop&q=85' },
  { title:'Reputation Management',    icon:'⬡', sub:'Protect, repair, and elevate your standing.', desc:'We monitor, measure, and actively manage your reputation across all channels — identifying risks before they escalate and building the proactive narratives that fortify your brand.', img:'https://images.unsplash.com/photo-1553877522-43269d4ea984?w=700&h=420&fit=crop&q=85' },
]

function ServicesPage() {
  return (
    <>
      <PageHero label="Our Services" title="Every Dimension of" italic="Communications."
        subtitle="From a single press release to a global multi-market campaign — we have the depth and breadth to meet any brief."
        img="https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=1600&h=900&fit=crop&q=85" />

      <section style={{ background:'var(--bg-deep)', padding:'100px 0' }}>
        <div style={{ maxWidth:1200, margin:'0 auto', padding:'0 48px' }} className="mob-pad">
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(340px,1fr))', gap:20 }} className="mob-stack">
            {ALL_SERVICES.map((s,i) => (
              <Reveal key={s.title} custom={i%3} variants={fadeUp}>
                <motion.div whileHover={{ y:-6 }} className="glass" style={{ overflow:'hidden', height:'100%' }}>
                  <div style={{ position:'relative' }}>
                    <Img src={s.img} alt={s.title} ratio='50%' />
                    <div style={{ position:'absolute', top:0, left:0, right:0, height:2, background:'linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1E40AF 100%)' }} />
                    <div style={{ position:'absolute', inset:0, background:'linear-gradient(to bottom, transparent 50%, rgba(7,7,7,0.8))' }} />
                  </div>
                  <div style={{ padding:'26px 26px 32px' }}>
                    <div style={{ fontSize:20, marginBottom:10 }}>{s.icon}</div>
                    <h3 className="syne" style={{ fontSize:16, fontWeight:700, color:'var(--text-pri)', marginBottom:8 }}>{s.title}</h3>
                    <p className="syne" style={{ fontSize:11, color:'#3B82F6', fontWeight:600, letterSpacing:'0.08em', marginBottom:12 }}>{s.sub}</p>
                    <p className="dm" style={{ fontSize:13, color:'var(--text-sec)', lineHeight:1.8 }}>{s.desc}</p>
                  </div>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section style={{ background:'linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1E40AF 100%)', padding:'80px 48px', textAlign:'center' }}>
        <Reveal>
          <h2 className="serif" style={{ fontSize:'clamp(28px,4vw,52px)', fontWeight:400, color:'#fff', marginBottom:20 }}>
            Ready to Start a Conversation?
          </h2>
          <Link to="/contact">
            <motion.button whileHover={{ scale:1.04, background:'rgba(255,255,255,0.92)' }} whileTap={{ scale:0.97 }}
              style={{ background:'#fff', border:'none', cursor:'pointer', color:'#2563EB',
                fontFamily:'Syne', fontWeight:800, fontSize:12, letterSpacing:'0.18em',
                textTransform:'uppercase', padding:'16px 48px', borderRadius:2 }}>
              Work With Us →
            </motion.button>
          </Link>
        </Reveal>
      </section>
    </>
  )
}

/* ═══════════════════════════════════════════════════════
   PAGE: TEAM
═══════════════════════════════════════════════════════ */
const TEAM = [
  { name:'Sarah Wentworth',   role:'Founder & Global CEO',          img:'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=500&fit=crop&q=85', bio:'Sarah founded VERVE in 1997 with a single belief: that trust is the foundation of every great brand. Today she leads a global firm of 4,500 people across 65 markets.', socials:['in','tw'] },
  { name:'James Okafor',      role:'President, EMEA',               img:'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&h=500&fit=crop&q=85', bio:'James oversees VERVE\'s European, Middle Eastern, and African operations, advising governments, multinationals and some of the world\'s most recognisable brands.', socials:['in'] },
  { name:'Mei Lin Chen',      role:'Chief Strategy Officer',        img:'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&h=500&fit=crop&q=85', bio:'Mei Lin architects VERVE\'s global strategy function, combining cultural intelligence with data-driven insight to build narratives that endure.', socials:['in','tw'] },
  { name:'Daniel Moreau',     role:'President, Americas',           img:'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&h=500&fit=crop&q=85', bio:'Based in New York, Daniel leads VERVE\'s North and South American operations, with particular expertise in financial communications and corporate affairs.', socials:['in'] },
  { name:'Priya Nair',        role:'Global Chief Creative Officer', img:'https://images.unsplash.com/photo-1551836022-deb4988cc6c0?w=400&h=500&fit=crop&q=85', bio:'Priya leads the creative vision for VERVE globally, pushing the boundaries of what communications can look, feel, and sound like in a multimedia world.', socials:['in','tw','ig'] },
  { name:'Ryo Tanaka',        role:'President, Asia Pacific',       img:'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&h=500&fit=crop&q=85', bio:'From Singapore, Ryo oversees VERVE\'s operations across 18 Asia Pacific markets, with a deep specialism in technology and consumer communications.', socials:['in'] },
  { name:'Amara Diallo',      role:'Chief People Officer',          img:'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=400&h=500&fit=crop&q=85', bio:'Amara leads VERVE\'s global talent strategy, DE&I commitments, and the culture that makes VERVE one of the world\'s most sought-after places to work.', socials:['in','tw'] },
  { name:'Marcus Hollenbach', role:'Chief Digital Officer',         img:'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=500&fit=crop&q=85', bio:'Marcus built VERVE\'s digital practice from the ground up, leading a 600-strong team that sits at the intersection of PR, SEO, and social media.', socials:['in','tw'] },
]

function TeamPage() {
  return (
    <>
      <PageHero label="Our Team" title="The Minds Behind" italic="VERVE."
        subtitle="A global collective of strategists, storytellers, and communications experts united by a passion for building trust."
        img="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1600&h=900&fit=crop&q=85" />

      <section style={{ background:'var(--bg-deep)', padding:'100px 0' }}>
        <div style={{ maxWidth:1200, margin:'0 auto', padding:'0 48px' }} className="mob-pad">
          <Reveal style={{ textAlign:'center', marginBottom:64 }}>
            <SectionLabel center>Leadership Team</SectionLabel>
            <h2 className="serif" style={{ fontSize:'clamp(28px,4vw,52px)', fontWeight:400, color:'var(--text-pri)' }}>
              Meet the People Who<br /><em className="grad-text">Shape Global Narratives.</em>
            </h2>
          </Reveal>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))', gap:20 }} className="mob-stack">
            {TEAM.map((m,i) => (
              <Reveal key={m.name} custom={i%4} variants={fadeUp}>
                <motion.div whileHover={{ y:-8 }} className="glass" style={{ overflow:'hidden' }}>
                  <div style={{ position:'relative' }}>
                    <Img src={m.img} alt={m.name} ratio='115%' hoverZoom={false} />
                    <div style={{ position:'absolute', top:0, left:0, right:0, height:2, background:'linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1E40AF 100%)' }} />
                    <div style={{ position:'absolute', bottom:0, left:0, right:0, height:'40%',
                      background:'linear-gradient(to bottom, transparent, rgba(7,7,7,0.9))' }} />
                  </div>
                  <div style={{ padding:'20px 22px 26px' }}>
                    <h3 className="syne" style={{ fontSize:15, fontWeight:700, color:'var(--text-pri)', marginBottom:4 }}>{m.name}</h3>
                    <div className="syne" style={{ fontSize:10, fontWeight:600, color:'#3B82F6', letterSpacing:'0.14em', textTransform:'uppercase', marginBottom:12 }}>{m.role}</div>
                    <p className="dm" style={{ fontSize:12, color:'var(--text-sec)', lineHeight:1.75, marginBottom:16 }}>{m.bio}</p>
                    <div style={{ display:'flex', gap:8 }}>
                      {m.socials.map(s => (
                        <motion.div key={s} whileHover={{ scale:1.15, borderColor:'#3B82F6' }}
                          style={{ width:28, height:28, border:`1px solid var(--border)`, borderRadius:2,
                            display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', transition:'border-color 0.2s' }}>
                          <span className="syne" style={{ fontSize:9, fontWeight:700, color:'var(--text-sec)', letterSpacing:'0.05em' }}>{s}</span>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

/* ═══════════════════════════════════════════════════════
   PAGE: CASE STUDIES
═══════════════════════════════════════════════════════ */
const CASES = [
  { client:'Luminary Fashion',  cat:'Luxury & Fashion', metric:'6 Month Campaign',   result:'+380% Brand Mentions', problem:'Heritage brand losing relevance with Gen Z audiences globally.', strategy:'Repositioned as a cultural authority through editorial partnerships, micro-influencer curation and a targeted digital-first media strategy.', img:'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=700&h=440&fit=crop&q=85' },
  { client:'Axiom Capital',     cat:'Financial Services', metric:'48-Hour Campaign', result:'$3.1B Valuation Story', problem:'Series D announcement needed to cut through in a crowded funding cycle.', strategy:'Orchestrated a simultaneous global media campaign across 26 markets with coordinated tier-1 exclusives.', img:'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=700&h=440&fit=crop&q=85' },
  { client:'Selene Biotech',    cat:'Healthcare', metric:'3 Month Campaign',          result:'+620% Media Impressions', problem:'Complex biotech innovation inaccessible to mainstream media and investors.', strategy:'Translated science into human-first narratives across print, broadcast, and digital channels in 14 markets.', img:'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=700&h=440&fit=crop&q=85' },
  { client:'NOVA Electric',     cat:'Clean Energy', metric:'Global Launch',           result:'1.2B Earned Media Reach', problem:'Launching a premium EV brand into the most competitive automotive category in history.', strategy:'Positioned the brand against a cultural movement, not a product category — generating earned coverage that no paid campaign could replicate.', img:'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=700&h=440&fit=crop&q=85' },
  { client:'Haus Noir',         cat:'Beauty', metric:'Annual Retainer',               result:'14 Vogue International Features', problem:'Zero editorial presence in key global fashion publications.', strategy:'Developed a 12-month editorial calendar and placed the brand across 7 international Vogue editions through cultivated editor relationships.', img:'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=700&h=440&fit=crop&q=85' },
  { client:'OmniRobotics',      cat:'Deep Tech', metric:'Emergency Response',         result:'Crisis Resolved in 52hrs', problem:'Technical safety incident threatening £900M in market capitalisation and global brand trust.', strategy:'24/7 rapid crisis communications preserved trust across media, investors, regulators and the public simultaneously.', img:'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=700&h=440&fit=crop&q=85' },
]

function CaseStudiesPage() {
  const [active, setActive] = useState(null)
  return (
    <>
      <PageHero label="Case Studies" title="Results That" italic="Define Categories."
        subtitle="Real work. Real results. See how VERVE has shaped narratives for the world's most ambitious organisations."
        img="https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=1600&h=900&fit=crop&q=85" />

      <section style={{ background:'var(--bg)', padding:'100px 0' }}>
        <div style={{ maxWidth:1200, margin:'0 auto', padding:'0 48px' }} className="mob-pad">
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(340px,1fr))', gap:20 }} className="mob-stack">
            {CASES.map((c,i) => (
              <Reveal key={c.client} custom={i} variants={fadeUp}>
                <motion.div onHoverStart={() => setActive(i)} onHoverEnd={() => setActive(null)}
                  whileHover={{ y:-7 }} className="glass"
                  style={{ cursor:'pointer', overflow:'hidden', position:'relative' }}>
                  <div style={{ position:'relative' }}>
                    <Img src={c.img} alt={c.client} ratio='56%' hoverZoom={false} />
                    <div style={{ position:'absolute', inset:0, background:'linear-gradient(to bottom, transparent 35%, rgba(7,7,7,0.9) 100%)' }} />
                    <div style={{ position:'absolute', top:0, left:0, right:0, height:2, background:'linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1E40AF 100%)' }} />
                    <div style={{ position:'absolute', bottom:14, left:16 }}>
                      <span className="syne" style={{ fontSize:9, fontWeight:700, letterSpacing:'0.16em',
                        textTransform:'uppercase', color:'#3B82F6',
                        background:'rgba(7,7,7,0.8)', padding:'4px 9px', borderRadius:1 }}>{c.cat}</span>
                    </div>
                  </div>
                  <div style={{ padding:'22px 24px 28px' }}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:10 }}>
                      <h3 className="syne" style={{ fontSize:16, fontWeight:700, color:'var(--text-pri)' }}>{c.client}</h3>
                      <span className="syne" style={{ fontSize:9, fontWeight:600, color:'var(--text-sec)', letterSpacing:'0.1em' }}>{c.metric}</span>
                    </div>
                    <AnimatePresence mode="wait">
                      {active !== i ? (
                        <motion.div key="r" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}>
                          <div className="serif" style={{ fontSize:20, fontWeight:400, color:'#3B82F6', marginBottom:8, fontStyle:'italic' }}>{c.result}</div>
                          <p className="dm" style={{ fontSize:13, color:'var(--text-sec)', lineHeight:1.72 }}>{c.problem}</p>
                        </motion.div>
                      ) : (
                        <motion.div key="s" initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-10 }}>
                          <div className="syne" style={{ fontSize:9, fontWeight:700, color:'#3B82F6', letterSpacing:'0.18em', textTransform:'uppercase', marginBottom:8 }}>Strategy</div>
                          <p className="dm" style={{ fontSize:13, color:'var(--text-pri)', lineHeight:1.75 }}>{c.strategy}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

/* ═══════════════════════════════════════════════════════
   PAGE: MEDIA COVERAGE
═══════════════════════════════════════════════════════ */
const COVERAGE = [
  { outlet:'Forbes', category:'Business', headline:'How VERVE Became the Go-To Agency for Global Brand Crises', img:'https://images.unsplash.com/photo-1444427169197-de497742b62d?w=600&h=380&fit=crop&q=85' },
  { outlet:'BBC News', category:'Technology', headline:'The PR Agency That\'s Changing How Tech Companies Talk', img:'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=600&h=380&fit=crop&q=85' },
  { outlet:'Bloomberg', category:'Finance', headline:'Trust, Reputation and Returns: The VERVE Effect', img:'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=600&h=380&fit=crop&q=85' },
  { outlet:'Financial Times', category:'Strategy', headline:'Inside VERVE\'s Model for Managing Global Corporate Reputation', img:'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&h=380&fit=crop&q=85' },
  { outlet:'CNBC', category:'Markets', headline:'Why the World\'s Biggest IPOs Trust VERVE', img:'https://images.unsplash.com/photo-1560472355-536de3962603?w=600&h=380&fit=crop&q=85' },
  { outlet:'Wired', category:'Innovation', headline:'The Future of PR: Data, AI and the Human Touch', img:'https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?w=600&h=380&fit=crop&q=85' },
]

function MediaCoveragePage() {
  return (
    <>
      <PageHero label="In The Media" title="VERVE In" italic="The Press."
        subtitle="Selected coverage of VERVE Communications from the world's leading business and media publications."
        img="https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=1600&h=900&fit=crop&q=85" />

      <section style={{ background:'var(--bg-deep)', padding:'80px 0', borderBottom:`1px solid var(--border)` }}>
        <div style={{ maxWidth:1100, margin:'0 auto', padding:'0 48px' }} className="mob-pad">
          <Reveal style={{ textAlign:'center', marginBottom:48 }}>
            <SectionLabel center>Featured In</SectionLabel>
          </Reveal>
          <div style={{ display:'flex', flexWrap:'wrap', justifyContent:'center', gap:16 }}>
            {['Forbes','BBC','Bloomberg','Financial Times','CNBC','Reuters','The Guardian','Wired','TIME','Fast Company','Harvard Business Review','The Economist'].map((outlet,i) => (
              <Reveal key={outlet} custom={i%4} variants={scaleIn}>
                <motion.div whileHover={{ borderColor:'#3B82F6', scale:1.04 }}
                  className="glass" style={{ padding:'18px 28px', cursor:'default', transition:'border-color 0.2s' }}>
                  <span className="syne" style={{ fontSize:13, fontWeight:700, letterSpacing:'0.12em', color:'var(--text-sec)' }}>{outlet}</span>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section style={{ background:'var(--bg)', padding:'100px 0' }}>
        <div style={{ maxWidth:1200, margin:'0 auto', padding:'0 48px' }} className="mob-pad">
          <Reveal style={{ marginBottom:56 }}>
            <SectionLabel>Recent Coverage</SectionLabel>
            <h2 className="serif" style={{ fontSize:'clamp(28px,4vw,52px)', fontWeight:400, color:'var(--text-pri)' }}>
              What the Press<br /><em className="grad-text">Says About Us.</em>
            </h2>
          </Reveal>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(340px,1fr))', gap:20 }} className="mob-stack">
            {COVERAGE.map((c,i) => (
              <Reveal key={c.outlet} custom={i%3} variants={fadeUp}>
                <motion.div whileHover={{ y:-6 }} className="glass" style={{ overflow:'hidden', cursor:'pointer' }}>
                  <div style={{ position:'relative' }}>
                    <Img src={c.img} alt={c.outlet} ratio='52%' />
                    <div style={{ position:'absolute', top:0, left:0, right:0, height:2, background:'linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1E40AF 100%)' }} />
                    <div style={{ position:'absolute', top:14, left:14 }}>
                      <span className="syne" style={{ fontSize:9, fontWeight:700, letterSpacing:'0.16em',
                        textTransform:'uppercase', color:'#3B82F6', background:'rgba(7,7,7,0.85)', padding:'4px 9px', borderRadius:1 }}>{c.category}</span>
                    </div>
                  </div>
                  <div style={{ padding:'20px 22px 26px' }}>
                    <div className="syne" style={{ fontSize:10, fontWeight:700, letterSpacing:'0.18em', color:'#3B82F6', textTransform:'uppercase', marginBottom:10 }}>{c.outlet}</div>
                    <h3 className="syne" style={{ fontSize:14, fontWeight:700, color:'var(--text-pri)', lineHeight:1.5, marginBottom:14 }}>{c.headline}</h3>
                    <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                      <span className="syne" style={{ fontSize:11, color:'#3B82F6', fontWeight:700, letterSpacing:'0.1em' }}>Read Article</span>
                      <span style={{ color:'#3B82F6' }}>→</span>
                    </div>
                  </div>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

/* ═══════════════════════════════════════════════════════
   PAGE: BLOG
═══════════════════════════════════════════════════════ */
const ARTICLES = [
  { title:'The New Rules of Crisis Communications in the Age of Generative AI', date:'Mar 2025', cat:'Crisis', read:'8 min', img:'https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?w=700&h=440&fit=crop&q=85', excerpt:'How real-time monitoring, AI detection and rapid response protocols are transforming brand crisis management.' },
  { title:'Why Earned Media Outperforms Paid for Premium Brands in 2025', date:'Feb 2025', cat:'Media Strategy', read:'6 min', img:'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=700&h=440&fit=crop&q=85', excerpt:'Despite the rise of performance marketing, earned media continues to deliver the highest ROI for luxury and premium brands.' },
  { title:'Building Narrative Architecture That Endures', date:'Jan 2025', cat:'Brand Strategy', read:'10 min', img:'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=700&h=440&fit=crop&q=85', excerpt:'Great brands are built on stories, not products. How to construct a narrative architecture that outlasts market cycles.' },
  { title:'Influencer PR Is Dead. Long Live Influencer PR.', date:'Dec 2024', cat:'Influencer', read:'7 min', img:'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=700&h=440&fit=crop&q=85', excerpt:'The era of follower-count metrics is over. Here is how to measure what actually drives brand equity.' },
  { title:'How We Secured 14 International Vogue Features in 12 Months', date:'Nov 2024', cat:'Case Study', read:'9 min', img:'https://images.unsplash.com/photo-1541101767792-f9b2b1c4f127?w=700&h=440&fit=crop&q=85', excerpt:'An inside look at the editorial strategy that made Haus Noir a fixture in global fashion media.' },
  { title:'The Trust Dividend: What High-Trust Brands Do Differently', date:'Oct 2024', cat:'Research', read:'12 min', img:'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=700&h=440&fit=crop&q=85', excerpt:'New data from the VERVE Trust Institute reveals the measurable commercial advantage of sustained brand trust.' },
  { title:'Navigating Political Risk in Global Communications', date:'Sep 2024', cat:'PR Strategy', read:'8 min', img:'https://images.unsplash.com/photo-1559523161-0fc0d8b814f0?w=700&h=440&fit=crop&q=85', excerpt:'As geopolitical tensions rise, how do global brands communicate authentically without taking sides?' },
  { title:'The Second Golden Age of Earned Media', date:'Aug 2024', cat:'Media Trends', read:'6 min', img:'https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?w=700&h=440&fit=crop&q=85', excerpt:'Consumer trust in advertising has collapsed. Here\'s why editorial credibility has never been more valuable.' },
]

function BlogPage() {
  const [filter, setFilter] = useState('All')
  const cats = ['All','PR Strategy','Media Strategy','Crisis','Brand Strategy','Influencer','Research','Media Trends']
  const filtered = filter==='All' ? ARTICLES : ARTICLES.filter(a => a.cat===filter)

  return (
    <>
      <PageHero label="Blog & Insights" title="Intelligence for" italic="Communications Leaders."
        subtitle="Perspectives, research and commentary from VERVE's global leadership and strategy teams."
        img="https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=1600&h=900&fit=crop&q=85" />

      <section style={{ background:'var(--bg-deep)', padding:'100px 0' }}>
        <div style={{ maxWidth:1200, margin:'0 auto', padding:'0 48px' }} className="mob-pad">
          <Reveal style={{ marginBottom:48 }}>
            <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
              {cats.map(c => (
                <motion.button key={c} onClick={() => setFilter(c)}
                  whileHover={{ scale:1.04 }} whileTap={{ scale:0.97 }}
                  style={{ background: filter===c ? 'linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1E40AF 100%)' : 'transparent',
                    border:`1px solid ${filter===c ? 'transparent' : 'var(--border)'}`,
                    cursor:'pointer', color: filter===c ? '#fff' : 'var(--text-sec)',
                    fontFamily:'Syne', fontWeight:700, fontSize:10, letterSpacing:'0.16em',
                    textTransform:'uppercase', padding:'8px 18px', borderRadius:2, transition:'all 0.2s' }}>
                  {c}
                </motion.button>
              ))}
            </div>
          </Reveal>

          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(340px,1fr))', gap:20 }} className="mob-stack">
            {filtered.map((a,i) => (
              <Reveal key={a.title} custom={i%3} variants={fadeUp}>
                <motion.div whileHover={{ y:-6 }} className="glass"
                  style={{ overflow:'hidden', cursor:'pointer', display:'flex', flexDirection:'column' }}>
                  <div style={{ position:'relative' }}>
                    <Img src={a.img} alt={a.title} ratio='52%' />
                    <div style={{ position:'absolute', top:0, left:0, right:0, height:2, background:'linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1E40AF 100%)' }} />
                    <div style={{ position:'absolute', top:14, left:14 }}>
                      <span className="syne" style={{ fontSize:9, fontWeight:700, letterSpacing:'0.16em',
                        textTransform:'uppercase', color:'#3B82F6', background:'rgba(7,7,7,0.85)', padding:'4px 9px', borderRadius:1 }}>{a.cat}</span>
                    </div>
                  </div>
                  <div style={{ padding:'20px 22px 24px', flex:1, display:'flex', flexDirection:'column' }}>
                    <div style={{ display:'flex', gap:10, marginBottom:10 }}>
                      <span className="dm" style={{ fontSize:11, color:'var(--text-sec)' }}>{a.date}</span>
                      <span style={{ fontSize:11, color:'var(--text-sec)' }}>·</span>
                      <span className="dm" style={{ fontSize:11, color:'var(--text-sec)' }}>{a.read} read</span>
                    </div>
                    <h3 className="syne" style={{ fontSize:14, fontWeight:700, color:'var(--text-pri)',
                      lineHeight:1.5, marginBottom:10, flex:1 }}>{a.title}</h3>
                    <p className="dm" style={{ fontSize:13, color:'var(--text-sec)', lineHeight:1.7 }}>{a.excerpt}</p>
                    <div style={{ marginTop:14, display:'flex', alignItems:'center', gap:6 }}>
                      <span className="syne" style={{ fontSize:11, color:'#3B82F6', fontWeight:700, letterSpacing:'0.1em' }}>Read More</span>
                      <span style={{ color:'#3B82F6', fontSize:11 }}>→</span>
                    </div>
                  </div>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

/* ═══════════════════════════════════════════════════════
   PAGE: CAREERS
═══════════════════════════════════════════════════════ */
const JOBS = [
  { title:'Senior Account Director – Technology', dept:'Client Services', loc:'London / Remote', type:'Full-Time' },
  { title:'Associate Director – Crisis Communications', dept:'Crisis Practice', loc:'New York', type:'Full-Time' },
  { title:'Digital PR Strategist', dept:'Digital PR', loc:'Singapore / Remote', type:'Full-Time' },
  { title:'Executive Communications Manager', dept:'Corporate Affairs', loc:'Dubai', type:'Full-Time' },
  { title:'Junior Account Executive', dept:'Graduate Programme', loc:'London', type:'Full-Time' },
  { title:'Senior Copywriter & Content Strategist', dept:'Creative Studio', loc:'Remote', type:'Full-Time' },
  { title:'Data & Insights Analyst', dept:'Strategy', loc:'New York / London', type:'Full-Time' },
  { title:'Head of Media Relations – APAC', dept:'Media', loc:'Tokyo', type:'Full-Time' },
]

function CareersPage() {
  return (
    <>
      <PageHero label="Careers at VERVE" title="Shape the Future of" italic="Communications."
        subtitle="VERVE is where the world's most talented communicators come to do the best work of their lives."
        img="https://images.unsplash.com/photo-1552664730-d307ca884978?w=1600&h=900&fit=crop&q=85" />

      <section style={{ background:'var(--bg)', padding:'100px 0' }}>
        <div style={{ maxWidth:1200, margin:'0 auto', padding:'0 48px' }} className="mob-pad">
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:80, alignItems:'center' }} className="mob-stack">
            <div>
              <Reveal variants={slideL}><SectionLabel>Life at VERVE</SectionLabel></Reveal>
              <Reveal variants={slideL} custom={1}>
                <h2 className="serif" style={{ fontSize:'clamp(28px,4vw,52px)', fontWeight:400, lineHeight:1.1, color:'var(--text-pri)', marginBottom:24 }}>
                  A Career Without<br /><em className="grad-text">Borders.</em>
                </h2>
              </Reveal>
              <Reveal variants={slideL} custom={2}>
                <p className="dm" style={{ fontSize:15, color:'var(--text-sec)', lineHeight:1.85, marginBottom:16 }}>
                  At VERVE, you'll work alongside some of the world's best communicators — on briefs that challenge you, markets that surprise you, and clients who change the world.
                </p>
                <p className="dm" style={{ fontSize:15, color:'var(--text-sec)', lineHeight:1.85 }}>
                  With offices in 65+ markets and a culture built around trust, inclusion, and ambition, VERVE gives you a truly global canvas to build your career.
                </p>
              </Reveal>
            </div>
            <Reveal variants={slideR}>
              <div style={{ overflow:'hidden', borderRadius:2, position:'relative' }}>
                <Img src="https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=720&h=520&fit=crop&q=85" ratio='72%' />
                <div style={{ position:'absolute', top:0, left:0, right:0, height:2, background:'linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1E40AF 100%)' }} />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section style={{ background:'var(--bg-deep)', padding:'80px 0' }}>
        <div style={{ maxWidth:1200, margin:'0 auto', padding:'0 48px' }} className="mob-pad">
          <Reveal style={{ textAlign:'center', marginBottom:56 }}>
            <SectionLabel center>Benefits</SectionLabel>
            <h2 className="serif" style={{ fontSize:'clamp(24px,3.5vw,44px)', fontWeight:400, color:'var(--text-pri)' }}>
              What We Offer
            </h2>
          </Reveal>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:14 }} className="mob-stack">
            {[
              ['🌍','Global Mobility','Transfer to any of our 65+ offices worldwide'],
              ['💡','Learning & Dev','£3,000 annual learning budget per employee'],
              ['⚖️','Work/Life Balance','Flexible and hybrid working globally'],
              ['🏥','Healthcare','Premium medical, dental & mental health cover'],
              ['🎂','Extra Days Off','Your birthday off plus local public holidays'],
              ['📈','Equity','Long-service equity programme for senior staff'],
            ].map(([icon,title,desc],i) => (
              <Reveal key={title} custom={i%3} variants={fadeUp}>
                <div className="glass" style={{ padding:'26px 22px', borderRadius:2, position:'relative' }}>
                  <div style={{ position:'absolute', top:0, left:0, right:0, height:2, background:'linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1E40AF 100%)' }} />
                  <div style={{ fontSize:24, marginBottom:12, marginTop:8 }}>{icon}</div>
                  <h3 className="syne" style={{ fontSize:13, fontWeight:700, color:'var(--text-pri)', marginBottom:8 }}>{title}</h3>
                  <p className="dm" style={{ fontSize:12, color:'var(--text-sec)', lineHeight:1.75 }}>{desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section style={{ background:'var(--bg)', padding:'100px 0' }}>
        <div style={{ maxWidth:1000, margin:'0 auto', padding:'0 48px' }} className="mob-pad">
          <Reveal style={{ marginBottom:48 }}>
            <SectionLabel>Open Roles</SectionLabel>
            <h2 className="serif" style={{ fontSize:'clamp(24px,3.5vw,44px)', fontWeight:400, color:'var(--text-pri)' }}>
              Current Opportunities
            </h2>
          </Reveal>
          {JOBS.map((j,i) => (
            <Reveal key={j.title} custom={i} variants={slideL}>
              <motion.div whileHover={{ x:6, borderColor:'#3B82F6' }}
                style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:12,
                  padding:'22px 24px', border:`1px solid var(--border)`, marginBottom:8,
                  cursor:'pointer', transition:'border-color 0.2s, transform 0.2s', borderRadius:2 }}>
                <div>
                  <h3 className="syne" style={{ fontSize:14, fontWeight:700, color:'var(--text-pri)', marginBottom:6 }}>{j.title}</h3>
                  <div style={{ display:'flex', gap:16 }}>
                    <span className="dm" style={{ fontSize:12, color:'var(--text-sec)' }}>{j.dept}</span>
                    <span className="dm" style={{ fontSize:12, color:'var(--text-sec)' }}>·</span>
                    <span className="dm" style={{ fontSize:12, color:'var(--text-sec)' }}>{j.loc}</span>
                  </div>
                </div>
                <div style={{ display:'flex', gap:10, alignItems:'center' }}>
                  <span className="syne" style={{ fontSize:9, fontWeight:700, letterSpacing:'0.16em',
                    textTransform:'uppercase', padding:'4px 10px', border:`1px solid var(--border)`, color:'#3B82F6', borderRadius:1 }}>{j.type}</span>
                  <span style={{ color:'#3B82F6' }}>→</span>
                </div>
              </motion.div>
            </Reveal>
          ))}
          <Reveal style={{ marginTop:40, textAlign:'center' }}>
            <p className="dm" style={{ fontSize:14, color:'var(--text-sec)', marginBottom:24 }}>Don't see your perfect role? We'd love to hear from you.</p>
            <Link to="/contact">
              <motion.button whileHover={{ scale:1.03, boxShadow:'0 0 30px rgba(59,130,246,0.22)' }} whileTap={{ scale:0.97 }}
                style={{ background:'linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1E40AF 100%)', border:'none', cursor:'pointer', color:'#fff',
                  fontFamily:'Syne', fontWeight:700, fontSize:11, letterSpacing:'0.18em',
                  textTransform:'uppercase', padding:'14px 36px', borderRadius:2 }}>
                Send Speculative Application
              </motion.button>
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  )
}

/* ═══════════════════════════════════════════════════════
   PAGE: CONTACT
═══════════════════════════════════════════════════════ */
const CONTACT_TABS = [
  { id: 'hire', label: 'I Want to Hire VERVE', icon: '◈' },
  { id: 'careers', label: 'I Want to Work for VERVE', icon: '◉' },
  { id: 'media', label: 'I Have a Media Inquiry', icon: '◆' },
]

function ContactPage() {
  const [open, setOpen] = useState('hire')
  return (
    <>
      <PageHero label="Contact" title="Get In" italic="Touch."
        subtitle="Have a question or want to work with us? We'll connect you with the right team."
        img="https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=1600&h=900&fit=crop&q=85" />

      <section style={{ background:'var(--bg)', padding:'100px 0' }}>
        <div style={{ maxWidth:1000, margin:'0 auto', padding:'0 48px' }} className="mob-pad">
          <Reveal style={{ marginBottom:32 }}>
            <div style={{ display:'flex', gap:2, flexWrap:'wrap' }}>
              {CONTACT_TABS.map(tab => (
                <motion.button key={tab.id}
                  onClick={() => setOpen(tab.id)}
                  whileHover={{ scale:1.02 }}
                  style={{
                    background: open===tab.id ? 'linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1E40AF 100%)' : 'transparent',
                    border:`1px solid ${open===tab.id ? 'transparent' : 'var(--border)'}`,
                    cursor:'pointer', color: open===tab.id ? '#fff' : 'var(--text-sec)',
                    fontFamily:'Syne', fontWeight:700, fontSize:11, letterSpacing:'0.12em',
                    textTransform:'uppercase', padding:'12px 24px', borderRadius:2,
                    display:'flex', alignItems:'center', gap:10, transition:'all 0.2s'
                  }}>
                  <span style={{ fontSize:14 }}>{tab.icon}</span>
                  {tab.label}
                </motion.button>
              ))}
            </div>
          </Reveal>

          <AnimatePresence mode="wait">
            <Reveal key={open} custom={0} variants={fadeUp}>
              <div style={{ background:'var(--glass-bg)', border:`1px solid var(--border)`,
                borderRadius:2, padding:'32px', position:'relative' }}>
                <div style={{ position:'absolute', top:0, left:0, right:0, height:2, background:'linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1E40AF 100%)' }} />
                <ContactForm type={open} />
              </div>
            </Reveal>
          </AnimatePresence>

          <Reveal variants={fadeUp} style={{ marginTop:80 }}>
            <div style={{ textAlign:'center' }}>
              <SectionLabel center>Global Offices</SectionLabel>
              <div style={{ display:'flex', flexWrap:'wrap', gap:0, justifyContent:'center' }}>
                {['New York','London','Paris','Dubai','Singapore','Tokyo','Mumbai','Sydney','Toronto','São Paulo','Berlin','Cape Town'].map((city,i,arr) => (
                  <span key={city} className="dm" style={{ fontSize:13, color:'var(--text-sec)' }}>
                    {city}{i < arr.length-1 ? <span style={{ color:'rgba(59,130,246,0.5)', margin:'0 10px' }}>·</span> : ''}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}

/* ═══════════════════════════════════════════════════════
   FOOTER
═══════════════════════════════════════════════════════ */
function Footer() {
  return (
    <footer style={{ background:'var(--bg-deep)', borderTop:`1px solid var(--border)`, padding:'64px 48px 32px' }}>
      <div style={{ maxWidth:1200, margin:'0 auto' }}>
        <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr 1fr 1fr', gap:48, marginBottom:56 }} className="mob-stack">
          <div>
            <Link to="/" style={{ display:'flex', alignItems:'center', gap:10, marginBottom:20, textDecoration:'none' }}>
              <div style={{ width:32, height:32, background:'linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1E40AF 100%)', display:'flex', alignItems:'center', justifyContent:'center',
                clipPath:'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' }}>
                <span className="syne" style={{ color:'#fff', fontWeight:800, fontSize:12 }}>V</span>
              </div>
              <div>
                <span className="syne" style={{ fontSize:20, fontWeight:800, letterSpacing:'0.18em', color:'var(--text-pri)', display:'block', lineHeight:1 }}>VERVE</span>
                <span className="dm" style={{ fontSize:8, color:'#3B82F6', fontWeight:500, letterSpacing:'0.32em', textTransform:'uppercase', display:'block', lineHeight:1, marginTop:2 }}>Communications</span>
              </div>
            </Link>
            <p className="dm" style={{ fontSize:13, color:'var(--text-sec)', lineHeight:1.8, maxWidth:280, marginBottom:24 }}>
              VERVE shapes how the world sees what matters. Serving the world's most ambitious brands, institutions, and leaders since 1997.
            </p>
            <div style={{ display:'flex', gap:10 }}>
              {['in','tw','ig','yt'].map(s => (
                <motion.div key={s} whileHover={{ scale:1.12, borderColor:'#3B82F6' }}
                  style={{ width:32, height:32, border:`1px solid var(--border)`, borderRadius:2,
                    display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', transition:'border-color 0.2s' }}>
                  <span className="syne" style={{ fontSize:9, fontWeight:700, color:'var(--text-sec)' }}>{s}</span>
                </motion.div>
              ))}
            </div>
          </div>
          {[
            { title:'Company', links:[{l:'About',p:'/about'},{l:'Our Team',p:'/team'},{l:'Careers',p:'/careers'},{l:'News',p:'/blog'},{l:'Contact',p:'/contact'}] },
            { title:'Services', links:[{l:'Media Relations',p:'/services'},{l:'Crisis Management',p:'/services'},{l:'Brand Strategy',p:'/services'},{l:'Executive Comms',p:'/services'},{l:'Digital PR',p:'/services'}] },
            { title:'Resources', links:[{l:'Case Studies',p:'/case-studies'},{l:'Blog & Insights',p:'/blog'},{l:'Media Coverage',p:'/media-coverage'},{l:'Trust Barometer',p:'/about'},{l:'Work With Us',p:'/contact'}] },
          ].map(col => (
            <div key={col.title}>
              <div className="syne" style={{ fontSize:10, fontWeight:700, letterSpacing:'0.26em',
                color:'#3B82F6', textTransform:'uppercase', marginBottom:20 }}>{col.title}</div>
              {col.links.map(l => (
                <div key={l.l} style={{ marginBottom:10 }}>
                  <Link to={l.p}>
                    <motion.span whileHover={{ color:'var(--text-pri)', x:4 }} className="dm"
                      style={{ fontSize:13, color:'var(--text-sec)', cursor:'pointer', transition:'color 0.2s', display:'inline-block' }}>{l.l}</motion.span>
                  </Link>
                </div>
              ))}
            </div>
          ))}
        </div>
        <div style={{ borderTop:`1px solid rgba(255,255,255,0.05)`, paddingTop:24,
          display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:14 }}>
          <span className="dm" style={{ fontSize:12, color:'var(--text-sec)', opacity:0.5 }}>© 2025 VERVE Communications. All rights reserved.</span>
          <div style={{ display:'flex', gap:24 }}>
            {['Privacy Policy','Terms of Service','Cookie Policy','Accessibility'].map(l => (
              <span key={l} className="dm" style={{ fontSize:12, color:'var(--text-sec)', opacity:0.4, cursor:'pointer' }}>{l}</span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}

/* ═══════════════════════════════════════════════════════
   APP ROOT
═══════════════════════════════════════════════════════ */
function AppInner() {
  useLenis()

  // Apply saved theme on first mount (before Navbar renders)
  useEffect(() => {
    const saved = localStorage.getItem('verve-theme') || 'dark'
    applyThemeToBody(saved)
  }, [])

  return (
    <>
      <GlobalStyle />
      <Navbar />
      <main>
        <Routes>
          <Route path="/"               element={<HomePage />} />
          <Route path="/about"          element={<AboutPage />} />
          <Route path="/services"       element={<ServicesPage />} />
          <Route path="/team"           element={<TeamPage />} />
          <Route path="/case-studies"   element={<CaseStudiesPage />} />
          <Route path="/media-coverage" element={<MediaCoveragePage />} />
          <Route path="/blog"           element={<BlogPage />} />
          <Route path="/careers"        element={<CareersPage />} />
          <Route path="/contact"        element={<ContactPage />} />
          <Route path="/about/:slug"    element={<DynamicPage category="About" />} />
          <Route path="/services/:slug" element={<DynamicPage category="Services" />} />
          <Route path="/case-studies/:slug" element={<DynamicPage category="Case Studies" />} />
          <Route path="/newsroom/:slug" element={<DynamicPage category="Newsroom" />} />
          <Route path="/careers/:slug"  element={<DynamicPage category="Join Us" />} />
          <Route path="*"               element={<HomePage />} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <AppInner />
    </BrowserRouter>
  )
}
