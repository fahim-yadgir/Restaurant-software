import { useState } from 'react'
import { DatabaseBackup, Download, Upload } from 'lucide-react'

import Button from '@/components/ui/Button'
import { notifyError, notifySuccess } from '@/lib/toast'

// Windows app only. Backup = one file with the restaurant's data; Restore = put it back (also on a new PC).
export default function BackupCard({ license }) {
  const [busy, setBusy] = useState(false)
  const desktop = window.rdDesktop

  if (!desktop?.backupExport) return null

  const meta = { restaurantId: license.restaurantId, restaurantName: license.restaurantName }

  const run = async (action) => {
    setBusy(true)

    try {
      await action()
    } catch {
      notifyError('Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const backup = () =>
    run(async () => {
      const result = await desktop.backupExport(meta)

      if (result.ok) notifySuccess(`Backup saved: ${result.path}`)
    })

  const restore = () => {
    const sure = window.confirm(
      'Restore a backup?\n\nThe data now on this computer will be REPLACED by the data in the backup file.\n(A copy of today\'s data is kept automatically before restoring.)'
    )

    if (!sure) return

    run(async () => {
      const result = await desktop.backupRestore(meta)

      if (result.canceled) return

      if (result.error) {
        notifyError(result.error)
        return
      }

      window.alert(
        `Backup restored.\n\nBackup date: ${new Date(result.createdAt).toLocaleString()}\nBills: ${result.bills}  ·  Menu items: ${result.menu}  ·  Staff: ${result.staff}\n\nThe app will now reload.`
      )

      desktop.reload()
    })
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center gap-2">
        <DatabaseBackup size={18} className="text-orange-600" />
        <b>Backup &amp; restore</b>
      </div>

      <p className="mt-1 text-sm leading-6 text-slate-500">
        All your bills, menu, staff and expenses are stored only on this computer. Keep a backup on a pen drive or
        another safe place. To move to a new computer: take a backup here, ask the software owner to reset your device,
        sign in on the new computer, then restore the backup.
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        <Button onClick={backup} disabled={busy}>
          <Download size={15} /> Save backup
        </Button>

        <Button variant="secondary" onClick={restore} disabled={busy}>
          <Upload size={15} /> Restore backup
        </Button>
      </div>

      <p className="mt-3 text-xs text-slate-400">
        The app also keeps an automatic daily copy (last 7 days) in its own data folder.
      </p>
    </div>
  )
}