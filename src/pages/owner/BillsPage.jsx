import {useMemo,useState} from 'react'
import {Search,Eye,Ban,ChevronLeft,ChevronRight,Receipt} from 'lucide-react'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import Modal from '@/components/ui/Modal'
import InvoiceModal from '@/components/billing/InvoiceModal'
import {money} from '@/lib/format'
import {localDate} from '@/lib/pigmy'
import {fmtDay} from '@/lib/staff'

const PAGE_SIZE=20
const input='rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm'

const addDays=(day,n)=>{
  const [y,m,d]=day.split('-').map(Number)
  return localDate(new Date(y,m-1,d+n))
}

// All bills: look one up, print it again, or cancel it (a cancelled bill stays in the list but is
// not counted in sales, the Daybook, Reports or GST). Bills are never deleted, so bill numbers stay complete.
export default function BillsPage({bills,restaurant,onCancelBill}) {
  const today=localDate()
  const [search,setSearch]=useState('')
  const [from,setFrom]=useState(today)
  const [to,setTo]=useState(today)
  const [status,setStatus]=useState('all') // all | active | cancelled
  const [method,setMethod]=useState('all') // all | Cash | UPI | Card ...
  const [page,setPage]=useState(1)
  const [viewing,setViewing]=useState(null)
  const [cancelling,setCancelling]=useState(null)

  const quick=[
    ['Today',today,today],
    ['Yesterday',addDays(today,-1),addDays(today,-1)],
    ['Last 7 days',addDays(today,-6),today],
    ['This month',`${today.slice(0,8)}01`,today],
    ['All',  '',''],
  ]

  const filtered=useMemo(()=>{
    const q=search.trim().toLowerCase()
    return [...bills]
      .filter(b=>(!from||b.date>=from)&&(!to||b.date<=to))
      .filter(b=>status==='all'||(status==='cancelled')===!!b.cancelled)
      .filter(b=>method==='all'||b.payment===method)
      .filter(b=>!q||[b.id,b.payment,b.orderType,...(b.items||[]).map(i=>i.name)].some(v=>String(v||'').toLowerCase().includes(q)))
      .sort((a,b)=>`${b.date} ${b.time||''}`.localeCompare(`${a.date} ${a.time||''}`))
  },[bills,search,from,to,status,method])

  // Payment methods that exist in the bills (Cash, UPI, Card ...)
  const methods=useMemo(()=>[...new Set([...['Cash','UPI','Card','Credit','Split'],...bills.map(b=>b.payment).filter(Boolean)])],[bills])

  const active=filtered.filter(b=>!b.cancelled)
  const totalSales=active.reduce((t,b)=>t+Number(b.total||0),0)
  const cancelledCount=filtered.length-active.length
  const pages=Math.max(1,Math.ceil(filtered.length/PAGE_SIZE))
  const shown=filtered.slice((Math.min(page,pages)-1)*PAGE_SIZE,Math.min(page,pages)*PAGE_SIZE)

  const change=setter=>v=>{setter(v);setPage(1)}

  const confirmCancel=()=>{
    if(!cancelling) return
    if(onCancelBill(cancelling.id,'Cancelled by user')===false) return
    setCancelling(null)
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-xl font-extrabold">Bills</h2>
        <p className="mt-1 text-xs text-slate-500">Find any bill, print it again, or cancel a wrong bill. Cancelled bills are not counted in sales, the Daybook or Reports.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ['Bills',String(active.length),'In this list (not cancelled)'],
          ['Sales',money(totalSales),'Total of these bills'],
          ['Cancelled',String(cancelledCount),'Not counted in sales'],
        ].map(([a,b,c])=>(
          <div key={a} className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="text-sm text-slate-500">{a}</div>
            <div className="mt-2 font-display text-2xl font-extrabold">{b}</div>
            <div className="mt-1 text-xs text-slate-500">{c}</div>
          </div>
        ))}
      </div>

      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap gap-2">
          {quick.map(([label,f,t])=>(
            <button key={label} type="button" onClick={()=>{setFrom(f);setTo(t);setPage(1)}}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${from===f&&to===t?'bg-orange-600 text-white':'bg-slate-100 text-slate-600 hover:bg-orange-50'}`}>{label}</button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[200px] flex-1">
            <Search size={16} className="absolute left-3 top-3 text-slate-400"/>
            <input value={search} onChange={e=>change(setSearch)(e.target.value)} placeholder="Search bill no, dish, payment…" className={`${input} w-full pl-9`}/>
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-500">From<input type="date" value={from} max={to||undefined} onChange={e=>change(setFrom)(e.target.value)} className={input}/></label>
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-500">To<input type="date" value={to} min={from||undefined} onChange={e=>change(setTo)(e.target.value)} className={input}/></label>
          <select value={method} onChange={e=>change(setMethod)(e.target.value)} className={input} aria-label="Payment method">
            <option value="all">All payment methods</option>
            {methods.map(m=><option key={m} value={m}>{m}</option>)}
          </select>
          <select value={status} onChange={e=>change(setStatus)(e.target.value)} className={input}>
            <option value="all">All bills</option><option value="active">Not cancelled</option><option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500"><tr>{['Bill no','Date','Items','Order','Payment','Total','Status','Actions'].map(h=><th key={h} className="px-5 py-3 font-semibold">{h}</th>)}</tr></thead>
            <tbody>
              {shown.length===0&&(
                <tr><td colSpan={8} className="px-5 py-12 text-center text-slate-400"><Receipt className="mx-auto mb-2" size={28}/>No bills found for this selection.</td></tr>
              )}
              {shown.map(b=>(
                <tr key={b.id} className={`border-t border-slate-100 ${b.cancelled?'bg-rose-50/30 text-slate-400':''}`}>
                  <td className="whitespace-nowrap px-5 py-3 font-semibold">{b.id}</td>
                  <td className="whitespace-nowrap px-5 py-3">{fmtDay(b.date)}<div className="text-xs text-slate-400">{b.time||''}</div></td>
                  <td className="px-5 py-3">{(b.items||[]).reduce((t,i)=>t+Number(i.qty||0),0)}</td>
                  <td className="px-5 py-3">{b.orderType||'—'}</td>
                  <td className="px-5 py-3">{b.payment||'—'}</td>
                  <td className={`px-5 py-3 font-bold ${b.cancelled?'line-through':''}`}>{money(b.total)}</td>
                  <td className="px-5 py-3">
                    {b.cancelled
                      ?<><Badge tone="red">Cancelled</Badge><div className="mt-1 max-w-[180px] truncate text-xs" title={b.cancelReason}>{b.cancelReason}</div></>
                      :<Badge tone="green">Paid</Badge>}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3">
                    {!b.cancelled&&<>
                      <button type="button" title="View / print bill" onClick={()=>setViewing(b)} className="mr-1 rounded-lg p-1.5 text-slate-400 hover:bg-orange-50 hover:text-orange-600"><Eye size={16}/></button>
                      <button type="button" title="Cancel bill" onClick={()=>setCancelling(b)} className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"><Ban size={16}/></button>
                    </>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length>PAGE_SIZE&&(
          <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
            <span>{filtered.length} bills · page {Math.min(page,pages)} of {pages}</span>
            <div className="flex gap-1">
              <button type="button" disabled={page<=1} onClick={()=>setPage(page-1)} className="rounded-lg border border-slate-200 p-1.5 disabled:opacity-40"><ChevronLeft size={15}/></button>
              <button type="button" disabled={page>=pages} onClick={()=>setPage(page+1)} className="rounded-lg border border-slate-200 p-1.5 disabled:opacity-40"><ChevronRight size={15}/></button>
            </div>
          </div>
        )}
      </div>

      {viewing&&<InvoiceModal restaurant={restaurant} bill={viewing} onClose={()=>setViewing(null)}/>}

      {cancelling&&(
        <Modal title="Cancel this bill?" subtitle={`${cancelling.id} · ${money(cancelling.total)} · ${fmtDay(cancelling.date)}`} onClose={()=>setCancelling(null)}>
          <div className="space-y-4">
            <p className="rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800">
              The bill stays in this list as Cancelled, but it will not be counted in sales, the Daybook, Reports or GST.
              {cancelling.accountId&&' The amount deposited to its pigmy / bank account will also be taken back.'} This cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={()=>setCancelling(null)}>Keep bill</Button>
              <Button onClick={confirmCancel}>Cancel bill</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}