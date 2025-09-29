import './globals.css'

export const metadata = {
  title: 'Vidtok Challenge',
  description: 'AI-powered video storyboard generator',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}