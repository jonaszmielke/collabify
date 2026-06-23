import type { Metadata } from 'next'
import { Hanken_Grotesk, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import { ConvexClientProvider } from '@/components/ConvexProvider'
import { ConvexAuthNextjsServerProvider } from '@convex-dev/auth/nextjs/server'

const hankenGrotesk = Hanken_Grotesk({
    variable: '--font-hanken',
    subsets: ['latin'],
})

const jetbrainsMono = JetBrains_Mono({
    variable: '--font-jetbrains',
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
        <ConvexAuthNextjsServerProvider>
            <html
                lang="en"
                className={`${hankenGrotesk.variable} ${jetbrainsMono.variable} min-h-screen antialiased`}
            >
                <body className="flex min-h-screen flex-col">
                    <ConvexClientProvider>{children}</ConvexClientProvider>
                </body>
            </html>
        </ConvexAuthNextjsServerProvider>
    )
}

export default RootLayout
