import { CampaignStatus } from '../types/campaign'
import type { Id } from './_generated/dataModel'
import { mutation, query } from './_generated/server'
import { deriveStatus, getLatestSubmission } from './deliverables'
import { campaignStatus } from './schema'
import { requireAgent, requireUser } from './users'
import { paginationOptsValidator } from 'convex/server'
import { v } from 'convex/values'

export const createCampaign = mutation({
    args: { name: v.string(), description: v.optional(v.string()), brand: v.optional(v.string()) },
    handler: async (ctx, args) => {
        await requireAgent(ctx)

        const campaign = {
            name: args.name,
            description: args.description,
            brand: args.brand,
            status: CampaignStatus.DRAFT,
        }

        const id = await ctx.db.insert('campaigns', campaign)

        return { id }
    },
})

export const getCampaignById = query({
    args: { id: v.id('campaigns') },
    handler: async (ctx, args) => {
        await requireUser(ctx)

        const campaign = await ctx.db.get(args.id)

        if (!campaign) return null

        const deliverables = await ctx.db
            .query('deliverables')
            .withIndex('by_campaign_influencer', (q) => q.eq('campaignId', args.id))
            .collect()

        // Status is derived from each deliverable's latest submission round
        const withStatus = await Promise.all(
            deliverables.map(async (deliverable) => ({
                deliverable,
                status: deriveStatus(deliverable, await getLatestSubmission(ctx, deliverable._id)),
            }))
        )

        const byInfluencer = new Map<
            Id<'influencers'>,
            {
                id: Id<'deliverables'>
                name: string
                status: ReturnType<typeof deriveStatus>
            }[]
        >()

        for (const { deliverable, status } of withStatus) {
            const group = byInfluencer.get(deliverable.influencerId) ?? []
            group.push({ id: deliverable._id, name: deliverable.name, status })
            byInfluencer.set(deliverable.influencerId, group)
        }

        const grouped = await Promise.all(
            [...byInfluencer.entries()].map(async ([influencerId, items]) => {
                const influencer = await ctx.db.get(influencerId)
                return {
                    influencer: influencer
                        ? { name: influencer.name, handle: influencer.handle }
                        : null,
                    deliverables: items,
                }
            })
        )

        return { ...campaign, deliverables: grouped }
    },
})

export const getCampaignsList = query({
    args: {
        paginationOpts: paginationOptsValidator,
        search: v.optional(v.string()),
        status: v.optional(campaignStatus),
    },
    handler: async (ctx, { paginationOpts, search, status }) => {
        await requireUser(ctx)

        const query = search
            ? ctx.db.query('campaigns').withSearchIndex('search_name', (q) => {
                  const matched = q.search('name', search)
                  return status ? matched.eq('status', status) : matched
              })
            : status
              ? ctx.db
                    .query('campaigns')
                    .withIndex('by_status', (q) => q.eq('status', status))
                    .order('desc')
              : ctx.db.query('campaigns').order('desc')

        return await query.paginate(paginationOpts)
    },
})
