import { UserRole } from '../types/user'
import type { Doc, Id } from './_generated/dataModel'
import type { QueryCtx } from './_generated/server'
import { mutation, query } from './_generated/server'
import { deliverableType, platform } from './schema'
import { requireAgent, requireAssignedInfluencer, requireInfluencer, requireUser } from './users'
import { ConvexError, v } from 'convex/values'

type DerivedStatus =
    | 'assigned'
    | 'draft'
    | 'in_review'
    | 'changes_requested'
    | 'approved'
    | 'posted'

/** Latest submission round for a deliverable (newest by creation time), or null. */
export const getLatestSubmission = async (
    ctx: QueryCtx,
    deliverableId: Id<'deliverables'>
): Promise<Doc<'submissions'> | null> =>
    await ctx.db
        .query('submissions')
        .withIndex('by_deliverable', (q) => q.eq('deliverableId', deliverableId))
        .order('desc')
        .first()

/** Single source of truth for a deliverable's status — derived, never stored. */
export const deriveStatus = (
    deliverable: Doc<'deliverables'>,
    latest: Doc<'submissions'> | null
): DerivedStatus => {
    if (deliverable.postedAt) return 'posted'
    if (!latest) return 'assigned'
    switch (latest.status) {
        case 'draft':
            return 'draft'
        case 'submitted':
            return 'in_review'
        case 'approved':
            return 'approved'
        case 'changes_requested':
            return 'changes_requested'
    }
}

/** Resolves a round's storage ids to served URLs, keeping the discriminant. */
const resolveMedia = async (ctx: QueryCtx, content: Doc<'submissions'>['content']) => {
    switch (content.type) {
        case 'POST':
            return {
                type: content.type,
                imageId: content.imageId ?? null,
                imageUrl: content.imageId ? await ctx.storage.getUrl(content.imageId) : null,
            }
        case 'VIDEO':
        case 'REEL':
            return {
                type: content.type,
                videoId: content.videoId,
                videoUrl: await ctx.storage.getUrl(content.videoId),
            }
        case 'STORY':
            return {
                type: content.type,
                mediaId: content.mediaId ?? null,
                mediaUrl: content.mediaId ? await ctx.storage.getUrl(content.mediaId) : null,
            }
        case 'CAROUSEL':
            return {
                type: content.type,
                imageIds: content.imageIds ?? [],
                imageUrls: content.imageIds
                    ? (
                          await Promise.all(content.imageIds.map((id) => ctx.storage.getUrl(id)))
                      ).filter((url): url is string => url !== null)
                    : [],
            }
    }
}

export const addDeliverable = mutation({
    args: {
        name: v.string(),
        campaignId: v.id('campaigns'),
        influencerId: v.id('influencers'),
        platform: platform,
        format: deliverableType,
        brief: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        await requireAgent(ctx)

        const campaign = await ctx.db.get(args.campaignId)
        if (!campaign) throw new Error('Campaign not found')

        const influencer = await ctx.db.get(args.influencerId)
        if (!influencer) throw new Error('Influencer not found')

        const id = await ctx.db.insert('deliverables', {
            name: args.name,
            campaignId: args.campaignId,
            influencerId: args.influencerId,
            platform: args.platform,
            format: args.format,
            brief: args.brief,
        })

        return { id }
    },
})

/** Returns a short-lived upload URL for reference files / submission media. */
export const generateMediaUploadUrl = mutation({
    args: {},
    handler: async (ctx) => {
        await requireUser(ctx)
        return await ctx.storage.generateUploadUrl()
    },
})

export const addReference = mutation({
    args: { deliverableId: v.id('deliverables'), storageId: v.id('_storage') },
    handler: async (ctx, { deliverableId, storageId }) => {
        await requireAgent(ctx)

        const deliverable = await ctx.db.get(deliverableId)
        if (!deliverable) throw new Error('Deliverable not found')

        await ctx.db.patch(deliverableId, {
            references: [...(deliverable.references ?? []), storageId],
        })
    },
})

export const updateBrief = mutation({
    args: { deliverableId: v.id('deliverables'), brief: v.string() },
    handler: async (ctx, { deliverableId, brief }) => {
        await requireAgent(ctx)

        const deliverable = await ctx.db.get(deliverableId)
        if (!deliverable) throw new Error('Deliverable not found')

        await ctx.db.patch(deliverableId, { brief: brief.trim() || undefined })
    },
})

export const markPosted = mutation({
    args: { deliverableId: v.id('deliverables'), livePostUrl: v.string() },
    handler: async (ctx, { deliverableId, livePostUrl }) => {
        const deliverable = await ctx.db.get(deliverableId)
        if (!deliverable) throw new ConvexError('Deliverable not found')

        await requireAssignedInfluencer(ctx, deliverable)

        const latest = await getLatestSubmission(ctx, deliverableId)
        if (deriveStatus(deliverable, latest) !== 'approved')
            throw new ConvexError('Deliverable must be approved before posting')

        const url = livePostUrl.trim()
        if (!/^https?:\/\/\S+$/.test(url)) throw new ConvexError('A valid live post URL is required')

        await ctx.db.patch(deliverableId, { postedAt: Date.now(), livePostUrl: url })
    },
})

/**
 * The signed-in influencer's own deliverables, grouped by campaign. Read-only;
 * powers the influencer home page. Status is derived per deliverable.
 */
export const getMyDeliverables = query({
    args: {},
    handler: async (ctx) => {
        const user = await requireInfluencer(ctx)

        const deliverables = await ctx.db
            .query('deliverables')
            .withIndex('by_influencer', (q) => q.eq('influencerId', user.influencerId))
            .collect()

        const withStatus = await Promise.all(
            deliverables.map(async (d) => ({
                d,
                status: deriveStatus(d, await getLatestSubmission(ctx, d._id)),
            }))
        )

        const byCampaign = new Map<
            Id<'campaigns'>,
            {
                id: Id<'deliverables'>
                name: string
                platform: Doc<'deliverables'>['platform']
                format: Doc<'deliverables'>['format']
                status: ReturnType<typeof deriveStatus>
            }[]
        >()
        for (const { d, status } of withStatus) {
            const group = byCampaign.get(d.campaignId) ?? []
            group.push({ id: d._id, name: d.name, platform: d.platform, format: d.format, status })
            byCampaign.set(d.campaignId, group)
        }

        const groups = await Promise.all(
            [...byCampaign.entries()].map(async ([campaignId, items]) => {
                const campaign = await ctx.db.get(campaignId)
                return {
                    campaign: campaign
                        ? { _id: campaign._id, name: campaign.name, brand: campaign.brand ?? null }
                        : null,
                    deliverables: items,
                }
            })
        )

        return { influencerName: user.name ?? null, groups }
    },
})

export const getDeliverableById = query({
    args: { id: v.id('deliverables') },
    handler: async (ctx, args) => {
        const user = await requireUser(ctx)

        const deliverable = await ctx.db.get(args.id)
        if (!deliverable) return null

        const [campaign, influencer, submissions] = await Promise.all([
            ctx.db.get(deliverable.campaignId),
            ctx.db.get(deliverable.influencerId),
            ctx.db
                .query('submissions')
                .withIndex('by_deliverable', (q) => q.eq('deliverableId', args.id))
                .order('asc')
                .collect(),
        ])

        const latest = submissions.length ? submissions[submissions.length - 1] : null
        const status = deriveStatus(deliverable, latest)

        const references = await Promise.all(
            (deliverable.references ?? []).map(async (storageId) => ({
                storageId,
                url: await ctx.storage.getUrl(storageId),
            }))
        )

        const rounds = await Promise.all(
            submissions.map(async (s, index) => {
                const reviewer = s.reviewedBy ? await ctx.db.get(s.reviewedBy) : null
                return {
                    _id: s._id,
                    _creationTime: s._creationTime,
                    roundLabel: `Round ${index + 1}`,
                    text: s.text,
                    media: await resolveMedia(ctx, s.content),
                    status: s.status,
                    feedback: s.feedback ?? null,
                    reviewedByName: reviewer?.name ?? null,
                }
            })
        )

        const isAssignedInfluencer =
            user.role === UserRole.INFLUENCER && user.influencerId === deliverable.influencerId

        return {
            _id: deliverable._id,
            name: deliverable.name,
            platform: deliverable.platform,
            format: deliverable.format,
            brief: deliverable.brief ?? null,
            status,
            livePostUrl: deliverable.livePostUrl ?? null,
            postedAt: deliverable.postedAt ?? null,
            campaign: campaign ? { _id: campaign._id, name: campaign.name } : null,
            influencer: influencer ? { name: influencer.name, handle: influencer.handle } : null,
            references,
            rounds,
            viewer: { role: user.role, isAssignedInfluencer },
        }
    },
})
