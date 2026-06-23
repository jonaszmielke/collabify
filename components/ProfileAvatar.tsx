'use client'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { api } from '@/convex/_generated/api'
import { useAuthActions } from '@convex-dev/auth/react'
import { useQuery } from 'convex/react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

const initialsOf = (name?: string | null) => {
    if (!name) return '?'
    return name
        .split(' ')
        .map((part) => part[0])
        .filter(Boolean)
        .slice(0, 2)
        .join('')
        .toUpperCase()
}

export const ProfileAvatar = () => {
    const user = useQuery(api.users.getCurrentUser)
    const { signOut } = useAuthActions()
    const router = useRouter()

    const handleSignOut = async () => {
        await signOut()
        router.push('/signin')
    }

    return (
        <DropdownMenu modal={false}>
            <DropdownMenuTrigger
                aria-label="Open account menu"
                className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
                <Avatar>
                    {user?.imageUrl && <AvatarImage src={user.imageUrl} alt={user.name ?? ''} />}
                    <AvatarFallback>{initialsOf(user?.name)}</AvatarFallback>
                </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
                <DropdownMenuItem render={<Link href="/profile" />}>Profile</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut}>Sign out</DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
