import { api } from '@/convex/_generated/api'
import { FunctionReturnType } from 'convex/server'
import { ConvexError } from 'convex/values'

/** A clean, user-facing message for a caught mutation error — never leaks internals. */
export const errorMessage = (e: unknown): string =>
    e instanceof ConvexError && typeof e.data === 'string'
        ? e.data
        : 'Something went wrong. Please try again.'

export type Deliverable = NonNullable<
    FunctionReturnType<typeof api.deliverables.getDeliverableById>
>
export type Round = Deliverable['rounds'][number]
export type RoundMedia = Round['media']

export const initialsOf = (name?: string | null) => {
    if (!name) return '?'
    return name
        .split(' ')
        .map((part) => part[0])
        .filter(Boolean)
        .slice(0, 2)
        .join('')
        .toUpperCase()
}

export const timeAgo = (ms: number) => {
    const diff = Date.now() - ms
    const mins = Math.round(diff / 60000)
    if (mins < 1) return 'just now'
    if (mins < 60) return `${mins}m ago`
    const hours = Math.round(mins / 60)
    if (hours < 24) return `${hours}h ago`
    const days = Math.round(hours / 24)
    if (days === 1) return 'yesterday'
    if (days < 7) return `${days} days ago`
    return new Date(ms).toLocaleDateString()
}
