import React from 'react'
import ReactDOM from 'react-dom/client'

import App from '@/app/App'
import ToastViewport from '@/components/ui/ToastViewport'
import { loadOwnerDemo, loadRevenueDemo, clearDemo, demoReport } from '@/lib/seedDemo'

import { getText, isDesktopApp, removeLocal, setText } from '@/lib/localStore'

import '@/styles/index.css'

// Auto-seed demo data once on first visit (browser testing only, never in the Windows app).
const DEMO_FLAG = 'restrodesk_demo_seeded_v1'
if (!isDesktopApp() && !getText(DEMO_FLAG)) {
  // Note: Ensure loadOwnerDemo() in src/lib/seedDemo.js doesn't block with window.confirm() when auto-seeding
  loadOwnerDemo(true)
  loadRevenueDemo()
  setText(DEMO_FLAG, '1')
}

window.restroDemo = {
  load: loadOwnerDemo,
  revenue: loadRevenueDemo,
  clear: () => {
    removeLocal(DEMO_FLAG)
    clearDemo()
  },
  report: demoReport,
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <ToastViewport />
  </React.StrictMode>
)