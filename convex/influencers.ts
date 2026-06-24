import type { Id } from './_generated/dataModel'
import type { QueryCtx } from './_generated/server'
import { mutation, query } from './_generated/server'
import { sendInviteEmail } from './invites'
import { requireAgent, requireUser } from './users'
import { paginationOptsValidator } from 'convex/server'
import { v } from 'convex/values'

/** An influencer has "joined" once a user account links back to their record. */
const hasJoined = async (ctx: QueryCtx, influencerId: Id<'influencers'>): Promise<boolean> => {
    const linkedUser = await ctx.db
        .query('users')
        .withIndex('by_influencer', (q) => q.eq('influencerId', influencerId))
        .first()
    return linkedUser !== null
}

export const createInfluencer = mutation({
    args: { name: v.string(), email: v.string() },
    handler: async (ctx, args) => {
        const agent = await requireAgent(ctx)

        // handle/platforms/etc. are filled in by the influencer when they accept
        // the invite and create an account.
        const id = await ctx.db.insert('influencers', {
            name: args.name,
            email: args.email,
        })

        // Mint a single-use invite token and email the setup link.
        const token = crypto.randomUUID()
        await ctx.db.insert('invites', { influencerId: id, token })
        await sendInviteEmail(ctx, {
            name: args.name,
            agentName: agent.name,
            email: args.email,
            token,
        })

        return { id }
    },
})

export const getInfluencerById = query({
    args: { id: v.id('influencers') },
    handler: async (ctx, args) => {
        await requireUser(ctx)

        const influencer = await ctx.db.get(args.id)

        if (!influencer) return null

        return { ...influencer, hasJoined: await hasJoined(ctx, influencer._id) }
    },
})

export const getInfluencersList = query({
    args: { paginationOpts: paginationOptsValidator, search: v.optional(v.string()) },
    handler: async (ctx, { paginationOpts, search }) => {
        await requireUser(ctx)

        const result = search
            ? await ctx.db
                  .query('influencers')
                  .withSearchIndex('search_name', (q) => q.search('name', search))
                  .paginate(paginationOpts)
            : await ctx.db.query('influencers').order('desc').paginate(paginationOpts)

        return {
            ...result,
            page: await Promise.all(
                result.page.map(async (influencer) => ({
                    ...influencer,
                    hasJoined: await hasJoined(ctx, influencer._id),
                }))
            ),
        }
    },
})
