'use client'

import { cn } from '@/lib/utils'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

type NavLink = {
    name: string
    href: string
}

const links: NavLink[] = [
    { name: 'Home', href: '/home' },
    { name: 'Influencers', href: '/influencers' },
]

export const Header = () => {
    const pathname = usePathname()

    return (
        <header className="flex h-[60px] flex-none items-center justify-between border-b border-border bg-card px-[26px]">
            <Link href="/home" className="flex items-center gap-[9px]">
                <div className="flex size-[26px] items-center justify-center rounded-[7px] bg-primary">
                    <div className="size-[9px] rotate-45 rounded-[2px] bg-primary-foreground" />
                </div>
                <span className="text-[17px] font-bold tracking-tight text-foreground">
                    Collabify
                </span>
            </Link>

            <nav className="flex gap-1.5">
                {links.map((link) => {
                    const active =
                        pathname === link.href || pathname.startsWith(`${link.href}/`)
                    return (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={cn(
                                'flex h-[34px] items-center rounded-[9px] px-[15px] text-sm transition-colors',
                                active
                                    ? 'bg-accent-soft font-semibold text-accent-text'
                                    : 'font-medium text-muted-foreground hover:bg-muted'
                            )}
                        >
                            {link.name}
                        </Link>
                    )
                })}
            </nav>

            <div
                className="size-8 rounded-full"
                style={{
                    background:
                        'repeating-linear-gradient(135deg,#ece6da 0 5px,#e2dccd 5px 10px)',
                }}
            />
        </header>
    )
}
