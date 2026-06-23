import type { Doc, Id } from './_generated/dataModel'
import type { QueryCtx } from './_generated/server'
import { mutation, query } from './_generated/server'
import { UserRole } from '../types/user'
import { getAuthUserId } from '@convex-dev/auth/server'
import { v } from 'convex/values'

/** Returns the signed-in user (with a resolved profile-picture URL), or null. */
export const getCurrentUser = query({
    args: {},
    handler: async (ctx) => {
        const userId = await getAuthUserId(ctx)
        if (!userId) return null

        const user = await ctx.db.get(userId)
        if (!user) return null

        const imageUrl = user.image ? await ctx.storage.getUrl(user.image) : null
        return { ...user, imageUrl }
    },
})

/** Returns a short-lived upload URL for the signed-in user's profile picture. */
export const generateProfilePictureUploadUrl = mutation({
    args: {},
    handler: async (ctx) => {
        await requireUser(ctx)
        return await ctx.storage.generateUploadUrl()
    },
})

/** Sets (and replaces) the signed-in user's profile picture. */
export const setProfilePicture = mutation({
    args: { storageId: v.id('_storage') },
    handler: async (ctx, { storageId }) => {
        const user = await requireUser(ctx)

        // Clean up the previous image, if any.
        if (user.image) await ctx.storage.delete(user.image)

        await ctx.db.patch(user._id, { image: storageId })
    },
})

/** Loads the authenticated user or throws. */
export const requireUser = async (ctx: QueryCtx): Promise<Doc<'users'>> => {
    const userId = await getAuthUserId(ctx)
    if (!userId) throw new Error('Not authenticated')

    const user = await ctx.db.get(userId)
    if (!user) throw new Error('User not found')

    return user
}

/** Loads the authenticated user and asserts the AGENT role, or throws. */
export const requireAgent = async (ctx: QueryCtx): Promise<Doc<'users'>> => {
    const user = await requireUser(ctx)
    if (user.role !== UserRole.AGENT) throw new Error('Forbidden: agents only')

    return user
}

/** A user known to be an influencer — `influencerId` narrowed to non-optional. */
type InfluencerUser = Doc<'users'> & { influencerId: Id<'influencers'> }

/** Loads the authenticated user and asserts the INFLUENCER role + link, or throws. */
export const requireInfluencer = async (ctx: QueryCtx): Promise<InfluencerUser> => {
    const user = await requireUser(ctx)
    if (user.role !== UserRole.INFLUENCER || !user.influencerId)
        throw new Error('Forbidden: influencers only')

    return user as InfluencerUser
}

/** Asserts the signed-in influencer owns `deliverable` (is its assignee), or throws. */
export const requireAssignedInfluencer = async (
    ctx: QueryCtx,
    deliverable: Doc<'deliverables'>
): Promise<InfluencerUser> => {
    const user = await requireInfluencer(ctx)
    if (user.influencerId !== deliverable.influencerId)
        throw new Error('Forbidden: not your deliverable')

    return user
}
