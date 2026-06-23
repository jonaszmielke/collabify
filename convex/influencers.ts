import { mutation, query } from './_generated/server'
import { platform } from './schema'
import { requireAgent, requireUser } from './users'
import { paginationOptsValidator } from 'convex/server'
import { v } from 'convex/values'

export const createInfluencer = mutation({
    args: { name: v.string(), handle: v.string(), platforms: v.array(platform) },
    handler: async (ctx, args) => {
        await requireAgent(ctx)

        const influencer = {
            name: args.name,
            handle: args.handle,
            platforms: args.platforms,
        }
        const id = await ctx.db.insert('influencers', influencer)

        return { id }
    },
})

export const getInfluencerById = query({
    args: { id: v.id('influencers') },
    handler: async (ctx, args) => {
        await requireUser(ctx)

        const influencer = await ctx.db.get(args.id)

        if (!influencer) return null

        return { ...influencer }
    },
})

export const getInfluencersList = query({
    args: { paginationOpts: paginationOptsValidator, search: v.optional(v.string()) },
    handler: async (ctx, { paginationOpts, search }) => {
        await requireUser(ctx)

        if (search) {
            return await ctx.db
                .query('influencers')
                .withSearchIndex('search_name', (q) => q.search('name', search))
                .paginate(paginationOpts)
        }
        return await ctx.db.query('influencers').order('desc').paginate(paginationOpts)
    },
})
