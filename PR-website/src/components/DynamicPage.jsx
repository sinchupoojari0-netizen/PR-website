import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, useInView, useScroll, useTransform } from 'framer-motion'

/* ─── DESIGN TOKENS ─────────────────────────────────────── */
const C = {
  bg:        '#0A0A0A',
  bgDeep:    '#050505',
  bgCard:    '#111111',
  blue:      '#2563EB',
  blueDeep:  '#1E40AF',
  blueBright:'#3B82F6',
  silver:    '#C8C8C8',
  textPri:   '#F5F5F5',
  textSec:   '#9CA3AF',
  accent:    '#3B82F6',
  white:     '#FFFFFF',
  border:    'rgba(255,255,255,0.08)',
  borderMd:  'rgba(255,255,255,0.18)',
  grad:      'linear-gradient(135deg, #3B82F6 0%, #2563EB 50%, #1E40AF 100%)',
  gradSilver:'linear-gradient(135deg, #F5F5F5 0%, #D4D4D4 50%, #A3A3A3 100%)',
  glow:      '0 0 60px rgba(59,130,246,0.3), 0 0 120px rgba(37,99,235,0.4)',
  glowSm:    '0 0 30px rgba(59,130,246,0.22)',
}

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

/* ─── IMG ────────────────────────────────────────────── */
function Img({ src, alt='', ratio='56.25%', hoverZoom=true }) {
  return (
    <div style={{ position:'relative', width:'100%', paddingBottom:ratio, overflow:'hidden' }}>
      <motion.img src={src} alt={alt} loading="lazy"
        whileHover={hoverZoom ? { scale:1.05 } : {}}
        transition={{ duration:0.65 }}
        style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover' }}
      />
    </div>
  )
}

/* ─── CONTENT DATA ───────────────────────────────────── */
const contentData = {
  // ABOUT SECTION
  'about-verve': {
    title: 'About Verve',
    description: 'VERVE is a next-generation PR agency helping brands navigate influence, reputation, and culture across 65+ global markets.',
    image: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=1600&h=900&fit=crop&q=85',
    sections: [
      {
        title: 'Our Mission',
        content: 'Founded on the belief that trust is the most valuable currency in business, VERVE has spent over two decades building the systems, relationships, and cultural intelligence needed to move minds at scale.',
        type: 'text'
      },
      {
        title: 'Global Reach',
        content: 'Operating across 65+ markets with 4,500 employees, we bring local expertise with global perspective to every brief.',
        type: 'stats',
        stats: [
          { label: 'Global Offices', value: '65+' },
          { label: 'Employees', value: '4,500+' },
          { label: 'Clients Served', value: '600+' },
          { label: 'Markets Covered', value: '100%' }
        ]
      }
    ]
  },
  'leadership': {
    title: 'Leadership Team',
    description: 'Meet the people who shape global narratives and drive our agency\'s vision forward.',
    image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1600&h=900&fit=crop&q=85',
    sections: [
      {
        title: 'Visionary Leadership',
        content: 'Our leadership team combines decades of industry experience with innovative thinking to guide clients through complex communications challenges.',
        type: 'text'
      },
      {
        title: 'Global Perspective',
        content: 'With leaders across 6 continents, we bring diverse perspectives and local market expertise to every strategy.',
        type: 'text'
      }
    ]
  },
  'diversity-and-inclusion': {
    title: 'Diversity & Inclusion',
    description: 'Building a firm that reflects the diversity of the world we communicate for.',
    image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1600&h=900&fit=crop&q=85',
    sections: [
      {
        title: 'Our Commitment',
        content: 'We champion equity and belonging at every level of our organisation, believing that diverse perspectives drive better communications.',
        type: 'text'
      },
      {
        title: 'Inclusive Culture',
        content: 'From hiring practices to client work, we ensure every voice is heard and valued.',
        type: 'text'
      }
    ]
  },
  'climate-commitments': {
    title: 'Climate Commitments',
    description: 'Sustainability is at the heart of our operations and client strategies.',
    image: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=1600&h=900&fit=crop&q=85',
    sections: [
      {
        title: 'Carbon Neutral',
        content: 'We are committed to achieving carbon neutrality across all our operations by 2030.',
        type: 'text'
      },
      {
        title: 'Sustainable Practices',
        content: 'From digital-first operations to sustainable event planning, we integrate eco-conscious practices into everything we do.',
        type: 'text'
      }
    ]
  },
  'global-offices': {
    title: 'Global Offices',
    description: 'Our presence in key markets ensures local expertise with global coordination.',
    image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=1600&h=900&fit=crop&q=85',
    sections: [
      {
        title: 'Strategic Locations',
        content: 'From New York to Singapore, London to Dubai, our offices are strategically positioned in the world\'s most important business hubs.',
        type: 'text'
      },
      {
        title: 'Local Expertise',
        content: 'Each office combines local market knowledge with our global standards and resources.',
        type: 'text'
      }
    ]
  },

  // SERVICES SECTION
  'media-relations': {
    title: 'Media Relations',
    description: 'Tier-1 placements that move markets and minds.',
    image: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=1600&h=900&fit=crop&q=85',
    sections: [
      {
        title: 'Strategic Approach',
        content: 'We build and maintain relationships with the journalists, editors, and broadcasters who shape public opinion.',
        type: 'text'
      },
      {
        title: 'Global Reach',
        content: 'Access to top-tier media across 65+ markets ensures your story reaches the right audiences.',
        type: 'text'
      },
      {
        title: 'Results',
        content: 'From exclusive features in global publications to broadcast appearances, we secure the coverage that defines brands.',
        type: 'text'
      }
    ]
  },
  'crisis-management': {
    title: 'Crisis Management',
    description: 'Rapid response for reputation-critical moments.',
    image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=1600&h=900&fit=crop&q=85',
    sections: [
      {
        title: '24/7 Response',
        content: 'Our crisis team is ready to deploy globally, managing media, stakeholders, and narrative simultaneously.',
        type: 'text'
      },
      {
        title: 'Proven Track Record',
        content: 'We\'ve successfully navigated crises for Fortune 500 companies, protecting billions in market value.',
        type: 'text'
      }
    ]
  },
  'brand-strategy': {
    title: 'Brand Strategy',
    description: 'Narrative architecture for cultural longevity.',
    image: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=1600&h=900&fit=crop&q=85',
    sections: [
      {
        title: 'Foundational Work',
        content: 'We build brands from the inside out — defining purpose, values, and story before translating them into communications.',
        type: 'text'
      },
      {
        title: 'Cultural Resonance',
        content: 'Our strategies ensure your brand resonates across cultures, channels, and years.',
        type: 'text'
      }
    ]
  },
  'influencer-pr': {
    title: 'Influencer PR',
    description: 'Authentic cultural moments at scale.',
    image: 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=1600&h=900&fit=crop&q=85',
    sections: [
      {
        title: 'Beyond Follower Counts',
        content: 'Our influencer strategy is built on cultural relevance, audience trust, and measurable brand equity.',
        type: 'text'
      },
      {
        title: 'Genuine Connections',
        content: 'We connect your brand to voices that genuinely move your audience.',
        type: 'text'
      }
    ]
  },
  'digital-pr': {
    title: 'Digital PR',
    description: 'Earned media in a digital-first world.',
    image: 'https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?w=1600&h=900&fit=crop&q=85',
    sections: [
      {
        title: 'SEO-Driven',
        content: 'We combine PR expertise with digital strategy to maximize online visibility and impact.',
        type: 'text'
      },
      {
        title: 'Always-On',
        content: 'Our strategies work in the algorithm-driven media environment.',
        type: 'text'
      }
    ]
  },
  'corporate-communications': {
    title: 'Corporate Communications',
    description: 'Institutional voice. Board-level counsel.',
    image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1600&h=900&fit=crop&q=85',
    sections: [
      {
        title: 'Stakeholder Trust',
        content: 'We advise the world\'s largest organisations on communicating with employees, investors, regulators, and the public.',
        type: 'text'
      },
      {
        title: 'Board-Level Counsel',
        content: 'Our guidance helps leadership teams navigate complex communications challenges.',
        type: 'text'
      }
    ]
  },
  'event-pr': {
    title: 'Event PR',
    description: 'Campaigns that turn moments into movements.',
    image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1600&h=900&fit=crop&q=85',
    sections: [
      {
        title: 'Strategic Events',
        content: 'From global product launches to intimate media dinners, we design events that generate earned media.',
        type: 'text'
      },
      {
        title: 'Cultural Conversation',
        content: 'Our events spark conversations that extend far beyond the venue.',
        type: 'text'
      }
    ]
  },
  'reputation-management': {
    title: 'Reputation Management',
    description: 'Protect, repair, and elevate your standing.',
    image: 'https://images.unsplash.com/photo-1553877522-43269d4ea984?w=1600&h=900&fit=crop&q=85',
    sections: [
      {
        title: 'Proactive Monitoring',
        content: 'We monitor, measure, and actively manage your reputation across all channels.',
        type: 'text'
      },
      {
        title: 'Risk Mitigation',
        content: 'We identify risks before they escalate and build proactive narratives that fortify your brand.',
        type: 'text'
      }
    ]
  },

  // CASE STUDIES SECTION
  'all-case-studies': {
    title: 'All Case Studies',
    description: 'Real work. Real results. Explore campaigns that moved the needle.',
    image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=1600&h=900&fit=crop&q=85',
    sections: [
      {
        title: 'Results That Define Categories',
        content: 'Our work has shaped narratives for the world\'s most ambitious brands — and the numbers prove it.',
        type: 'text'
      }
    ]
  },
  'luxury-fashion': {
    title: 'Luxury & Fashion',
    description: 'Repositioning heritage brands for new generations.',
    image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600&h=900&fit=crop&q=85',
    sections: [
      {
        title: 'Cultural Authority',
        content: 'We repositioned a heritage fashion brand as a cultural authority through editorial partnerships and micro-influencer curation.',
        type: 'text'
      },
      {
        title: 'Results',
        content: '+380% Brand Mentions in 6 months through targeted digital-first media strategy.',
        type: 'text'
      }
    ]
  },
  'financial-services': {
    title: 'Financial Services',
    description: 'Navigating complex regulatory environments with clarity.',
    image: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1600&h=900&fit=crop&q=85',
    sections: [
      {
        title: 'Global Coordination',
        content: 'We orchestrated a simultaneous global media campaign across 26 markets with coordinated tier-1 exclusives.',
        type: 'text'
      },
      {
        title: 'Impact',
        content: '$3.1B valuation story that cut through in a crowded funding cycle.',
        type: 'text'
      }
    ]
  },
  'healthcare': {
    title: 'Healthcare',
    description: 'Making complex innovations accessible to mainstream audiences.',
    image: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=1600&h=900&fit=crop&q=85',
    sections: [
      {
        title: 'Human-First Approach',
        content: 'We translated complex biotech innovation into human-first narratives across print, broadcast, and digital channels.',
        type: 'text'
      },
      {
        title: 'Reach',
        content: '+620% Media Impressions in 14 markets through strategic storytelling.',
        type: 'text'
      }
    ]
  },
  'clean-energy': {
    title: 'Clean Energy',
    description: 'Positioning brands against cultural movements.',
    image: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=1600&h=900&fit=crop&q=85',
    sections: [
      {
        title: 'Movement Marketing',
        content: 'We positioned a premium EV brand against a cultural movement, not a product category.',
        type: 'text'
      },
      {
        title: 'Earned Impact',
        content: '1.2B Earned Media Reach through coverage that no paid campaign could replicate.',
        type: 'text'
      }
    ]
  },
  'deep-tech': {
    title: 'Deep Tech',
    description: 'Crisis management for high-stakes technical challenges.',
    image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=1600&h=900&fit=crop&q=85',
    sections: [
      {
        title: 'Rapid Response',
        content: '24/7 crisis communications preserved trust across media, investors, regulators and the public simultaneously.',
        type: 'text'
      },
      {
        title: 'Success',
        content: 'Crisis resolved in 52 hours, protecting £900M in market capitalization.',
        type: 'text'
      }
    ]
  },

  // NEWSROOM SECTION
  'all-insights': {
    title: 'All Insights',
    description: 'Perspectives, research and commentary from VERVE\'s global leadership and strategy teams.',
    image: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=1600&h=900&fit=crop&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=600&h=400&fit=crop&q=85',
      'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=600&h=400&fit=crop&q=85',
      'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=600&h=400&fit=crop&q=85',
      'https://images.unsplash.com/photo-1559523161-0fc0d8b814f0?w=600&h=400&fit=crop&q=85',
      'https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?w=600&h=400&fit=crop&q=85',
      'https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?w=600&h=400&fit=crop&q=85',
    ],
    sections: [
      {
        title: 'Thought Leadership',
        content: 'Our insights help you stay ahead of communications trends and challenges.',
        type: 'text'
      }
    ]
  },
  'pr-strategy': {
    title: 'PR Strategy',
    description: 'Building narratives that move markets and minds.',
    image: 'https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?w=1600&h=900&fit=crop&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1559523161-0fc0d8b814f0?w=600&h=400&fit=crop&q=85',
      'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=600&h=400&fit=crop&q=85',
      'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=600&h=400&fit=crop&q=85',
      'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=600&h=400&fit=crop&q=85',
    ],
    sections: [
      {
        title: 'Strategic Foundation',
        content: 'Great brands are built on stories, not products. We construct narrative architecture that outlasts market cycles.',
        type: 'text'
      }
    ]
  },
  'media-trends': {
    title: 'Media Trends',
    description: 'Navigating the evolving media landscape.',
    image: 'https://images.unsplash.com/photo-1559523161-0fc0d8b814f0?w=1600&h=900&fit=crop&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?w=600&h=400&fit=crop&q=85',
      'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=600&h=400&fit=crop&q=85',
      'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=600&h=400&fit=crop&q=85',
      'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=600&h=400&fit=crop&q=85',
    ],
    sections: [
      {
        title: 'Industry Evolution',
        content: 'As geopolitical tensions rise, we help global brands communicate authentically without taking sides.',
        type: 'text'
      }
    ]
  },
  'crisis-pr': {
    title: 'Crisis PR',
    description: 'Real-time monitoring and rapid response protocols.',
    image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=1600&h=900&fit=crop&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600&h=400&fit=crop&q=85',
      'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=600&h=400&fit=crop&q=85',
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&h=400&fit=crop&q=85',
      'https://images.unsplash.com/photo-1560472355-536de3962603?w=600&h=400&fit=crop&q=85',
    ],
    sections: [
      {
        title: 'Modern Crisis Management',
        content: 'How real-time monitoring, AI detection and rapid response protocols are transforming brand crisis management.',
        type: 'text'
      }
    ]
  },
  'digital-pr': {
    title: 'Digital PR',
    description: 'SEO-driven strategies for the algorithm-driven world.',
    image: 'https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?w=1600&h=900&fit=crop&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=600&h=400&fit=crop&q=85',
      'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=600&h=400&fit=crop&q=85',
      'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=600&h=400&fit=crop&q=85',
      'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=600&h=400&fit=crop&q=85',
    ],
    sections: [
      {
        title: 'Earned Media Excellence',
        content: 'Despite the rise of performance marketing, earned media continues to deliver the highest ROI for premium brands.',
        type: 'text'
      }
    ]
  },
  'media-coverage': {
    title: 'Media Coverage',
    description: 'Selected coverage from the world\'s leading business and media publications.',
    image: 'https://images.unsplash.com/photo-1444427169197-de497742b62d?w=1600&h=900&fit=crop&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=600&h=400&fit=crop&q=85',
      'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=600&h=400&fit=crop&q=85',
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&h=400&fit=crop&q=85',
      'https://images.unsplash.com/photo-1560472355-536de3962603?w=600&h=400&fit=crop&q=85',
      'https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?w=600&h=400&fit=crop&q=85',
    ],
    sections: [
      {
        title: 'Industry Recognition',
        content: 'Our work and insights have been featured in Forbes, BBC, Bloomberg, Financial Times, and more.',
        type: 'text'
      }
    ]
  },

  // CAREERS SECTION
  'life-at-verve': {
    title: 'Life at VERVE',
    description: 'Where the world\'s most talented communicators do their best work.',
    image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=1600&h=900&fit=crop&q=85',
    sections: [
      {
        title: 'Global Canvas',
        content: 'At VERVE, you\'ll work alongside some of the world\'s best communicators on briefs that challenge you, markets that surprise you, and clients who change the world.',
        type: 'text'
      },
      {
        title: 'Culture of Excellence',
        content: 'With offices in 65+ markets and a culture built around trust, inclusion, and ambition, VERVE gives you a truly global canvas to build your career.',
        type: 'text'
      }
    ]
  },
  'open-positions': {
    title: 'Open Positions',
    description: 'Current opportunities to join our global team.',
    image: 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=1600&h=900&fit=crop&q=85',
    sections: [
      {
        title: 'Join Our Team',
        content: 'We\'re always looking for talented communicators to join our team. Check our current openings or send us a speculative application.',
        type: 'text'
      }
    ]
  },
  'graduate-programme': {
    title: 'Graduate Programme',
    description: 'Launch your career in communications with the best in the business.',
    image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=1600&h=900&fit=crop&q=85',
    sections: [
      {
        title: 'Structured Development',
        content: 'Our graduate programme provides structured learning, mentorship, and real client experience from day one.',
        type: 'text'
      },
      {
        title: 'Global Opportunities',
        content: 'Start your career with access to our global network and the chance to work on international campaigns.',
        type: 'text'
      }
    ]
  },
  'benefits-and-culture': {
    title: 'Benefits & Culture',
    description: 'What we offer our team members.',
    image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1600&h=900&fit=crop&q=85',
    sections: [
      {
        title: 'Comprehensive Benefits',
        content: 'Global mobility, learning budgets, flexible working, premium healthcare, and more.',
        type: 'text'
      },
      {
        title: 'Inclusive Culture',
        content: 'We champion diversity, equity, and inclusion in everything we do.',
        type: 'text'
      }
    ]
  },
  'meet-the-team': {
    title: 'Meet The Team',
    description: 'The people who make VERVE exceptional.',
    image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1600&h=900&fit=crop&q=85',
    sections: [
      {
        title: 'Global Leadership',
        content: 'Our team combines decades of experience with fresh perspectives to deliver exceptional results.',
        type: 'text'
      }
    ]
  }
}

/* ─── DYNAMIC PAGE COMPONENT ──────────────────────────── */
export default function DynamicPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const [content, setContent] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Simulate loading delay for better UX
    const timer = setTimeout(() => {
      const pageContent = contentData[slug]
      if (pageContent) {
        setContent(pageContent)
      } else {
        // Redirect to home if slug not found
        navigate('/', { replace: true })
      }
      setLoading(false)
    }, 300)

    return () => clearTimeout(timer)
  }, [slug, navigate])

  if (loading) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        background: C.bg, 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center' 
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '24px', color: C.textSec, marginBottom: '16px' }}>Loading...</div>
          <div style={{ width: '40px', height: '40px', border: `3px solid ${C.border}`, borderTop: `3px solid ${C.accent}`, borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto' }}></div>
          <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    )
  }

  if (!content) {
    return null
  }

  return (
    <div style={{ background: C.bg }}>
      {/* HERO SECTION */}
      <section style={{ 
        position: 'relative', 
        minHeight: '60vh', 
        display: 'flex', 
        alignItems: 'center', 
        overflow: 'hidden',
        background: 'linear-gradient(135deg, rgba(10,10,10,0.97) 0%, rgba(30,64,175,0.6) 55%, rgba(10,10,10,0.95) 100%)'
      }}>
        <div style={{ 
          position: 'absolute', 
          inset: 0, 
          backgroundImage: `url(${content.image})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: 0.18,
          zIndex: 0
        }} />
        <div style={{ 
          position: 'absolute', 
          inset: 0,
          backgroundImage: `linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)`,
          backgroundSize: '90px 90px',
          zIndex: 1
        }} />
        <div style={{ 
          position: 'relative', 
          zIndex: 2, 
          maxWidth: 1200, 
          margin: '0 auto', 
          padding: '140px 48px 80px', 
          width: '100%' 
        }}>
          <Reveal variants={fadeIn}>
            <div className="syne" style={{ 
              fontSize: 10, 
              fontWeight: 700, 
              letterSpacing: '0.32em',
              color: C.accent, 
              textTransform: 'uppercase',
              marginBottom: 20 
            }}>
              {content.title}
            </div>
          </Reveal>
          <Reveal variants={fadeUp} custom={1}>
            <h1 className="serif" style={{ 
              fontSize: 'clamp(42px,7vw,96px)', 
              fontWeight: 400, 
              lineHeight: 0.96, 
              color: C.white, 
              marginBottom: 20 
            }}>
              {content.title}
            </h1>
          </Reveal>
          <Reveal variants={fadeUp} custom={2}>
            <p className="dm" style={{ 
              fontSize: 16, 
              color: C.textSec, 
              maxWidth: 600, 
              lineHeight: 1.8 
            }}>
              {content.description}
            </p>
          </Reveal>
        </div>
      </section>

      {/* CONTENT SECTIONS */}
      <section style={{ background: C.bgDeep, padding: '100px 0' }}>
        <div style={{ 
          maxWidth: 1200, 
          margin: '0 auto', 
          padding: '0 48px' 
        }}>
          {/* IMAGE GALLERY (for newsroom sections) */}
          {content.gallery && (
            <Reveal variants={fadeUp}>
              <div style={{ marginBottom: 60 }}>
                <SectionLabel>Gallery</SectionLabel>
                <h2 className="syne" style={{ 
                  fontSize: 28, 
                  fontWeight: 700, 
                  color: C.white, 
                  marginBottom: 30 
                }}>
                  Visual Insights
                </h2>
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
                  gap: 16 
                }}>
                  {content.gallery.map((img, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.1, duration: 0.5 }}
                      whileHover={{ y: -4, scale: 1.02 }}
                      style={{ 
                        overflow: 'hidden', 
                        borderRadius: 2,
                        position: 'relative'
                      }}
                    >
                      <img 
                        src={img} 
                        alt={`Gallery image ${i + 1}`}
                        loading="lazy"
                        style={{ 
                          width: '100%', 
                          height: '220px', 
                          objectFit: 'cover',
                          display: 'block'
                        }}
                      />
                      <div style={{ 
                        position: 'absolute', 
                        top: 0, 
                        left: 0, 
                        right: 0, 
                        height: 2, 
                        background: C.grad 
                      }} />
                    </motion.div>
                  ))}
                </div>
              </div>
            </Reveal>
          )}

          {content.sections.map((section, index) => (
            <Reveal key={section.title} custom={index} variants={fadeUp}>
              <div style={{ marginBottom: 60 }}>
                <h2 className="syne" style={{ 
                  fontSize: 28, 
                  fontWeight: 700, 
                  color: C.white, 
                  marginBottom: 20 
                }}>
                  {section.title}
                </h2>
                
                {section.type === 'stats' && section.stats ? (
                  <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
                    gap: 20,
                    marginBottom: 30
                  }}>
                    {section.stats.map((stat, i) => (
                      <div key={i} className="glass" style={{ 
                        padding: '24px', 
                        borderRadius: 2, 
                        textAlign: 'center' 
                      }}>
                        <div style={{ 
                          fontSize: 'clamp(24px,3.5vw,48px)', 
                          fontWeight: 800, 
                          color: C.accent, 
                          marginBottom: 8 
                        }}>
                          {stat.value}
                        </div>
                        <div className="dm" style={{ 
                          fontSize: 12, 
                          color: C.textSec, 
                          letterSpacing: '0.12em', 
                          textTransform: 'uppercase' 
                        }}>
                          {stat.label}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="dm" style={{ 
                    fontSize: 16, 
                    color: C.textSec, 
                    lineHeight: 1.8 
                  }}>
                    {section.content}
                  </p>
                )}
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* CTA SECTION */}
      <section style={{ 
        background: C.grad, 
        padding: '80px 48px', 
        textAlign: 'center' 
      }}>
        <div style={{ 
          position: 'relative', 
          zIndex: 1, 
          maxWidth: 640, 
          margin: '0 auto' 
        }}>
          <Reveal>
            <h2 className="serif" style={{ 
              fontSize: 'clamp(28px,4vw,48px)', 
              fontWeight: 400, 
              color: '#fff', 
              marginBottom: 20 
            }}>
              Ready to Work With Us?
            </h2>
          </Reveal>
          <Reveal custom={1}>
            <p className="dm" style={{ 
              fontSize: 16, 
              color: 'rgba(255,255,255,0.75)', 
              lineHeight: 1.8, 
              marginBottom: 40 
            }}>
              Let's discuss how we can help you achieve your communications goals.
            </p>
          </Reveal>
          <Reveal custom={2}>
            <a href="/contact" style={{ 
              display: 'inline-block', 
              background: '#fff', 
              border: 'none', 
              cursor: 'pointer', 
              color: C.blue,
              fontFamily: 'Syne', 
              fontWeight: 800, 
              fontSize: 12, 
              letterSpacing: '0.18em',
              textTransform: 'uppercase', 
              padding: '16px 48px', 
              borderRadius: 2,
              textDecoration: 'none'
            }}>
              Contact Us →
            </a>
          </Reveal>
        </div>
      </section>
    </div>
  )
}