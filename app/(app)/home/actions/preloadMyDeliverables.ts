import { api } from '@/convex/_generated/api'
import { convexAuthNextjsToken } from '@convex-dev/auth/nextjs/server'
import { preloadQuery } from 'convex/nextjs'
import { cache } from 'react'

export const preloadMyDeliverables = cache(async () => {
    const token = await convexAuthNextjsToken()
    return await preloadQuery(api.deliverables.getMyDeliverables, {}, { token })
})
