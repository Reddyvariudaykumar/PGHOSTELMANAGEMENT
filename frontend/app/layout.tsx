import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'PG Manager',
  description: 'Multi-tenant PG/Hostel Management System',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
