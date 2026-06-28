import { DeliverableType, DerivedDeliverableStatus } from '../types/deliverable'
import { SubmissionStatus } from '../types/submission'
import type { Doc } from './_generated/dataModel'
import { mutation } from './_generated/server'
import { deriveStatus, getLatestSubmission } from './deliverables'
import { mediaContent } from './schema'
import { requireAgent, requireAssignedInfluencer } from './users'
import { ConvexError, v } from 'convex/values'

type Content = Doc<'submissions'>['content']

/** Throws unless the media + caption are complete enough to submit for review. */
const validateForSubmit = (text: string, content: Content) => {
    if (!text.trim()) throw new ConvexError('A caption is required')

    switch (content.type) {
        case DeliverableType.CAROUSEL:
            if (!content.imageIds || content.imageIds.length < 2)
                throw new ConvexError('A carousel needs at least 2 images')
            break
        case DeliverableType.VIDEO:
        case DeliverableType.REEL:
            if (!content.videoId) throw new ConvexError('A video is required')
            break
        case DeliverableType.POST:
            if (!content.imageId) throw new ConvexError('An image is required')
            break
        case DeliverableType.STORY:
            if (!content.mediaId) throw new ConvexError('Story media is required')
            break
    }
}

/** The deliverable's single in-progress draft round, if one exists. */
const openDraftOf = (latest: Doc<'submissions'> | null) =>
    latest && latest.status === SubmissionStatus.DRAFT ? latest : null

/** Saves/updates the in-progress draft round. Media + caption may be incomplete. */
export const saveDraft = mutation({
    args: {
        deliverableId: v.id('deliverables'),
        text: v.string(),
        content: mediaContent,
    },
    handler: async (ctx, { deliverableId, text, content }) => {
        const deliverable = await ctx.db.get(deliverableId)
        if (!deliverable) throw new ConvexError('Deliverable not found')

        await requireAssignedInfluencer(ctx, deliverable)

        const latest = await getLatestSubmission(ctx, deliverableId)
        const status = deriveStatus(deliverable, latest)
        if (
            ![
                DerivedDeliverableStatus.ASSIGNED,
                DerivedDeliverableStatus.DRAFT,
                DerivedDeliverableStatus.CHANGES_REQUESTED,
            ].includes(status)
        )
            throw new ConvexError('Cannot edit a draft in this state')

        const draft = openDraftOf(latest)
        if (draft) {
            await ctx.db.patch(draft._id, { text, content })
            return { id: draft._id }
        }

        const id = await ctx.db.insert('submissions', {
            deliverableId,
            text,
            content,
            status: SubmissionStatus.DRAFT,
        })
        return { id }
    },
})

/** Submits a round for review (flips an open draft, or creates a new round). */
export const submitSubmission = mutation({
    args: {
        deliverableId: v.id('deliverables'),
        text: v.string(),
        content: mediaContent,
    },
    handler: async (ctx, { deliverableId, text, content }) => {
        const deliverable = await ctx.db.get(deliverableId)
        if (!deliverable) throw new ConvexError('Deliverable not found')

        await requireAssignedInfluencer(ctx, deliverable)

        const latest = await getLatestSubmission(ctx, deliverableId)
        const status = deriveStatus(deliverable, latest)
        if (
            ![
                DerivedDeliverableStatus.ASSIGNED,
                DerivedDeliverableStatus.DRAFT,
                DerivedDeliverableStatus.CHANGES_REQUESTED,
            ].includes(status)
        )
            throw new ConvexError('Cannot submit in this state')

        validateForSubmit(text, content)

        const draft = openDraftOf(latest)
        if (draft) {
            await ctx.db.patch(draft._id, { text, content, status: SubmissionStatus.SUBMITTED })
            return { id: draft._id }
        }

        const id = await ctx.db.insert('submissions', {
            deliverableId,
            text,
            content,
            status: SubmissionStatus.SUBMITTED,
        })
        return { id }
    },
})

/** Agent rejects the round under review with a required feedback note. */
export const requestChanges = mutation({
    args: { deliverableId: v.id('deliverables'), feedback: v.string() },
    handler: async (ctx, { deliverableId, feedback }) => {
        const agent = await requireAgent(ctx)

        const deliverable = await ctx.db.get(deliverableId)
        if (!deliverable) throw new ConvexError('Deliverable not found')

        const latest = await getLatestSubmission(ctx, deliverableId)
        if (deriveStatus(deliverable, latest) !== DerivedDeliverableStatus.IN_REVIEW)
            throw new ConvexError('No submission is awaiting review')
        if (!feedback.trim()) throw new ConvexError('Feedback is required when requesting changes')

        await ctx.db.patch(latest!._id, {
            status: SubmissionStatus.CHANGES_REQUESTED,
            feedback: feedback.trim(),
            reviewedBy: agent._id,
        })
    },
})

/** Agent approves the round under review. */
export const approveSubmission = mutation({
    args: { deliverableId: v.id('deliverables'), feedback: v.optional(v.string()) },
    handler: async (ctx, { deliverableId, feedback }) => {
        const agent = await requireAgent(ctx)

        const deliverable = await ctx.db.get(deliverableId)
        if (!deliverable) throw new ConvexError('Deliverable not found')

        const latest = await getLatestSubmission(ctx, deliverableId)
        if (deriveStatus(deliverable, latest) !== DerivedDeliverableStatus.IN_REVIEW)
            throw new ConvexError('No submission is awaiting review')

        await ctx.db.patch(latest!._id, {
            status: SubmissionStatus.APPROVED,
            feedback: feedback?.trim() || undefined,
            reviewedBy: agent._id,
        })
    },
})
