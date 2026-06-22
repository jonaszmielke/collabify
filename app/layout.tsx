import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import { ConvexClientProvider } from '@/components/ConvexProvider'

const geistSans = Geist({
    variable: '--font-geist-sans',
    subsets: ['latin'],
})

const geistMono = Geist_Mono({
    variable: '--font-geist-mono',
    subsets: ['latin'],
})

export const metadata: Metadata = {
    title: 'Collabify',
    description: 'Influencer collaboration automated',
}

const RootLayout = ({
    children,
}: Readonly<{
    children: React.ReactNode
}>) => {
    return (
        <html
            lang="en"
            className={`${geistSans.variable} ${geistMono.variable} min-h-screen antialiased`}
        >
            <body className="min-h-screen flex flex-col">
                <ConvexClientProvider>{children}</ConvexClientProvider>
            </body>
        </html>
    )
}

export default RootLayout
