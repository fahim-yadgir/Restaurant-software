import { useEffect, useState } from 'react'
import { Printer } from 'lucide-react'

import Button from '@/components/ui/Button'
import { getText, setText } from '@/lib/localStore'
import { notifyError, notifySuccess } from '@/lib/toast'
import { PRINTER_KEY, SILENT_KEY, buildReceiptHtml, printReceipt, savedPaperMm } from '@/lib/receipt'

const sample = {
  id: 'TEST-001',
  date: new Date().toISOString().slice(0, 10),
  time: new Date().toTimeString().slice(0, 5),
  items: [{ name: 'Test item', qty: 1, price: 100 }],
  subtotal: 100,
  discount: 0,
  tax: 0,
  total: 100,
  payment: 'Cash',
  orderType: 'Dine-in',
}

// Windows app only: which printer to use, and whether to print without the Windows print window.
export default function PrinterCard({ restaurant }) {
  const desktop = window.rdDesktop
  const [printers, setPrinters] = useState(null)
  const [printer, setPrinter] = useState(() => getText(PRINTER_KEY) || '')
  const [silent, setSilent] = useState(() => getText(SILENT_KEY) === '1')

  useEffect(() => {
    desktop?.listPrinters?.().then(setPrinters).catch(() => setPrinters([]))
  }, [desktop])

  if (!desktop?.listPrinters) return null

  const choosePrinter = (value) => {
    setPrinter(value)
    setText(PRINTER_KEY, value)
  }

  const chooseSilent = (value) => {
    setSilent(value)
    setText(SILENT_KEY, value ? '1' : '0')
  }

  const testPrint = async () => {
    try {
      await printReceipt(buildReceiptHtml({ bill: sample, restaurant, paper: 'custom', customMm: savedPaperMm() }), savedPaperMm())
      notifySuccess('Test slip sent to the printer.')
    } catch {
      notifyError('Could not print the test slip.')
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center gap-2">
        <Printer size={18} className="text-orange-600" />
        <b>Printer</b>
      </div>

      <p className="mt-1 text-sm leading-6 text-slate-500">
        Install your printer in Windows first. Then choose it here so bills print with one click.
      </p>

      <label className="mt-4 block text-xs font-semibold text-slate-600">
        Printer
        <select
          value={printer}
          onChange={(e) => choosePrinter(e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"
        >
          <option value="">Windows default printer</option>

          {(printers || []).map((p) => (
            <option key={p.name} value={p.name}>
              {p.name}
              {p.isDefault ? ' (default)' : ''}
            </option>
          ))}
        </select>

        {printers && printers.length === 0 && (
          <span className="mt-1 block font-normal text-amber-600">No printer found. Install a printer in Windows.</span>
        )}
      </label>

      <label className="mt-3 flex items-start gap-2 text-sm">
        <input type="checkbox" checked={silent} onChange={(e) => chooseSilent(e.target.checked)} className="mt-1" />
        <span>
          <b>Print directly, without the Windows print window</b>
          <span className="block text-xs text-slate-500">
            The bill goes straight to the printer. Paper width is the one chosen in the invoice window.
          </span>
        </span>
      </label>

      <div className="mt-4">
        <Button variant="secondary" onClick={testPrint}>
          <Printer size={15} /> Print test slip
        </Button>
      </div>
    </div>
  )
}