import { useState } from 'react'
import { CalendarClock, LogOut, RefreshCw } from 'lucide-react'

import Button from '@/components/ui/Button'

const show = (time) => new Date(time).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })

// Shown when the PC date/time is behind the last time the app saw (for example the date was turned back).
// onRecheck() goes online, gets the real time from the server and returns an error message, or ''.
export default function ClockProblemPage({ pcTime, expectedTime, onRecheck, onLogout }) {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const recheck = async () => {
    setBusy(true)
    setMessage('')
    setMessage(await onRecheck())
    setBusy(false)
  }

  return (
    <div className="grid min-h-screen place-items-center bg-slate-50 p-6">
      <div className="w-full max-w-md space-y-5 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-amber-50 text-amber-600">
            <CalendarClock size={22} />
          </div>

          <h1 className="font-display text-xl font-extrabold">Check your PC date and time</h1>
        </div>

        <p className="text-sm leading-6 text-slate-600">
          The date on this computer is behind the last time billLezzet  was used. Set the correct date and time
          in Windows, then connect to the internet and press the button below.
        </p>

        <div className="space-y-1 rounded-xl bg-slate-50 p-3 text-sm">
          <div className="flex justify-between gap-3">
            <span className="text-slate-500">This computer shows</span>
            <b>{show(pcTime)}</b>
          </div>

          <div className="flex justify-between gap-3">
            <span className="text-slate-500">It should be at least</span>
            <b>{show(expectedTime)}</b>
          </div>
        </div>

        {message && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{message}</p>}

        <div className="flex gap-2">
          <Button onClick={recheck} disabled={busy}>
            <RefreshCw size={15} /> {busy ? 'Checking…' : 'Check again'}
          </Button>

          <Button variant="secondary" onClick={onLogout}>
            <LogOut size={15} /> Sign out
          </Button>
        </div>
      </div>
    </div>
  )
}