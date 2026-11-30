import { useState } from 'react'
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  DatabaseBackup,
  Download,
  Filter,
  HardDrive,
  Mail,
  MessageCircle,
  Phone,
  PiggyBank,
  Printer,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  Users,
  UtensilsCrossed,
  Wallet,
  WifiOff,
} from 'lucide-react'

import { DOWNLOAD, SUPPORT } from '@/lib/appConfig'

const features = [
  {
    icon: ReceiptText,
    title: 'Fast billing',
    text: 'Make a bill in a few taps, with GST, discounts and dine-in, takeaway or delivery.',
    tag: 'POS Core',
    category: 'billing',
  },
  {
    icon: Printer,
    title: 'Thermal printing',
    text: 'Print slips on 58 mm, 80 mm or any paper width, straight to your printer.',
    tag: 'Direct Print',
    category: 'billing',
  },
  {
    icon: UtensilsCrossed,
    title: 'Menu & GST',
    text: 'Dishes, portions and prices in one place. Switch a dish off without losing old bills.',
    tag: 'Tax Ready',
    category: 'billing',
  },
  {
    icon: Wallet,
    title: 'Expenses & daybook',
    text: 'Record every expense and see the day’s cash and UPI in a clear daybook.',
    tag: 'Cash + UPI',
    category: 'accounts',
  },
  {
    icon: PiggyBank,
    title: 'Pigmy & investment',
    text: 'Keep deposits and withdrawals of your savings accounts with the daily books.',
    tag: 'Savings',
    category: 'accounts',
  },
  {
    icon: BarChart3,
    title: 'Reports',
    text: 'Daily, monthly and yearly sales and profit, ready when you need them.',
    tag: 'Insights',
    category: 'accounts',
  },
  {
    icon: Users,
    title: 'Staff & salary',
    text: 'Staff profiles, advances and salary payments tracked month by month.',
    tag: 'Team Log',
    category: 'team',
  },
  {
    icon: DatabaseBackup,
    title: 'Backup & restore',
    text: 'Save all your data in one file and restore it on a new computer in a minute.',
    tag: '1-File Safe',
    category: 'team',
  },
]

const filterTabs = [
  { id: 'all', label: 'All Suite (8)' },
  { id: 'billing', label: 'Billing & Menu' },
  { id: 'accounts', label: 'Books & Reports' },
  { id: 'team', label: 'Staff & Backup' },
]

const steps = [
  {
    number: '01',
    title: 'Download and install',
    text: 'Install billLezzet on the Windows computer at your counter.',
    badge: 'Windows 10 / 11',
  },
  {
    number: '02',
    title: 'Sign in once',
    text: 'Use the mobile number and password you received. This one time needs internet.',
    badge: 'One-time setup',
  },
  {
    number: '03',
    title: 'Work offline',
    text: 'Bill, print and manage your restaurant. No internet needed for daily work.',
    badge: 'Zero lag',
  },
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
        className={`inline-flex cursor-not-allowed items-center gap-2 rounded-xl border border-slate-200/80 bg-white/70 font-bold text-slate-400 backdrop-blur-md ${size}`}
      >
        <Download size={large ? 20 : 16} /> Download coming soon
      </span>
    )
  }

  return (
    <a
      href={DOWNLOAD.url}
      className={`group relative inline-flex items-center gap-2.5 overflow-hidden rounded-xl bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 font-bold text-white shadow-lg shadow-orange-600/25 ring-1 ring-white/30 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-orange-600/35 active:translate-y-0 ${size}`}
    >
      <Download
        size={large ? 20 : 16}
        className="transition-transform duration-300 group-hover:translate-y-0.5"
      />
      <span>Download for Windows</span>
      <ArrowRight
        size={large ? 18 : 15}
        className="transition-transform duration-300 group-hover:translate-x-1"
      />
    </a>
  )
}

function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState(0)

  return (
    <div className="mt-8 space-y-3">
      {faqs.map(({ q, a }, index) => {
        const isOpen = openIndex === index

        return (
          <div
            key={q}
            className={`overflow-hidden rounded-2xl border backdrop-blur-md transition-all duration-300 ${
              isOpen
                ? 'border-orange-300/80 bg-white/95 shadow-md shadow-orange-950/5'
                : 'border-white/80 bg-white/65 hover:border-orange-200/80 hover:bg-white/90'
            }`}
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : index)}
              aria-expanded={isOpen}
              className="flex w-full cursor-pointer items-center justify-between gap-4 p-5 text-left font-bold text-slate-900"
            >
              <span className="pr-2">{q}</span>
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-full transition-all duration-300 ${
                  isOpen
                    ? 'rotate-180 bg-orange-600 text-white'
                    : 'bg-orange-50/90 text-orange-600'
                }`}
              >
                <ChevronDown size={18} />
              </span>
            </button>

            <div
              className={`grid transition-all duration-300 ease-out ${
                isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden">
                <p className="border-t border-slate-100/90 px-5 pb-5 pt-3 text-sm leading-6 text-slate-600">
                  {a}
                </p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default function LandingPage() {
  const [activeCategory, setActiveCategory] = useState('all')
  const iconSrc = `${import.meta.env.BASE_URL}icon.png`

  const filteredFeatures =
    activeCategory === 'all'
      ? features
      : features.filter((item) => item.category === activeCategory)

  return (
    <div className="min-h-screen bg-[#fffdfb] text-slate-900 selection:bg-orange-100 selection:text-orange-900">
      <style>{`
        @keyframes floatSlow {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-float-slow {
          animation: floatSlow 4.5s ease-in-out infinite;
        }
        .animate-fade-up {
          animation: fadeUp 0.65s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .glass-panel {
          background: rgba(255, 255, 255, 0.72);
          backdrop-filter: blur(14px) saturate(140%);
          -webkit-backdrop-filter: blur(14px) saturate(140%);
          box-shadow:
            0 10px 30px -12px rgba(15, 23, 42, 0.08),
            inset 0 1px 0 0 rgba(255, 255, 255, 0.9);
        }
        .glass-card {
          background: rgba(255, 255, 255, 0.78);
          backdrop-filter: blur(12px) saturate(135%);
          -webkit-backdrop-filter: blur(12px) saturate(135%);
          box-shadow:
            0 8px 24px -10px rgba(15, 23, 42, 0.06),
            inset 0 1px 0 0 rgba(255, 255, 255, 0.85);
        }
      `}</style>

      {/* Sticky Glass Header */}
      <header className="sticky top-0 z-20 border-b border-orange-200/50 bg-white/75 backdrop-blur-xl supports-[backdrop-filter]:bg-white/65">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <a href="#" className="flex items-center gap-2.5">
                <div className="grid h-10 w-10 place-items-center overflow-hidden rounded-xl transition-transform duration-300 hover:scale-105">              <img
                src={iconSrc}
                alt="billLezzet logo"
                className="h-full w-full object-contain"
              />
            </div>

            <div>
              <span className="font-display block text-lg font-extrabold tracking-tight text-slate-900">
                billLezzet
              </span>
              <span className="hidden text-[11px] font-medium text-emerald-700 sm:inline-flex sm:items-center sm:gap-1">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                Offline Counter POS
              </span>
            </div>
          </a>

          <nav className="hidden items-center gap-6 text-sm font-semibold text-slate-600 md:flex">
            <a href="#features" className="transition-colors hover:text-orange-600">
              Features
            </a>
            <a href="#setup" className="transition-colors hover:text-orange-600">
              Setup
            </a>
            <a href="#faq" className="transition-colors hover:text-orange-600">
              FAQ
            </a>
            <a href="#support" className="transition-colors hover:text-orange-600">
              Support
            </a>
          </nav>

          <DownloadButton />
        </div>
      </header>

      <main>
        {/* Hero Section with Glass & Ambient Light Filters */}
        <section className="relative overflow-hidden border-b border-orange-100/80 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-orange-100/80 via-amber-50/50 to-white">
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-orange-300/25 blur-3xl" />
          <div className="pointer-events-none absolute -left-24 top-40 h-72 w-72 rounded-full bg-amber-200/30 blur-3xl" />
          <div className="pointer-events-none absolute bottom-10 right-1/3 h-64 w-64 rounded-full bg-rose-200/20 blur-3xl" />

          <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 sm:pb-20 sm:pt-16">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="animate-fade-up lg:col-span-7">
                <div className="glass-panel inline-flex items-center gap-2 rounded-full border border-orange-200/80 px-3.5 py-1.5 text-xs font-bold text-orange-700">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-500 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-orange-600" />
                  </span>
                  <WifiOff size={13} />
                  Works without internet
                </div>

                <h1 className="font-display mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
                  Restaurant billing that{' '}
                  <span className="bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 bg-clip-text text-transparent">
                    never waits
                  </span>{' '}
                  for the internet
                </h1>

                <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
                  billLezzet is billing and accounting software for restaurants. Install it on your counter computer,
                  and bills, menu, expenses and staff all stay with you, on your own PC.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <DownloadButton large />

                  <div className="glass-panel rounded-xl border border-white/90 px-3.5 py-2 text-xs text-slate-600">
                    <span className="font-semibold text-slate-800">Windows 10 / 11 · 64-bit</span>
                    <br />
                    Version {DOWNLOAD.version} · {DOWNLOAD.size}
                  </div>
                </div>
              </div>

              {/* Glass Counter Preview Card */}
              <div className="animate-float-slow lg:col-span-5">
                <div className="glass-panel rounded-3xl border border-white/90 p-5 sm:p-6">
                  <div className="flex items-center justify-between border-b border-slate-200/70 pb-4">
                    <div className="flex items-center gap-2.5">
                      <div className="grid h-9 w-9 place-items-center overflow-hidden rounded-xl bg-orange-50/90 p-1.5 ring-1 ring-orange-200/60">
                        <img
                          src={iconSrc}
                          alt="billLezzet counter icon"
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">Counter #01 · Local PC</p>
                        <p className="text-xs text-slate-500">Instant thermal slip ready</p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50/90 px-2.5 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200/70">
                      <Sparkles size={12} /> Offline Ready
                    </span>
                  </div>

                  <div className="mt-4 space-y-2.5 text-sm">
                    <div className="flex items-center justify-between rounded-xl border border-white/80 bg-white/70 px-3.5 py-2.5 backdrop-blur-sm">
                      <span className="font-medium text-slate-700">2× Paneer Tikka Roll</span>
                      <span className="font-bold text-slate-900">₹280</span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl border border-white/80 bg-white/70 px-3.5 py-2.5 backdrop-blur-sm">
                      <span className="font-medium text-slate-700">1× Masala Chai Flask</span>
                      <span className="font-bold text-slate-900">₹120</span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl border border-dashed border-orange-300/80 bg-orange-50/75 px-3.5 py-2.5 backdrop-blur-sm">
                      <span className="text-xs font-semibold text-orange-800">GST + Daybook Sync</span>
                      <span className="text-sm font-extrabold text-orange-600">₹420 Paid</span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between pt-2 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 size={14} className="text-emerald-600" />
                      Stored locally on hard drive
                    </span>
                    <span className="font-semibold text-slate-700">80mm Slip</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 3 Glass Trust Pillars */}
            <div className="mt-12 grid gap-4 sm:grid-cols-3">
              {[
                {
                  icon: HardDrive,
                  title: 'Your data, your computer',
                  text: 'Nothing is uploaded. Records live on your PC.',
                },
                {
                  icon: WifiOff,
                  title: 'Internet only to sign in',
                  text: 'Daily work needs no connection at all.',
                },
                {
                  icon: ShieldCheck,
                  title: 'Safe if the plan ends',
                  text: 'Billing locks, your data stays untouched.',
                },
              ].map(({ icon: Icon, title, text }) => (
                <div
                  key={title}
                  className="glass-card group rounded-2xl border border-white/90 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-orange-200/90 hover:bg-white/90"
                >
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-orange-50/90 text-orange-600 ring-1 ring-orange-200/50 transition-colors duration-300 group-hover:bg-orange-600 group-hover:text-white">
                    <Icon size={20} />
                  </div>
                  <b className="mt-3.5 block text-slate-900">{title}</b>
                  <p className="mt-1 text-sm leading-6 text-slate-600">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Grid with Interactive Glass Filter Bar */}
        <section
          id="features"
          className="relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-b from-slate-50 via-orange-50/25 to-slate-50"
        >
          <div className="pointer-events-none absolute left-1/4 top-10 h-72 w-72 rounded-full bg-orange-200/25 blur-3xl" />
          <div className="pointer-events-none absolute bottom-10 right-1/4 h-72 w-72 rounded-full bg-amber-200/25 blur-3xl" />

          <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-orange-600">
                  All-in-one Counter Suite
                </span>
                <h2 className="font-display mt-1 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                  Everything the counter needs
                </h2>
              </div>
              <p className="max-w-md text-sm leading-6 text-slate-600">
                One app for billing, books and staff. Filter by module or browse the complete counter suite.
              </p>
            </div>

            {/* Glass Filter Pills */}
            <div className="glass-panel mt-8 inline-flex flex-wrap items-center gap-2 rounded-2xl border border-white/90 p-1.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold text-slate-500">
                <Filter size={14} className="text-orange-600" />
                Filter:
              </span>
              {filterTabs.map((tab) => {
                const active = activeCategory === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveCategory(tab.id)}
                    className={`cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all duration-200 ${
                      active
                        ? 'bg-gradient-to-r from-orange-600 to-amber-500 text-white shadow-sm shadow-orange-600/25'
                        : 'text-slate-600 hover:bg-white/80 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                )
              })}
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {filteredFeatures.map(({ icon: Icon, title, text, tag }) => (
                <div
                  key={title}
                  className="glass-card group flex flex-col justify-between rounded-2xl border border-white/90 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-orange-200/90 hover:bg-white/95"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="grid h-11 w-11 place-items-center rounded-xl bg-orange-50/90 text-orange-600 ring-1 ring-orange-200/50 transition-all duration-300 group-hover:scale-105 group-hover:bg-orange-600 group-hover:text-white">
                        <Icon size={20} />
                      </div>
                      <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200/70 transition-colors group-hover:bg-orange-50 group-hover:text-orange-700">
                        {tag}
                      </span>
                    </div>

                    <b className="mt-4 block text-base text-slate-900">{title}</b>
                    <p className="mt-1.5 text-sm leading-6 text-slate-600">{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3 Steps & Glass CTA Banner */}
        <section id="setup" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="max-w-xl">
            <span className="text-xs font-extrabold uppercase tracking-wider text-orange-600">
              Quick Setup
            </span>
            <h2 className="font-display mt-1 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Start in three steps
            </h2>
          </div>

          <ol className="relative mt-10 grid gap-6 sm:grid-cols-3">
            {steps.map((step) => (
              <li
                key={step.title}
                className="glass-card group relative rounded-2xl border border-white/90 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-orange-200/90 hover:bg-white/95"
              >
                <div className="flex items-center justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-orange-600 to-amber-500 font-display text-sm font-extrabold text-white shadow-sm shadow-orange-600/20">
                    {step.number}
                  </span>
                  <span className="rounded-full bg-orange-50/90 px-2.5 py-1 text-[11px] font-bold text-orange-700 ring-1 ring-orange-200/60">
                    {step.badge}
                  </span>
                </div>

                <b className="mt-5 block text-lg text-slate-900">{step.title}</b>
                <p className="mt-1.5 text-sm leading-6 text-slate-600">{step.text}</p>
              </li>
            ))}
          </ol>

          <div className="relative mt-12 overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-r from-slate-950 via-slate-900 to-orange-950 p-7 text-white shadow-xl sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-9">
            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-orange-500/25 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-16 left-1/3 h-44 w-44 rounded-full bg-amber-400/15 blur-2xl" />
            <div className="relative">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-orange-300 backdrop-blur-md">
                <Sparkles size={13} /> Counter Ready in Minutes
              </span>
              <b className="mt-3 block text-2xl font-extrabold tracking-tight">
                Ready to try billLezzet?
              </b>
              <p className="mt-1.5 text-sm text-slate-300">
                Download the installer, then call us for your restaurant login.
              </p>
            </div>

            <div className="relative mt-6 shrink-0 sm:mt-0">
              <DownloadButton large />
            </div>
          </div>
        </section>

        {/* Interactive FAQ Accordion */}
        <section
          id="faq"
          className="relative overflow-hidden border-t border-slate-200/70 bg-gradient-to-b from-slate-50/90 to-orange-50/30"
        >
          <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20">
            <span className="text-xs font-extrabold uppercase tracking-wider text-orange-600">
              FAQ
            </span>
            <h2 className="font-display mt-1 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Questions
            </h2>

            <FaqAccordion />
          </div>
        </section>

        {/* Contact / Support */}
        <section id="support" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <span className="text-xs font-extrabold uppercase tracking-wider text-orange-600">
            Onboarding & Support
          </span>
          <h2 className="font-display mt-1 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Need a login or help?
          </h2>
          <p className="mt-2 text-slate-600">
            Your restaurant login is created by us. Get in touch and we will set you up.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <a
              href={`tel:${SUPPORT.phone.replace(/\s/g, '')}`}
              className="glass-card group rounded-2xl border border-white/90 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-orange-300 hover:bg-white/95"
            >
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-orange-50 text-orange-600 ring-1 ring-orange-200/50 transition-colors group-hover:bg-orange-600 group-hover:text-white">
                <Phone size={20} />
              </div>
              <b className="mt-3.5 block text-slate-900">Call us</b>
              <span className="mt-0.5 block text-sm text-slate-600">{SUPPORT.phone}</span>
            </a>

            <a
              href={`https://wa.me/${SUPPORT.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="glass-card group rounded-2xl border border-white/90 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-orange-300 hover:bg-white/95"
            >
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-orange-50 text-orange-600 ring-1 ring-orange-200/50 transition-colors group-hover:bg-orange-600 group-hover:text-white">
                <MessageCircle size={20} />
              </div>
              <b className="mt-3.5 block text-slate-900">WhatsApp</b>
              <span className="mt-0.5 block text-sm text-slate-600">Message us anytime</span>
            </a>

            <a
              href={`mailto:${SUPPORT.email}`}
              className="glass-card group rounded-2xl border border-white/90 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-orange-300 hover:bg-white/95"
            >
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-orange-50 text-orange-600 ring-1 ring-orange-200/50 transition-colors group-hover:bg-orange-600 group-hover:text-white">
                <Mail size={20} />
              </div>
              <b className="mt-3.5 block text-slate-900">Email</b>
              <span className="mt-0.5 block break-all text-sm text-slate-600">{SUPPORT.email}</span>
            </a>
          </div>

          <p className="mt-5 text-sm text-slate-500">{SUPPORT.hours}</p>
        </section>
      </main>

      {/* Full Website Footer */}
      <footer className="relative overflow-hidden border-t border-slate-200/80 bg-gradient-to-b from-white to-slate-50/90">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="grid gap-10 md:grid-cols-12">
            {/* Brand Summary */}
            <div className="md:col-span-5">
              <div className="flex items-center gap-2.5">
                <div className="grid h-10 w-10 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-orange-600 to-amber-500 p-1.5 shadow-sm shadow-orange-600/20">
                  <img
                    src={iconSrc}
                    alt="billLezzet logo"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div>
                  <span className="font-display block text-lg font-extrabold tracking-tight text-slate-900">
                    billLezzet
                  </span>
                  <span className="block text-xs font-medium text-slate-500">
                    Offline Windows Counter POS
                  </span>
                </div>
              </div>

              <p className="mt-4 max-w-sm text-sm leading-6 text-slate-600">
                Built for restaurant counters that need fast billing, thermal printing, daily cash and UPI books,
                staff tracking, and full local data control without internet dependency.
              </p>

              <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-200/80 bg-emerald-50/80 px-3 py-1 text-xs font-semibold text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Local PC Storage · Windows 10 / 11 (64-bit)
              </div>
            </div>

            {/* Product Links */}
            <div className="md:col-span-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
                Product
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
                <li>
                  <a href="#features" className="transition-colors hover:text-orange-600">
                    Counter Suite
                  </a>
                </li>
                <li>
                  <a href="#setup" className="transition-colors hover:text-orange-600">
                    3-Step Setup
                  </a>
                </li>
                <li>
                  <a href="#faq" className="transition-colors hover:text-orange-600">
                    Frequently Asked Questions
                  </a>
                </li>
                <li>
                  {DOWNLOAD.url ? (
                    <a
                      href={DOWNLOAD.url}
                      className="font-semibold text-orange-600 transition-colors hover:text-orange-700"
                    >
                      Download Installer (v{DOWNLOAD.version})
                    </a>
                  ) : (
                    <span className="text-slate-400">Installer coming soon</span>
                  )}
                </li>
              </ul>
            </div>

            {/* Support & Contact */}
            <div className="md:col-span-4">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
                Onboarding & Helpdesk
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
                <li>
                  <a
                    href={`tel:${SUPPORT.phone.replace(/\s/g, '')}`}
                    className="transition-colors hover:text-orange-600"
                  >
                    Phone: {SUPPORT.phone}
                  </a>
                </li>
                <li>
                  <a
                    href={`https://wa.me/${SUPPORT.whatsapp}`}
                    target="_blank"
                    rel="noreferrer"
                    className="transition-colors hover:text-orange-600"
                  >
                    WhatsApp Desk
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${SUPPORT.email}`}
                    className="break-all transition-colors hover:text-orange-600"
                  >
                    {SUPPORT.email}
                  </a>
                </li>
                <li className="text-xs text-slate-500">{SUPPORT.hours}</li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-200/80 pt-6 text-xs text-slate-500 sm:flex-row">
            <span>© {new Date().getFullYear()} billLezzet. All rights reserved.</span>
            <span>Fast billing · Local books · Built for offline restaurant counters</span>
          </div>
        </div>
      </footer>
    </div>
  )
}