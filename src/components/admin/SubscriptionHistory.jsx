import { useEffect, useState } from 'react'

import { fetchSubscriptions } from '@/lib/adminApi'
import { formatDate } from '@/lib/registry'
import { money } from '@/lib/format'

const planText = (sub) =>
  sub.planType === 'lifetime' ? 'Lifetime' : `${sub.durationDays} ${Number(sub.durationDays) === 1 ? 'day' : 'days'}`

// What happened to the plan: the first plan is "New", later ones are renewals (or an upgrade, when the payment says so).
const typeText = (sub, isFirst) => {
  if (sub.payType === 'upgrade') return 'Plan change'
  if (isFirst) return 'New plan'

  return 'Renewal'
}

const statusOf = (sub, now) => {
  if (sub.planType === 'lifetime') return ['Lifetime', 'bg-emerald-50 text-emerald-700']
  if (!sub.startsAt) return ['Starts at first login', 'bg-blue-50 text-blue-700']
  if (now > sub.endsAt) return ['Ended', 'bg-slate-100 text-slate-500']
  if (now < sub.startsAt) return ['Upcoming', 'bg-blue-50 text-blue-700']

  return ['Running', 'bg-emerald-50 text-emerald-700']
}

// The restaurant's whole plan history in the management window (newest on top).
// It loads again after a renewal, because the restaurant's expiry date changes.
export default function SubscriptionHistory({ restaurant, now }) {
  const [rows, setRows] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true

    setRows(null)
    setError('')

    fetchSubscriptions(restaurant.id)
      .then((list) => alive && setRows(list))
      .catch(() => alive && setError('Could not load the subscription history.'))

    return () => {
      alive = false
    }
  }, [restaurant.id, restaurant.expiresAt, restaurant.planType, restaurant.durationDays])

  return (
    <div className="border-t border-slate-100 pt-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="font-bold text-slate-800">Subscription history</h3>
        {rows && <span className="text-xs text-slate-500">{rows.length} {rows.length === 1 ? 'plan' : 'plans'}</span>}
      </div>

      {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

      {!error && rows === null && <p className="text-sm text-slate-400">Loading…</p>}

      {rows && rows.length === 0 && <p className="text-sm text-slate-400">No subscription records yet.</p>}

      {rows && rows.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500">
              <tr>
                {['Added on', 'Type', 'Plan', 'Starts', 'Ends', 'Paid', 'Status'].map((h) => (
                  <th key={h} className="px-3 py-2.5 font-semibold">{h}</th>
                ))}
              </tr>
            </thead>

            <tbody>
              {rows.map((sub, index) => {
                const [label, tone] = statusOf(sub, now)

                return (
                  <tr key={sub.id} className="border-t border-slate-100">
                    <td className="whitespace-nowrap px-3 py-2.5">{formatDate(sub.createdAt)}</td>
                    <td className="whitespace-nowrap px-3 py-2.5">{typeText(sub, index === rows.length - 1)}</td>
                    <td className="whitespace-nowrap px-3 py-2.5 font-semibold">{planText(sub)}</td>
                    <td className="whitespace-nowrap px-3 py-2.5">{sub.startsAt ? formatDate(sub.startsAt) : '—'}</td>
                    <td className="whitespace-nowrap px-3 py-2.5">{sub.planType === 'lifetime' ? 'Never' : sub.endsAt ? formatDate(sub.endsAt) : '—'}</td>
                    <td className="whitespace-nowrap px-3 py-2.5">
                      {sub.amount != null ? <>{money(sub.amount)}<span className="ml-1 text-xs text-slate-400">{sub.method}</span></> : <span className="text-slate-400">No payment</span>}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>{label}</span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}