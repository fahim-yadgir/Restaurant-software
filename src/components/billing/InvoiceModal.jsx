import { useMemo, useState } from 'react'
import { Printer } from 'lucide-react'

import Modal from '@/components/ui/Modal'
import Button from '@/components/ui/Button'

import {
  COPY_OPTIONS,
  DEFAULT_CUSTOM_MM,
  MAX_PAPER_MM,
  MIN_PAPER_MM,
  PAPER_OPTIONS,
  buildReceiptHtml,
  paperPreviewPx,
  paperWidthMm,
  printReceipt,
} from '@/lib/receipt'

import { getText, setText } from '@/lib/localStore'

const PAPER_KEY = 'rd_receipt_paper'
const CUSTOM_MM_KEY = 'rd_receipt_mm'

const readPaper = () => {
  try {
    const saved = getText(PAPER_KEY)

    return saved === '80' || saved === 'custom' ? saved : '58'
  } catch {
    return '58'
  }
}

const selectClass =
  'mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm'

// restaurant = { name, address, gstin, phone }
export default function InvoiceModal({ bill, restaurant, onClose }) {
  const [copy, setCopy] = useState('customer')
  const [paper, setPaper] = useState(readPaper)
  const [customText, setCustomText] = useState(() => getText(CUSTOM_MM_KEY) || String(DEFAULT_CUSTOM_MM))

  const widthMm = paperWidthMm(paper, customText)

  const html = useMemo(
    () => (bill ? buildReceiptHtml({ bill, restaurant, copy, paper, customMm: customText }) : ''),
    [bill, restaurant, copy, paper, customText]
  )

  if (!bill) return null

  const changePaper = (value) => {
    setPaper(value)

    try {
      setText(PAPER_KEY, value)
    } catch {
      // Ignore unavailable local storage.
    }
  }

  const changeCustom = (value) => {
    setCustomText(value)
    setText(CUSTOM_MM_KEY, value)
  }

  const missingDetails = !restaurant?.address || !restaurant?.gstin

  return (
    <Modal
      title={`Bill No ${bill.id}`}
      subtitle="Choose the copy and paper size, then print one slip"
      onClose={onClose}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-xs font-semibold text-slate-600">
          Copy
          <select
            value={copy}
            onChange={(e) => setCopy(e.target.value)}
            className={selectClass}
          >
            {COPY_OPTIONS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-xs font-semibold text-slate-600">
          Paper size
          <select
            value={paper}
            onChange={(e) => changePaper(e.target.value)}
            className={selectClass}
          >
            {PAPER_OPTIONS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>

        {paper === 'custom' && (
          <label className="block text-xs font-semibold text-slate-600 sm:col-span-2">
            Paper width (mm)
            <input
              type="number"
              inputMode="numeric"
              min={MIN_PAPER_MM}
              max={MAX_PAPER_MM}
              value={customText}
              onChange={(e) => changeCustom(e.target.value)}
              className={selectClass}
            />
            <span className="mt-1 block font-normal text-slate-400">
              Measure the width of your paper roll in mm ({MIN_PAPER_MM} to {MAX_PAPER_MM}). Now printing at {widthMm} mm.
            </span>
          </label>
        )}
      </div>

      {missingDetails && (
        <p className="mt-3 rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
          Add your restaurant address and GSTIN in Settings to print them on
          the bill.
        </p>
      )}

      <div className="mt-4 overflow-x-auto rounded-xl bg-slate-100 p-3">
        <iframe
          key={`${paper}-${widthMm}`}
          title="Receipt preview"
          srcDoc={html}
          onLoad={(e) => {
            const doc = e.target.contentDocument

            if (doc) {
              e.target.style.height = `${doc.documentElement.scrollHeight + 4}px`
            }
          }}
          style={{ width: paperPreviewPx(widthMm), height: 420 }}
          className="mx-auto block border-0 bg-white shadow"
        />
      </div>

      <div className="mt-5 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>

        <Button onClick={() => printReceipt(html, widthMm)}>
          <Printer size={15} />
          Print {copy === 'owner' ? 'owner' : 'customer'} copy
        </Button>
      </div>
    </Modal>
  )
}