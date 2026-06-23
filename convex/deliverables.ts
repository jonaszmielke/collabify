import { mutation } from './_generated/server'
import { requireAgent } from './users'
import { v } from 'convex/values'

export const addDeliverable = mutation({
    args: { name: v.string(), campaignId: v.id('campaigns'), influencerId: v.id('influencers') },
    handler: async (ctx, args) => {
        await requireAgent(ctx)

        const campaign = await ctx.db.get(args.campaignId)
        if (!campaign) throw new Error('Campaign not found')

        const influencer = await ctx.db.get(args.influencerId)
        if (!influencer) throw new Error('Influencer not found')

        const deliverable = {
            name: args.name,
            campaignId: args.campaignId,
            influencerId: args.influencerId,
            status: 'assigned' as const,
        }

        const id = await ctx.db.insert('deliverables', deliverable)

        return { id }
    },
})
