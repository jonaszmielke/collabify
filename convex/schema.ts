import { CampaignStatus, Platform } from '../types/campaign'
import { DeliverableType, DerivedDeliverableStatus } from '../types/deliverable'
import { SubmissionStatus } from '../types/submission'
import { UserRole } from '../types/user'
import { authTables } from '@convex-dev/auth/server'
import { defineSchema, defineTable } from 'convex/server'
import { Infer, v } from 'convex/values'

export const campaignStatus = v.union(
    v.literal(CampaignStatus.DRAFT),
    v.literal(CampaignStatus.ACTIVE),
    v.literal(CampaignStatus.COMPLETED)
)

export const platform = v.union(
    v.literal(Platform.TIKTOK),
    v.literal(Platform.INSTAGRAM),
    v.literal(Platform.YOUTUBE)
)

export const deliverableType = v.union(
    v.literal(DeliverableType.POST),
    v.literal(DeliverableType.CAROUSEL),
    v.literal(DeliverableType.REEL),
    v.literal(DeliverableType.STORY),
    v.literal(DeliverableType.VIDEO)
)

export const submissionStatus = v.union(
    v.literal(SubmissionStatus.DRAFT),
    v.literal(SubmissionStatus.SUBMITTED),
    v.literal(SubmissionStatus.APPROVED),
    v.literal(SubmissionStatus.CHANGES_REQUESTED)
)

// Deliverable's media, `content` carries the media, discriminated by type.
export const mediaContent = v.union(
    v.object({ type: v.literal(DeliverableType.POST), imageId: v.optional(v.id('_storage')) }),
    v.object({
        type: v.union(v.literal(DeliverableType.VIDEO), v.literal(DeliverableType.REEL)),
        videoId: v.id('_storage'),
    }),
    v.object({ type: v.literal(DeliverableType.STORY), mediaId: v.optional(v.id('_storage')) }),
    v.object({
        type: v.literal(DeliverableType.CAROUSEL),
        imageIds: v.optional(v.array(v.id('_storage'))),
    })
)

export const derivedDeliverableStatus = v.union(
    v.literal(DerivedDeliverableStatus.ASSIGNED),
    v.literal(DerivedDeliverableStatus.DRAFT),
    v.literal(DerivedDeliverableStatus.IN_REVIEW),
    v.literal(DerivedDeliverableStatus.CHANGES_REQUESTED),
    v.literal(DerivedDeliverableStatus.APPROVED),
    v.literal(DerivedDeliverableStatus.POSTED)
)

// Drift guard: each validator's inferred type must equal its source enum.
// Adding an enum member without its v.literal collapses the entry to `never`,
// so `true as never` becomes a tsc error.
type Eq<A, B> = [A] extends [B] ? ([B] extends [A] ? true : never) : never
const _enumChecks = {
    campaignStatus: true as Eq<Infer<typeof campaignStatus>, CampaignStatus>,
    platform: true as Eq<Infer<typeof platform>, Platform>,
    deliverableType: true as Eq<Infer<typeof deliverableType>, DeliverableType>,
    submissionStatus: true as Eq<Infer<typeof submissionStatus>, SubmissionStatus>,
    derivedDeliverableStatus: true as Eq<
        Infer<typeof derivedDeliverableStatus>,
        DerivedDeliverableStatus
    >,
}
void _enumChecks

export default defineSchema({
    ...authTables,

    users: defineTable({
        name: v.optional(v.string()),
        email: v.optional(v.string()),
        emailVerificationTime: v.optional(v.number()),
        image: v.optional(v.id('_storage')),
        role: v.union(v.literal(UserRole.AGENT), v.literal(UserRole.INFLUENCER)),

        // Links the user to their influencer record.
        // Invariant enforced in code (requireInfluencer), flips agent -> influencer at invite time
        influencerId: v.optional(v.id('influencers')),
    })
        .index('email', ['email'])
        .index('by_influencer', ['influencerId']),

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
        email: v.string(),

        // Set by the influencer when they accept the invite and create an account
        handle: v.optional(v.string()),
        platforms: v.optional(v.array(platform)),
        bio: v.optional(v.string()),
    })
        .index('by_email', ['email'])
        .searchIndex('search_name', {
            searchField: 'name',
        }),

    // Single-use invite tokens used when an agent creates an influencer.
    // The token travels in the emailed setup link, consumed on acceptance.
    invites: defineTable({
        influencerId: v.id('influencers'),
        token: v.string(),
    })
        .index('by_token', ['token'])
        .index('by_influencer', ['influencerId']),

    deliverables: defineTable({
        campaignId: v.id('campaigns'),
        influencerId: v.id('influencers'),
        name: v.string(),
        platform: platform,
        format: deliverableType,
        brief: v.optional(v.string()),
        references: v.optional(v.array(v.id('_storage'))),

        // If present, deliverable status is 'posted'
        postedAt: v.optional(v.number()),
        livePostUrl: v.optional(v.string()),
    })
        .index('by_campaign', ['campaignId'])
        .index('by_influencer', ['influencerId'])
        .index('by_campaign_influencer', ['campaignId', 'influencerId']),

    submissions: defineTable({
        deliverableId: v.id('deliverables'),
        text: v.string(), // caption
        content: mediaContent,
        status: submissionStatus,
        feedback: v.optional(v.string()), // agent's note for this round
        reviewedBy: v.optional(v.id('users')), // agent who approved / requested changes
    }).index('by_deliverable', ['deliverableId']),
})
