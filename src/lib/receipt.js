// Thermal (mini printer) receipt: 58 mm, 80 mm, or any paper width the owner types in (30 - 210 mm).
// The slip is built as a small standalone HTML page and printed from a hidden
// iframe, so only the slip prints (no blank / duplicate pages from the app).

import { APP_NAME } from '@/lib/appConfig'
import { getText } from '@/lib/localStore'
import { notifyError } from '@/lib/toast'

export const PAPER_OPTIONS = [
  ['58', '58 mm (2 inch mini printer)'],
  ['80', '80 mm (3 inch printer)'],
  ['custom', 'Other size (enter width)'],
]

export const MIN_PAPER_MM = 30
export const MAX_PAPER_MM = 210
export const DEFAULT_CUSTOM_MM = 72

// Width of the paper in mm for the chosen option. A typed width is kept inside the allowed range.
export function paperWidthMm(paper, customMm) {
  if (paper === '80') return 80
  if (paper === 'custom') {
    const mm = Number(customMm)

    return Number.isFinite(mm) && mm > 0 ? Math.min(MAX_PAPER_MM, Math.max(MIN_PAPER_MM, Math.round(mm))) : DEFAULT_CUSTOM_MM
  }

  return 58
}

// The paper width chosen in the invoice window (saved on this computer).
export const savedPaperMm = () => paperWidthMm(getText('rd_receipt_paper'), getText('rd_receipt_mm'))

// Printer choice (Windows app): printer = '' means the Windows default printer.
// silent = print straight away, without the Windows print window.
export const PRINTER_KEY = 'rd_printer'
export const SILENT_KEY = 'rd_print_silent'

export const getPrintPrefs = () => ({
  printer: getText(PRINTER_KEY) || '',
  silent: getText(SILENT_KEY) === '1',
})

// Preview size on screen (about 4 pixels per mm).
export const paperPreviewPx = (widthMm) => Math.round(widthMm * 4)

export const COPY_OPTIONS = [
  ['customer', 'Customer copy'],
  ['owner', 'Owner copy'],
]

const esc = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[c])

const amount = (n) =>
  Number(n || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

const showDate = (iso) => {
  const [y, m, d] = String(iso || '').split('-')
  return y && m && d ? `${d}/${m}/${y}` : esc(iso || '')
}

export function buildReceiptHtml({ bill, restaurant = {}, copy = 'customer', paper = '58', customMm }) {
  const width = paperWidthMm(paper, customMm)
  const font = width >= 150 ? 14 : width >= 100 ? 13 : width >= 70 ? 12 : width >= 50 ? 11 : 10
  const owner = copy === 'owner'

  const items = (bill.items || [])
    .map((x) => {
      const name = esc(x.name) + (x.variant ? ` (${esc(x.variant)})` : '')

      return `<div class="item">
        <div class="row"><span class="nm">${name}</span><b>${amount(x.price * x.qty)}</b></div>
        <div class="sub">${esc(x.qty)} × ${amount(x.price)}</div>
      </div>`
    })
    .join('')

  const discount = Number(bill.discount || 0)
  const tax = Number(bill.tax || 0)
  const roundOff =
    Number(bill.total || 0) -
    (Number(bill.subtotal || 0) - discount + tax)

  const line = (label, value, cls = '') =>
    `<div class="row ${cls}"><span>${label}</span><span>${value}</span></div>`

  return `<!doctype html>
<html><head><meta charset="utf-8"><title>${esc(bill.id)}</title>
<style>
  @page { size: ${width}mm auto; margin: 0; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #fff; }
  body {
    width: ${width}mm;
    padding: 3mm 2.5mm 9mm;
    font-family: Arial, Helvetica, sans-serif;
    font-size: ${font}px;
    line-height: 1.35;
    color: #000;
  }
  .c { text-align: center; }
  .tag { display: inline-block; border: 1px solid #000; padding: 1px 8px; font-weight: 700; letter-spacing: 1px; font-size: ${font - 1}px; }
  .name { font-size: ${font + 5}px; font-weight: 800; margin-top: 5px; text-transform: uppercase; word-break: break-word; }
  .small { font-size: ${font - 1}px; word-break: break-word; }
  .hr { border-top: 1px dashed #000; margin: 6px 0; }
  .row { display: flex; justify-content: space-between; gap: 6px; }
  .nm { flex: 1; word-break: break-word; }
  .item { margin-bottom: 4px; }
  .sub { font-size: ${font - 1}px; padding-left: 8px; }
  .total { font-size: ${font + 4}px; font-weight: 800; margin-top: 3px; }
  .foot { margin-top: 8px; }
</style></head>
<body>
  <div class="c"><span class="tag">${owner ? 'OWNER COPY' : 'CUSTOMER COPY'}</span></div>
  <div class="c">
    <div class="name">${esc(restaurant.name || 'Restaurant')}</div>
    ${restaurant.address ? `<div class="small">${esc(restaurant.address)}</div>` : ''}
    ${restaurant.phone ? `<div class="small">Ph: ${esc(restaurant.phone)}</div>` : ''}
    ${restaurant.gstin ? `<div class="small"><b>GSTIN: ${esc(restaurant.gstin)}</b></div>` : ''}
  </div>
  <div class="hr"></div>
  <div class="c"><b>TAX INVOICE</b></div>
  ${line('Bill No', esc(bill.id))}
  ${line('Date', `${showDate(bill.date)} ${esc(bill.time || '')}`)}
  ${line('Order', esc(bill.orderType))}
  ${line('Payment', esc(bill.payment))}
  <div class="hr"></div>
  ${items}
  <div class="hr"></div>
  ${line('Subtotal', amount(bill.subtotal))}
  ${discount > 0 ? line('Discount', `-${amount(discount)}`) : ''}
  ${line('CGST', amount(tax / 2))}
  ${line('SGST', amount(tax / 2))}
  ${Math.abs(roundOff) >= 0.005 ? line('Round off', `${roundOff > 0 ? '+' : '-'}${amount(Math.abs(roundOff))}`) : ''}
  <div class="hr"></div>
  ${line('GRAND TOTAL', `₹${amount(bill.total)}`, 'total')}
  <div class="hr"></div>
  <div class="c foot">
    <div>${owner ? 'Owner copy - keep for records' : 'Thank you! Visit again.'}</div>
    <div class="small" style="margin-top:4px">Software by <b>${esc(APP_NAME)}</b></div>
  </div>
</body></html>`
}

// Opens the normal print window (works in the browser and the Windows app).
function printWithDialog(html) {
  const frame = document.createElement('iframe')

  frame.setAttribute('aria-hidden', 'true')
  frame.style.cssText =
    'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden'

  document.body.appendChild(frame)

  const doc = frame.contentWindow.document

  doc.open()
  doc.write(html)
  doc.close()

  const cleanup = () => setTimeout(() => frame.remove(), 500)

  frame.contentWindow.onafterprint = cleanup

  setTimeout(() => {
    frame.contentWindow.focus()
    frame.contentWindow.print()

    // Fallback if the browser never fires afterprint.
    setTimeout(() => frame.isConnected && frame.remove(), 120000)
  }, 250)
}

// Windows app with "print without asking" turned on: straight to the printer.
// If the printer refuses, the owner is told why and the normal print window opens instead.
export async function printReceipt(html, widthMm = savedPaperMm()) {
  const prefs = getPrintPrefs()

  if (prefs.silent && window.rdDesktop?.printReceipt) {
    const result = await window.rdDesktop.printReceipt({ html, widthMm, deviceName: prefs.printer })

    if (result?.ok) return

    notifyError(`Could not print directly (${result?.error || 'unknown error'}). Opening the print window instead.`)
  }

  printWithDialog(html)
}