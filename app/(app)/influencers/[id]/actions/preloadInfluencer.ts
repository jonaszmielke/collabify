import { api } from '@/convex/_generated/api'
import { Id } from '@/convex/_generated/dataModel'
import { convexAuthNextjsToken } from '@convex-dev/auth/nextjs/server'
import { preloadQuery } from 'convex/nextjs'
import { cache } from 'react'
import { notFound } from 'next/navigation'

export const preloadInfluencer = cache(async (id: string) => {
    try {
        const token = await convexAuthNextjsToken()
        const preloadedInfluencer = await preloadQuery(
            api.influencers.getInfluencerById,
            { id: id as Id<'influencers'> },
            { token }
        )

        if (!preloadedInfluencer) notFound()
        return preloadedInfluencer
    } catch {
        notFound() // TODO: add proper error display, not generic not found
    }
})
