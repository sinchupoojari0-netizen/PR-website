import { useState } from 'react'
import { motion } from 'framer-motion'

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

/* ─── INPUT / TEXTAREA / SELECT ──────────────────────── */
function InputField({ placeholder, type='text', name, value, onChange, required=false }) {
  const [focused, setFocused] = useState(false)
  return (
    <input type={type} placeholder={placeholder} name={name} value={value} onChange={onChange}
      onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
      required={required}
      style={{ background:'rgba(255,255,255,0.03)', border:`1px solid ${focused ? C.accent : C.border}`,
        color:C.textPri, fontFamily:'DM Sans', fontSize:14, padding:'13px 16px', outline:'none',
        transition:'border-color 0.2s', borderRadius:1, width:'100%' }} />
  )
}
function TextAreaField({ placeholder, rows=5, value, onChange, required=false }) {
  const [focused, setFocused] = useState(false)
  return (
    <textarea rows={rows} placeholder={placeholder} value={value} onChange={onChange}
      onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
      required={required}
      style={{ background:'rgba(255,255,255,0.03)', border:`1px solid ${focused ? C.accent : C.border}`,
        color:C.textPri, fontFamily:'DM Sans', fontSize:14, padding:'13px 16px', outline:'none',
        transition:'border-color 0.2s', resize:'vertical', borderRadius:1, width:'100%' }} />
  )
}
function SelectField({ placeholder, options, value, onChange, required=false }) {
  const [focused, setFocused] = useState(false)
  return (
    <select defaultValue="" value={value} onChange={onChange}
      onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
      required={required}
      style={{ background:'#111', border:`1px solid ${focused ? C.accent : C.border}`,
        color:C.textSec, fontFamily:'DM Sans', fontSize:14, padding:'13px 16px', outline:'none',
        borderRadius:1, width:'100%', cursor:'pointer' }}>
      <option value="" disabled>{placeholder}</option>
      {options.map(o => <option key={o} value={o} style={{ background:'#111' }}>{o}</option>)}
    </select>
  )
}

/* ─── CONTACT FORM ────────────────────────────────────── */
export default function ContactForm({ type='hire' }) {
  const [formData, setFormData] = useState({
    fname: '',
    lname: '',
    phone: '',
    email: '',
    title: '',
    org: '',
    location: '',
    duration: '',
    source: '',
    linkedin: '',
    area: '',
    brief: '',
    inquiry: ''
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      // In a real app, you would send the form data to your backend
      console.log('Form submitted:', { type, formData })
      
      setSuccess(true)
      setFormData({
        fname: '', lname: '', phone: '', email: '', title: '', org: '',
        location: '', duration: '', source: '', linkedin: '', area: '',
        brief: '', inquiry: ''
      })
      
      // Reset success message after 3 seconds
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const getFormContent = () => {
    switch(type) {
      case 'hire':
        return (
          <>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }} className="mob-stack">
              <InputField placeholder="First Name" name="fname" value={formData.fname} onChange={(e) => updateField('fname', e.target.value)} required />
              <InputField placeholder="Last Name" name="lname" value={formData.lname} onChange={(e) => updateField('lname', e.target.value)} required />
              <InputField placeholder="Phone Number" type="tel" name="phone" value={formData.phone} onChange={(e) => updateField('phone', e.target.value)} />
              <InputField placeholder="Email Address" type="email" name="email" value={formData.email} onChange={(e) => updateField('email', e.target.value)} required />
              <InputField placeholder="Your Title / Role" name="title" value={formData.title} onChange={(e) => updateField('title', e.target.value)} />
              <InputField placeholder="Organisation" name="org" value={formData.org} onChange={(e) => updateField('org', e.target.value)} />
              <SelectField placeholder="Location of Interest" options={['Global','North America','Europe','Asia Pacific','Middle East','Latin America','Africa']} value={formData.location} onChange={(e) => updateField('location', e.target.value)} />
              <SelectField placeholder="Anticipated Duration" options={['Project (< 3 months)','Short-term (3–6 months)','Ongoing retainer','Not yet decided']} value={formData.duration} onChange={(e) => updateField('duration', e.target.value)} />
              <div style={{ gridColumn:'1/-1' }}>
                <SelectField placeholder="How did you hear about VERVE?" options={['Referral','LinkedIn','Google','Press Coverage','Event','Other']} value={formData.source} onChange={(e) => updateField('source', e.target.value)} />
              </div>
              <div style={{ gridColumn:'1/-1' }}><TextAreaField placeholder="Tell us about your brief..." rows={4} value={formData.brief} onChange={(e) => updateField('brief', e.target.value)} required /></div>
            </div>
          </>
        )
      case 'careers':
        return (
          <>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }} className="mob-stack">
              <InputField placeholder="First Name" name="fname" value={formData.fname} onChange={(e) => updateField('fname', e.target.value)} required />
              <InputField placeholder="Last Name" name="lname" value={formData.lname} onChange={(e) => updateField('lname', e.target.value)} required />
              <InputField placeholder="Email Address" type="email" name="email" value={formData.email} onChange={(e) => updateField('email', e.target.value)} required />
              <InputField placeholder="LinkedIn Profile URL" name="linkedin" value={formData.linkedin} onChange={(e) => updateField('linkedin', e.target.value)} />
              <div style={{ gridColumn:'1/-1' }}>
                <SelectField placeholder="Area of Interest" options={['Media Relations','Crisis Management','Digital PR','Brand Strategy','Corporate Communications','Other']} value={formData.area} onChange={(e) => updateField('area', e.target.value)} />
              </div>
              <div style={{ gridColumn:'1/-1' }}><TextAreaField placeholder="Tell us about yourself and what you're looking for..." rows={4} value={formData.brief} onChange={(e) => updateField('brief', e.target.value)} required /></div>
            </div>
          </>
        )
      case 'media':
        return (
          <>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }} className="mob-stack">
              <InputField placeholder="First Name" name="fname" value={formData.fname} onChange={(e) => updateField('fname', e.target.value)} required />
              <InputField placeholder="Last Name" name="lname" value={formData.lname} onChange={(e) => updateField('lname', e.target.value)} required />
              <InputField placeholder="Email Address" type="email" name="email" value={formData.email} onChange={(e) => updateField('email', e.target.value)} required />
              <InputField placeholder="Organisation / Publication" name="org" value={formData.org} onChange={(e) => updateField('org', e.target.value)} required />
              <SelectField placeholder="Location of Interest" options={['Global','North America','Europe','Asia Pacific','Middle East','Latin America']} value={formData.location} onChange={(e) => updateField('location', e.target.value)} />
              <SelectField placeholder="Country" options={['United Kingdom','United States','France','Germany','India','Singapore','UAE','Japan','Australia','Other']} value={formData.location} onChange={(e) => updateField('location', e.target.value)} />
              <div style={{ gridColumn:'1/-1' }}><TextAreaField placeholder="Please describe your media inquiry..." rows={4} value={formData.inquiry} onChange={(e) => updateField('inquiry', e.target.value)} required /></div>
            </div>
          </>
        )
      default:
        return null
    }
  }

  const getButtonText = () => {
    switch(type) {
      case 'hire': return 'Submit Enquiry →'
      case 'careers': return 'Get In Touch →'
      case 'media': return 'Send Inquiry →'
      default: return 'Submit →'
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:14 }}>
      {getFormContent()}
      
      {/* Success Message */}
      {success && (
        <motion.div initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:10 }}
          style={{ background:'rgba(34,197,94,0.15)', border:'1px solid rgba(34,197,94,0.3)', color:'#86efac',
            padding:'12px 16px', borderRadius:2, fontSize:13, display:'flex', alignItems:'center', gap:10 }}>
          <span style={{ fontSize:16 }}>✓</span>
          <span>Thank you! Your message has been sent successfully.</span>
        </motion.div>
      )}
      
      {/* Error Message */}
      {error && (
        <motion.div initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:10 }}
          style={{ background:'rgba(239,68,68,0.15)', border:'1px solid rgba(239,68,68,0.3)', color:'#fecaca',
            padding:'12px 16px', borderRadius:2, fontSize:13, display:'flex', alignItems:'center', gap:10 }}>
          <span style={{ fontSize:16 }}>✗</span>
          <span>{error}</span>
        </motion.div>
      )}
      
      {/* Submit Button */}
      <motion.button 
        type="submit"
        disabled={loading}
        whileHover={{ scale:1.02, boxShadow:success ? '0 0 30px rgba(34,197,94,0.4)' : C.glowSm }}
        whileTap={{ scale:0.97 }}
        style={{ 
          background: success ? 'rgba(34,197,94,0.25)' : C.grad, 
          border:'none', cursor: loading ? 'not-allowed' : 'pointer', 
          color: '#fff', fontFamily:'Syne', fontWeight:700, fontSize:11, 
          letterSpacing:'0.18em', textTransform:'uppercase', 
          padding:'15px 40px', borderRadius:2,
          opacity: loading ? 0.7 : 1,
          display:'flex', alignItems:'center', justifyContent:'center', gap:10
        }}>
        {loading ? (
          <>
            <motion.div animate={{ rotate:360 }} transition={{ repeat:Infinity, duration:1, ease:'linear' }}
              style={{ width:16, height:16, border:'2px solid rgba(255,255,255,0.3)', borderTopColor:'#fff', borderRadius:'50%' }} />
            <span>Sending...</span>
          </>
        ) : (
          getButtonText()
        )}
      </motion.button>
    </form>
  )
}