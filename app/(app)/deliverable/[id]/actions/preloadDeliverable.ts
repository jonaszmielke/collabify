import { api } from '@/convex/_generated/api'
import { Id } from '@/convex/_generated/dataModel'
import { convexAuthNextjsToken } from '@convex-dev/auth/nextjs/server'
import { preloadQuery } from 'convex/nextjs'
import { cache } from 'react'
import { notFound } from 'next/navigation'

export const preloadDeliverable = cache(async (id: string) => {
    try {
        const token = await convexAuthNextjsToken()
        const preloadedDeliverable = await preloadQuery(
            api.deliverables.getDeliverableById,
            { id: id as Id<'deliverables'> },
            { token }
        )

        if (!preloadedDeliverable) notFound()
        return preloadedDeliverable
    } catch {
        notFound() // TODO: add proper error display, not generic not found
    }
})
