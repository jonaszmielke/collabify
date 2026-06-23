import { defineSchema, defineTable } from 'convex/server'
import { v } from 'convex/values'

export const campaignStatus = v.union(
    v.literal('draft'),
    v.literal('active'),
    v.literal('completed')
)

export const platform = v.union(v.literal('tiktok'), v.literal('instagram'), v.literal('youtube'))

export const deliverableStatus = v.union(
    v.literal('assigned'),
    v.literal('draft_submitted'),
    v.literal('in_review'),
    v.literal('approved'),
    v.literal('posted')
)

export default defineSchema({
    campaigns: defineTable({
        name: v.string(),
        description: v.optional(v.string()),
        brand: v.optional(v.string()),
        status: campaignStatus,
    })
        .index('by_status', ['status'])
        .searchIndex('search_name', {
            searchField: 'name',
            filterFields: ['status'],
        }),

    influencers: defineTable({
        name: v.string(),
        handle: v.string(),
        platforms: v.array(platform),
    }).searchIndex('search_name', {
        searchField: 'name',
    }),

    deliverables: defineTable({
        campaignId: v.id('campaigns'),
        influencerId: v.id('influencers'),
        name: v.string(),
        status: deliverableStatus,
        draftUrl: v.optional(v.string()),
    })
        .index('by_campaign', ['campaignId'])
        .index('by_influencer', ['influencerId'])
        .index('by_campaign_influencer', ['campaignId', 'influencerId']),
})
