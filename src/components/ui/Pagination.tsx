import {ChevronLeft,ChevronRight} from 'lucide-react'

export const PAGE_SIZES=[10,20,50,100]

// Page numbers with "…" gaps, e.g. 1 … 4 5 6 … 12
const pageList=(page,pages)=>{
  if(pages<=7) return Array.from({length:pages},(_,i)=>i+1)
  const set=new Set([1,2,pages-1,pages,page-1,page,page+1])
  const out=[]
  let last=0
  ;[...set].filter(n=>n>=1&&n<=pages).sort((a,b)=>a-b).forEach(n=>{
    if(n-last>1) out.push('gap'+n)
    out.push(n); last=n
  })
  return out
}

// Shared footer for long tables. Always shown once there is at least one row.
export default function Pagination({total,page,pageSize,onPage,onPageSize,label='rows'}) {
  if(!total) return null
  const pages=Math.max(1,Math.ceil(total/pageSize))
  const cur=Math.min(page,pages)
  const from=(cur-1)*pageSize+1
  const to=Math.min(cur*pageSize,total)
  const btn='min-w-[32px] rounded-lg border px-2 py-1.5 text-xs font-semibold'
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
      <div className="flex items-center gap-3">
        <span>{from}–{to} of {total} {label}</span>
        <label className="flex items-center gap-1.5">Per page
          <select value={pageSize} onChange={e=>onPageSize(Number(e.target.value))} className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs">
            {PAGE_SIZES.map(n=><option key={n} value={n}>{n}</option>)}
          </select>
        </label>
      </div>
      {pages>1&&(
        <div className="flex items-center gap-1">
          <button type="button" aria-label="Previous page" disabled={cur<=1} onClick={()=>onPage(cur-1)} className={`${btn} border-slate-200 disabled:opacity-40`}><ChevronLeft size={14} className="mx-auto"/></button>
          {pageList(cur,pages).map(n=>typeof n==='string'
            ?<span key={n} className="px-1">…</span>
            :<button key={n} type="button" onClick={()=>onPage(n)} className={`${btn} ${n===cur?'border-orange-600 bg-orange-600 text-white':'border-slate-200 hover:bg-orange-50'}`}>{n}</button>)}
          <button type="button" aria-label="Next page" disabled={cur>=pages} onClick={()=>onPage(cur+1)} className={`${btn} border-slate-200 disabled:opacity-40`}><ChevronRight size={14} className="mx-auto"/></button>
        </div>
      )}
    </div>
  )
}