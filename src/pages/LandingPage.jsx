import {
  BarChart3,
  DatabaseBackup,
  Download,
  HardDrive,
  Mail,
  MessageCircle,
  Phone,
  PiggyBank,
  Printer,
  ReceiptText,
  ShieldCheck,
  Users,
  UtensilsCrossed,
  Wallet,
  WifiOff,
} from 'lucide-react'

import { DOWNLOAD, SUPPORT } from '@/lib/appConfig'

const features = [
  { icon: ReceiptText, title: 'Fast billing', text: 'Make a bill in a few taps, with GST, discounts and dine-in, takeaway or delivery.' },
  { icon: Printer, title: 'Thermal printing', text: 'Print slips on 58 mm, 80 mm or any paper width, straight to your printer.' },
  { icon: UtensilsCrossed, title: 'Menu & GST', text: 'Dishes, portions and prices in one place. Switch a dish off without losing old bills.' },
  { icon: Wallet, title: 'Expenses & daybook', text: 'Record every expense and see the day’s cash and UPI in a clear daybook.' },
  { icon: Users, title: 'Staff & salary', text: 'Staff profiles, advances and salary payments tracked month by month.' },
  { icon: PiggyBank, title: 'Pigmy & investment', text: 'Keep deposits and withdrawals of your savings accounts with the daily books.' },
  { icon: BarChart3, title: 'Reports', text: 'Daily, monthly and yearly sales and profit, ready when you need them.' },
  { icon: DatabaseBackup, title: 'Backup & restore', text: 'Save all your data in one file and restore it on a new computer in a minute.' },
]

const steps = [
  { title: 'Download and install', text: 'Install RestroDesk on the Windows computer at your counter.' },
  { title: 'Sign in once', text: 'Use the mobile number and password you received. This one time needs internet.' },
  { title: 'Work offline', text: 'Bill, print and manage your restaurant. No internet needed for daily work.' },
]

const faqs = [
  {
    q: 'Do I need internet every day?',
    a: 'No. Internet is needed only to sign in for the first time and to renew your plan. All daily billing works offline.',
  },
  {
    q: 'Where is my data stored?',
    a: 'Only on your own computer. Your bills, menu and staff records are never uploaded to any server.',
  },
  {
    q: 'Can I use it on two computers?',
    a: 'One restaurant account works on one computer. To move to a new computer, take a backup, ask us to reset the device, sign in on the new computer and restore the backup.',
  },
  {
    q: 'What happens when my plan ends?',
    a: 'Billing locks, but your data stays safe on your computer. After we renew your plan, connect to the internet once and everything opens again.',
  },
]

function DownloadButton({ large = false }) {
  const size = large ? 'px-7 py-4 text-base' : 'px-5 py-2.5 text-sm'
  const ready = !!DOWNLOAD.url

  if (!ready) {
    return (
      <span
        className={`inline-flex cursor-not-allowed items-center gap-2 rounded-xl bg-slate-200 font-bold text-slate-500 ${size}`}
      >
        <Download size={large ? 20 : 16} /> Download coming soon
      </span>
    )
  }

  return (
    <a
      href={DOWNLOAD.url}
      className={`inline-flex items-center gap-2 rounded-xl bg-orange-600 font-bold text-white shadow-lg shadow-orange-600/25 transition hover:bg-orange-700 ${size}`}
    >
      <Download size={large ? 20 : 16} /> Download for Windows
    </a>
  )
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      <header className="sticky top-0 z-10 border-b border-slate-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-orange-600 text-white">
              <UtensilsCrossed size={18} />
            </div>

            <span className="font-display text-lg font-extrabold">RestroDesk</span>
          </div>

          <DownloadButton />
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pt-20">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-orange-700">
              <WifiOff size={13} /> Works without internet
            </span>

            <h1 className="font-display mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">
              Restaurant billing that never waits for the internet
            </h1>

            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
              RestroDesk is billing and accounting software for restaurants. Install it on your counter computer,
              and bills, menu, expenses and staff all stay with you, on your own PC.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <DownloadButton large />

              <p className="text-sm text-slate-500">
                Windows 10 / 11 · 64-bit
                <br />
                Version {DOWNLOAD.version} · {DOWNLOAD.size}
              </p>
            </div>
          </div>

          <div className="mt-12 grid gap-3 sm:grid-cols-3">
            {[
              { icon: HardDrive, title: 'Your data, your computer', text: 'Nothing is uploaded. Records live on your PC.' },
              { icon: WifiOff, title: 'Internet only to sign in', text: 'Daily work needs no connection at all.' },
              { icon: ShieldCheck, title: 'Safe if the plan ends', text: 'Billing locks, your data stays untouched.' },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5">
                <Icon size={20} className="text-orange-600" />
                <b className="mt-3 block">{title}</b>
                <p className="mt-1 text-sm leading-6 text-slate-500">{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-y border-slate-100 bg-slate-50">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <h2 className="font-display text-3xl font-extrabold">Everything the counter needs</h2>
            <p className="mt-2 max-w-xl text-slate-500">One app for billing, books and staff. No extra tools to buy.</p>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {features.map(({ icon: Icon, title, text }) => (
                <div key={title} className="rounded-2xl border border-slate-200 bg-white p-5">
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-orange-50 text-orange-600">
                    <Icon size={20} />
                  </div>

                  <b className="mt-4 block">{title}</b>
                  <p className="mt-1.5 text-sm leading-6 text-slate-500">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="font-display text-3xl font-extrabold">Start in three steps</h2>

          <ol className="mt-10 grid gap-6 sm:grid-cols-3">
            {steps.map((step, index) => (
              <li key={step.title} className="relative rounded-2xl border border-slate-200 p-6">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-orange-600 font-display text-sm font-extrabold text-white">
                  {index + 1}
                </span>

                <b className="mt-4 block text-lg">{step.title}</b>
                <p className="mt-1.5 text-sm leading-6 text-slate-500">{step.text}</p>
              </li>
            ))}
          </ol>

          <div className="mt-10 rounded-2xl bg-slate-900 p-7 text-white sm:flex sm:items-center sm:justify-between sm:gap-6">
            <div>
              <b className="text-xl">Ready to try RestroDesk?</b>
              <p className="mt-1 text-sm text-slate-300">
                Download the installer, then call us for your restaurant login.
              </p>
            </div>

            <div className="mt-5 sm:mt-0">
              <DownloadButton large />
            </div>
          </div>
        </section>

        <section className="border-t border-slate-100 bg-slate-50">
          <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
            <h2 className="font-display text-3xl font-extrabold">Questions</h2>

            <div className="mt-8 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
              {faqs.map(({ q, a }) => (
                <details key={q} className="group p-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold">
                    {q}
                    <span className="text-xl text-orange-600 transition group-open:rotate-45">+</span>
                  </summary>

                  <p className="mt-3 text-sm leading-6 text-slate-600">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="font-display text-3xl font-extrabold">Need a login or help?</h2>
          <p className="mt-2 text-slate-500">Your restaurant login is created by us. Get in touch and we will set you up.</p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <a
              href={`tel:${SUPPORT.phone.replace(/\s/g, '')}`}
              className="rounded-2xl border border-slate-200 p-5 transition hover:border-orange-300"
            >
              <Phone size={20} className="text-orange-600" />
              <b className="mt-3 block">Call us</b>
              <span className="text-sm text-slate-500">{SUPPORT.phone}</span>
            </a>

            <a
              href={`https://wa.me/${SUPPORT.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="rounded-2xl border border-slate-200 p-5 transition hover:border-orange-300"
            >
              <MessageCircle size={20} className="text-orange-600" />
              <b className="mt-3 block">WhatsApp</b>
              <span className="text-sm text-slate-500">Message us anytime</span>
            </a>

            <a
              href={`mailto:${SUPPORT.email}`}
              className="rounded-2xl border border-slate-200 p-5 transition hover:border-orange-300"
            >
              <Mail size={20} className="text-orange-600" />
              <b className="mt-3 block">Email</b>
              <span className="break-all text-sm text-slate-500">{SUPPORT.email}</span>
            </a>
          </div>

          <p className="mt-4 text-sm text-slate-400">{SUPPORT.hours}</p>
        </section>
      </main>

      <footer className="border-t border-slate-100">
        <div className="mx-auto max-w-6xl px-4 py-6 text-sm text-slate-400 sm:px-6">
          © {new Date().getFullYear()} RestroDesk. All rights reserved.
        </div>
      </footer>
    </div>
  )
}