import { useEffect, useRef, useState } from 'react'

import AppLayout from '@/components/layout/AppLayout'

import DashboardPage from '@/pages/owner/DashboardPage'
import BillingPage from '@/pages/owner/BillingPage'
import BillsPage from '@/pages/owner/BillsPage'
import MenuPage from '@/pages/owner/MenuPage'
import ExpensesPage from '@/pages/owner/ExpensesPage'
import StaffPage from '@/pages/owner/StaffPage'
import StaffProfilePage from '@/pages/owner/StaffProfilePage'
import PigmyPage from '@/pages/owner/PigmyPage'
import ReportsPage from '@/pages/owner/ReportsPage'
import DaybookPage from '@/pages/owner/DaybookPage'
import SettingsPage from '@/pages/owner/SettingsPage'

import usePersistentState from '@/hooks/usePersistentState'

import { balancesOf, localDate, newId } from '@/lib/pigmy'

import {
  cleanExpenses,
  cleanStaff,
  cleanPigmy,
  cleanPigmyEntries,
} from '@/lib/seedCleanup'

import { notifyError, notifySuccess } from '@/lib/toast'

const DATA_KEYS = {
  foods: 'rd_foods',
  expenses: 'rd_expenses',
  staff: 'rd_staff',
  bills: 'rd_bills',
  pigmy: 'rd_pigmy',
  pigmyEntries: 'rd_pigmy_entries',
}

export default function OwnerRoutes({
  license,
  licenseStatus,
  onLogout,
  onChangePassword,
}) {
  const [page, setPageState] = useState('dashboard')
  const [staffId, setStaffId] = useState(null)
  const [isOnline, setIsOnline] = useState(
    () => typeof navigator !== 'undefined' ? navigator.onLine : false
  )

  // Monitor internet connection.
  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  // Only the password change needs the internet (the password is kept on the server too).
  const checkInternet = () => {
    const connected =
      typeof navigator !== 'undefined' && navigator.onLine

    if (!connected) {
      setIsOnline(false)
      window.alert(
        'Internet connection required!\n\nPlease connect to the internet and try again.'
      )
      return false
    }

    setIsOnline(true)
    return true
  }

  const setPage = (next) => {
    setStaffId(null)
    setPageState(next)
  }

  // Persistent application data.
  // Restaurant details printed on the bill (GSTIN, address). Saved from Settings.
  const [profile, setProfile] = usePersistentState('rd_profile', {})

  const [foods, setFoods] = usePersistentState(
    DATA_KEYS.foods,
    []
  )

  const [expenses, setExpenses] = usePersistentState(
    DATA_KEYS.expenses,
    [],
    cleanExpenses
  )

  const [staff, setStaff] = usePersistentState(
    DATA_KEYS.staff,
    [],
    cleanStaff
  )

  const [bills, setBills] = usePersistentState(
    DATA_KEYS.bills,
    []
  )

  const [pigmy, setPigmy] = usePersistentState(
    DATA_KEYS.pigmy,
    [],
    cleanPigmy
  )

  const [pigmyEntries, setPigmyEntries] = usePersistentState(
    DATA_KEYS.pigmyEntries,
    [],
    cleanPigmyEntries
  )

  // Soft-deleted dishes stay stored (so old bills keep their names)
  // but are hidden from the Menu and Billing screens.
  const liveFoods = foods.filter((food) => !food.deleted)

  // All data is stored on this PC, so saving never needs the internet.
  const updateData = (setter, value, successMessage) => {
    setter(value)

    notifySuccess(successMessage)

    return true
  }

  // Menu updates.
  const updateFoods = (value) =>
    updateData(
      setFoods,
      value,
      'Menu updated successfully!'
    )

  // Expense updates.
  const updateExpenses = (value) =>
    updateData(
      setExpenses,
      value,
      'Expense records updated successfully!'
    )

  // Staff updates.
  const updateStaff = (value) =>
    updateData(
      setStaff,
      value,
      'Staff details updated successfully!'
    )

  // Pigmy account updates.
  const updatePigmy = (value) =>
    updateData(
      setPigmy,
      value,
      'Pigmy account updated successfully!'
    )

  // Pigmy transaction updates.
  const updatePigmyEntries = (value) =>
    updateData(
      setPigmyEntries,
      value,
      'Pigmy transaction saved successfully!'
    )

  const restaurantName = license?.restaurantName || 'Restaurant'

  const openAccounts = pigmy.filter(
    (account) => account.status !== 'Closed'
  )

  // Cancelled bills stay in the Bills list but are not counted anywhere else.
  const activeBills = bills.filter((bill) => !bill.cancelled)

  // Cancel a bill (never deleted). A deposit made to a pigmy / bank account is taken back.
  const cancelBill = (id, reason) => {
    const bill = bills.find((item) => item.id === id)

    if (!bill || bill.cancelled) return false

    if (bill.accountId) {
      const balance = balancesOf(pigmy, pigmyEntries)[bill.accountId] || 0

      if (balance < bill.total) {
        notifyError('This bill cannot be cancelled: its money was already used from the linked account.')
        return false
      }

      setPigmyEntries((old) => old.filter((entry) => !(entry.source === 'bill' && entry.sourceId === id)))
    }

    updateData(
      setBills,
      (old) =>
        old.map((item) =>
          item.id === id
            ? { ...item, cancelled: true, cancelReason: reason, cancelledOn: localDate(), cancelledAt: new Date().toTimeString().slice(0, 5) }
            : item
        ),
      'Bill cancelled.'
    )

    return true
  }

  // Bill numbers run 1, 2, 3 ... without gaps (cancelled bills keep their number).
  // Older bills with letters in the number (INV-123456) are ignored when counting.
  const lastBillNo = useRef(0)

  const nextBillNo = () => {
    const highest = bills.reduce((max, item) => (/^\d+$/.test(String(item.id)) ? Math.max(max, Number(item.id)) : max), 0)

    lastBillNo.current = Math.max(lastBillNo.current, highest) + 1

    return lastBillNo.current
  }

  // Save bill and optional Pigmy deposit. Returns the saved bill (with its number).
  const saveBill = (draft) => {
    const bill = { id: nextBillNo(), ...draft }

    setBills((old) => [bill, ...old])

    if (bill.accountId) {
      setPigmyEntries((old) => [
        ...old,
        {
          id: newId(),
          accountId: bill.accountId,
          date: bill.date,
          type: 'deposit',
          amount: bill.total,
          note: `Sales receipt ${bill.id}`,
          source: 'bill',
          sourceId: bill.id,
        },
      ])
    }

    notifySuccess('Bill saved successfully!')

    return bill
  }

  // Selected staff member.
  const staffMember = staff.find(
    (member) => member.id === staffId
  )

  let content

  switch (page) {
    case 'billing':
      content = (
        <BillingPage
          foods={liveFoods}
          restaurantName={restaurantName}
          profile={profile}
          phone={license.ownerMobile}
          accounts={openAccounts}
          onSaveBill={saveBill}
        />
      )
      break

    case 'bills':
      content = (
        <BillsPage
          bills={bills}
          restaurant={{
            name: restaurantName,
            address: profile?.address,
            gstin: profile?.gstin,
            phone: license.ownerMobile,
          }}
          onCancelBill={cancelBill}
        />
      )
      break

    case 'menu':
      content = (
        <MenuPage
          foods={liveFoods}
          setFoods={updateFoods}
        />
      )
      break

    case 'expenses':
      content = (
        <ExpensesPage
          expenses={expenses}
          setExpenses={updateExpenses}
          accounts={pigmy}
          entries={pigmyEntries}
          setEntries={updatePigmyEntries}
        />
      )
      break

    case 'staff':
      content = staffMember ? (
        <StaffProfilePage
          member={staffMember}
          expenses={expenses}
          setExpenses={updateExpenses}
          accounts={pigmy}
          entries={pigmyEntries}
          setEntries={updatePigmyEntries}
          onBack={() => setStaffId(null)}
          onDelete={() => {
            updateData(
              setStaff,
              (old) => old.filter((member) => member.id !== staffMember.id),
              'Staff member deleted.'
            )
            setStaffId(null)
          }}
          onUpdate={(data) =>
            updateStaff((old) =>
              old.map((member) =>
                member.id === staffMember.id
                  ? { ...member, ...data }
                  : member
              )
            )
          }
        />
      ) : (
        <StaffPage
          staff={staff}
          onOpen={setStaffId}
          onAdd={(data) =>
            updateStaff((old) => [
              ...old,
              {
                ...data,
                id: Date.now(),
              },
            ])
          }
        />
      )
      break

    case 'pigmy':
      content = (
        <PigmyPage
          accounts={pigmy}
          setAccounts={updatePigmy}
          entries={pigmyEntries}
          setEntries={updatePigmyEntries}
        />
      )
      break

    case 'reports':
      content = (
        <ReportsPage
          bills={activeBills}
          expenses={expenses}
          staff={staff}
          pigmy={pigmy}
          pigmyEntries={pigmyEntries}
        />
      )
      break

    case 'daybook':
      content = (
        <DaybookPage
          bills={activeBills}
          expenses={expenses}
          pigmy={pigmy}
          pigmyEntries={pigmyEntries}
        />
      )
      break

    case 'settings':
      content = (
        <SettingsPage
          license={license}
          licenseStatus={licenseStatus}
          profile={profile}
          onSaveProfile={setProfile}
          onLogout={onLogout}
          onChangePassword={(...args) => {
            if (!checkInternet()) return false
            return onChangePassword?.(...args)
          }}
        />
      )
      break

    default:
      content = (
        <DashboardPage
          bills={activeBills}
          expenses={expenses}
          staff={staff}
          pigmy={pigmy}
          pigmyEntries={pigmyEntries}
          restaurantName={restaurantName}
        />
      )
  }

  return (
    <AppLayout
      page={page}
      setPage={setPage}
      role="owner"
      onLogout={onLogout}
      license={license}
      licenseStatus={licenseStatus}
    >
      {content}
    </AppLayout>
  )
}