import { UserRole } from '../types/user'
import { authTables } from '@convex-dev/auth/server'
import { defineSchema, defineTable } from 'convex/server'
import { v } from 'convex/values'

export const campaignStatus = v.union(
    v.literal('draft'),
    v.literal('active'),
    v.literal('completed')
)

export const platform = v.union(v.literal('tiktok'), v.literal('instagram'), v.literal('youtube'))

// The format an influencer must produce. Discriminates `mediaContent`.
export const deliverableType = v.union(
    v.literal('POST'),
    v.literal('CAROUSEL'),
    v.literal('REEL'),
    v.literal('STORY'),
    v.literal('VIDEO')
)

// Status of a single submission round.
export const submissionStatus = v.union(
    v.literal('draft'),
    v.literal('submitted'),
    v.literal('approved'),
    v.literal('changes_requested')
)

// The influencer's media for a round. Caption is hoisted to a shared `text`
// field on the submission row; `content` carries the media, discriminated by type.
export const mediaContent = v.union(
    v.object({ type: v.literal('POST'), imageId: v.optional(v.id('_storage')) }),
    v.object({
        type: v.union(v.literal('VIDEO'), v.literal('REEL')),
        videoId: v.id('_storage'),
    }),
    v.object({ type: v.literal('STORY'), mediaId: v.optional(v.id('_storage')) }),
    v.object({ type: v.literal('CAROUSEL'), imageIds: v.optional(v.array(v.id('_storage'))) })
)

// The *derived* deliverable status — computed from the latest submission plus the
// deliverable's assigned/posted state. Never stored on a row; used for return
// typing and StatusBadge.
export const derivedDeliverableStatus = v.union(
    v.literal('assigned'),
    v.literal('draft'),
    v.literal('in_review'),
    v.literal('changes_requested'),
    v.literal('approved'),
    v.literal('posted')
)

export default defineSchema({
    ...authTables,

    // Lean identity table. Convex Auth manages credentials in authAccounts;
    // role-specific influencer data lives in the `influencers` table.
    users: defineTable({
        name: v.optional(v.string()),
        email: v.optional(v.string()),
        emailVerificationTime: v.optional(v.number()),
        image: v.optional(v.id('_storage')),
        role: v.union(v.literal(UserRole.AGENT), v.literal(UserRole.INFLUENCER)),
        // Set iff role === INFLUENCER — links the user to their influencer record.
        // Invariant enforced in code (requireInfluencer), not the schema, because
        // Convex Auth patches this doc and role flips agent→influencer at invite time.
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
        // Set by the influencer when they accept the invite and create an account.
        handle: v.optional(v.string()),
        platforms: v.optional(v.array(platform)),
        bio: v.optional(v.string()),
    })
        .index('by_email', ['email'])
        .searchIndex('search_name', {
            searchField: 'name',
        }),

    // Single-use invite tokens minted when an agent creates an influencer.
    // The token travels in the emailed setup link; consumed on acceptance.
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
        // Presence ⇒ the deliverable is live (terminal 'posted' state).
        postedAt: v.optional(v.number()),
        livePostUrl: v.optional(v.string()),
    })
        .index('by_campaign', ['campaignId'])
        .index('by_influencer', ['influencerId'])
        .index('by_campaign_influencer', ['campaignId', 'influencerId']),

    // Append-only review rounds (the "PR"). One row per round; revisions append.
    // Latest row drives the deliverable's derived status.
    submissions: defineTable({
        deliverableId: v.id('deliverables'),
        text: v.string(), // caption
        content: mediaContent,
        status: submissionStatus,
        feedback: v.optional(v.string()), // agent's note for this round
        reviewedBy: v.optional(v.id('users')), // agent who approved / requested changes
    }).index('by_deliverable', ['deliverableId']),
})
