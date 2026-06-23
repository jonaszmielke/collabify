import { api } from '@/convex/_generated/api'
import { Id } from '@/convex/_generated/dataModel'
import { convexAuthNextjsToken } from '@convex-dev/auth/nextjs/server'
import { preloadQuery } from 'convex/nextjs'
import { cache } from 'react'
import { notFound } from 'next/navigation'

export const preloadCampaign = cache(async (id: string) => {
    try {
        const token = await convexAuthNextjsToken()
        const preloadedCampaign = await preloadQuery(
            api.campaigns.getCampaignById,
            { id: id as Id<'campaigns'> },
            { token }
        )

        if (!preloadedCampaign) notFound()
        return preloadedCampaign
    } catch {
        notFound() // TODO: add proper error display, not generic not found
    }
})
