import { useEffect, useRef, useState } from 'react'
import { LockKeyhole, Wifi, Phone, Mail, MessageCircle, CalendarClock } from 'lucide-react'
import Button from '@/components/ui/Button'
import { SUPPORT } from '@/lib/appConfig'
import { formatDate } from '@/lib/registry'

export default function SubscriptionPage({ license, onCheckRenewal }) {
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  // onCheckRenewal() is async and returns an error message, or '' when the plan is active again.
  const check = async () => {
    setBusy(true)
    setMessage('')
    try { setMessage(await onCheckRenewal()) } finally { setBusy(false) }
  }
  // While this screen is open, quietly look for the renewal every minute when the PC is online.
  // When the admin has renewed, the app opens by itself (no button press needed).
  const latestCheck = useRef(onCheckRenewal)
  latestCheck.current = onCheckRenewal // the app re-renders every second, so the timer must not depend on it
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (navigator.onLine) latestCheck.current().catch(() => {})
    }, 60 * 1000)
    return () => window.clearInterval(timer)
  }, [])
  return <div className="expiry-screen"><div className="expiry-card">
    <div className="expiry-icon"><LockKeyhole size={28}/></div><span className="eyebrow">SUBSCRIPTION EXPIRED</span>
    <h2>{license.restaurantName}: plan ended</h2>
    <p className="muted">Your subscription ended on <b>{formatDate(license.expiresAt)}</b>. Billing and management screens are locked until it is renewed.</p>
    <div className="expiry-detail"><CalendarClock size={18}/><div><b>Your data is safe</b><span>All bills, menu, expenses and staff records are still saved on this computer. Nothing has been deleted and everything returns after renewal.</span></div></div>
    <div className="expiry-detail"><Phone size={18}/><div><b>Contact {SUPPORT.name} to renew</b><span><a className="font-semibold underline" href={`tel:${SUPPORT.phone.replace(/\s/g, '')}`}>{SUPPORT.phone}</a> · {SUPPORT.hours}</span></div></div>
    <div className="expiry-detail"><MessageCircle size={18}/><div><b>WhatsApp / email</b><span><a className="font-semibold underline" href={`https://wa.me/${SUPPORT.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp</a> · <a className="font-semibold underline" href={`mailto:${SUPPORT.email}?subject=Renewal%20-%20${encodeURIComponent(license.restaurantName)}`}><Mail size={11} className="inline"/> {SUPPORT.email}</a></span></div></div>
    <div className="expiry-detail"><Wifi size={18}/><div><b>After the owner confirms renewal</b><span>Mention your restaurant name <b>{license.restaurantName}</b>. Then connect to the internet and tap the button below. This device will be checked against your account.</span></div></div>
    <Button className="w-full mt-5" onClick={check} disabled={busy}>{busy ? 'Checking...' : 'Check for renewal'}</Button>
    {message && <p className="form-error mt-3">{message}</p>}
  </div></div>
}