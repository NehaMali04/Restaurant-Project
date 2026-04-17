import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Restaurant Analytics Dashboard',
  description: 'Food & Beverage Revenue Analytics',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ background: 'var(--bg)' }}>
        {/* Top header bar */}
        <header style={{ background: 'var(--teal)', borderBottom: '3px solid var(--teal-dark)' }}
          className="px-6 py-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded flex items-center justify-center"
            style={{ background: 'rgba(255,255,255,0.2)' }}>
            <span className="text-white text-sm font-bold">🍽</span>
          </div>
          <div>
            <h1 className="text-white font-bold text-base leading-tight">
              Food and Beverages Revenue Analysis Dashboard
            </h1>
            <p className="text-xs" style={{ color: 'rgba(255,255,255,0.7)' }}>
              Track revenue, orders, and performance across all restaurant locations
            </p>
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-4 py-6">{children}</main>
      </body>
    </html>
  )
}
