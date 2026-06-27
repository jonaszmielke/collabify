import { api } from '@/convex/_generated/api'
import { convexAuthNextjsToken } from '@convex-dev/auth/nextjs/server'
import { fetchQuery } from 'convex/nextjs'
import { cache } from 'react'

/**
 * Server-side fetch of the signed-in user. `cache()` dedupes the call across the
 * app layout (for the Header) and the home page (for role routing) within one
 * request. Returns null when unauthenticated.
 */
export const getCurrentUserServer = cache(async () => {
    try {
        const token = await convexAuthNextjsToken()
        return await fetchQuery(api.users.getCurrentUser, {}, { token })
    } catch {
        return null
    }
})
