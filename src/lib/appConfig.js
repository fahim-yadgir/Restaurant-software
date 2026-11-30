// Edit these values before giving the app to a restaurant.
// They are shown on the "subscription expired" screen so the owner knows who to contact.
export const SUPPORT = {
  name: 'billLezzet  Support',
  phone: '+91 9172001155',
  whatsapp: '+91 9172001155', // country code + number, no "+" or spaces
  email: 'support@billLezzet .com',
  hours: 'Mon–Sat, 10:00 AM – 7:00 PM IST',
}

// Plan choices in the admin forms. Any number of days (1-3650) can also be typed as a custom plan.
export const PLAN_PRESETS = [
  { label: '1 day', days: 1 },
  { label: '7 days (trial)', days: 7 },
  { label: '1 month (30 days)', days: 30 },
  { label: '3 months (90 days)', days: 90 },
  { label: '6 months (180 days)', days: 180 },
  { label: '12 months (365 days)', days: 365 },
  { label: 'Lifetime (permanent)', days: 'lifetime' },
]

// Software name printed at the bottom of every bill.
export const APP_NAME = 'billLezzet  POS'

// Show a warning banner to the owner when this many days (or fewer) remain.
export const EXPIRY_WARNING_DAYS = 7

// Windows installer shown on the home page. After `npm run dist`, upload the .exe to R2 (or anywhere public)
// and paste its public link in `url`. While `url` is empty the button shows "coming soon".
export const DOWNLOAD = {
  url: 'https://pub-c5f2c048ba3240f98339908fdade8fea.r2.dev/billLezzet%20-setup-1.0.0.exe',
  version: '1.0.0',
  size: ' 105 MB',
}