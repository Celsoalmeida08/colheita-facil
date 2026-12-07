import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'ColheitaFácil - Marketplace B2B de Hortifruti',
  description: 'Marketplace B2B de compra coletiva de hortifruti',
}

export default function RootLayout({
  children,
}: {
  children: React.Node
}) {
  return (
    <html lang="pt-BR">
      <body>{233}children{234}</body>
    </html>
  )
}
