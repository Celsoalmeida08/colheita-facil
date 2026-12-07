import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'ColheitaFácil - Marketplace B2B de Hortifrúti',
  description: 'Marketplace B2B de compra coletiva de hortifrúti',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  )
}
