import { components } from './_generated/api'
import type { MutationCtx } from './_generated/server'
import { mutation, query } from './_generated/server'
import { platform } from './schema'
import { requireUser } from './users'
import { Resend } from '@convex-dev/resend'
import { v } from 'convex/values'

export const resend = new Resend(components.resend, { testMode: false })

type InviteEmailArgs = {
    name: string
    agentName?: string
    email: string
    token: string
}

/**
 * Sends the influencer invite. Callable from a mutation — the resend component
 * enqueues durably. When `TEST_MAIL` is set, every invite is redirected there so
 * we never email real influencers during development.
 */
export const sendInviteEmail = async (
    ctx: MutationCtx,
    { name, agentName, email, token }: InviteEmailArgs
): Promise<void> => {
    const link = `${process.env.APP_URL}/setup?token=${token}`
    const to = process.env.TEST_MAIL || email
    const from = process.env.MAIL_FROM ?? 'Collabify <onboarding@resend.dev>'
    const inviter = agentName ?? 'A Collabify agent'

    const text = `Hello ${name},\n${inviter} has invited you to join Collabify. To set up use the link below\n${link}`

    await resend.sendEmail(ctx, {
        from,
        to,
        subject: "You're invited to Collabify",
        text,
    })
}

/**
 * Public (unauthenticated) — the influencer isn't signed in yet. Resolves an
 * invite token to the influencer it belongs to so /setup can prefill their info.
 */
export const getInvite = query({
    args: { token: v.string() },
    handler: async (ctx, { token }) => {
        const invite = await ctx.db
            .query('invites')
            .withIndex('by_token', (q) => q.eq('token', token))
            .unique()
        if (!invite) return null

        const influencer = await ctx.db.get(invite.influencerId)
        if (!influencer) return null

        const linkedUser = await ctx.db
            .query('users')
            .withIndex('by_influencer', (q) => q.eq('influencerId', influencer._id))
            .first()

        return {
            name: influencer.name,
            email: influencer.email,
            alreadyJoined: linkedUser !== null,
        }
    },
})

/**
 * Links the just-signed-up influencer account to its influencer record and
 * writes the profile they filled in. The account was already created with role
 * INFLUENCER at signup — this never changes the role.
 */
export const acceptInvite = mutation({
    args: {
        token: v.string(),
        name: v.optional(v.string()),
        platforms: v.array(platform),
        bio: v.string(),
    },
    handler: async (ctx, { token, name, platforms, bio }) => {
        const user = await requireUser(ctx)

        const invite = await ctx.db
            .query('invites')
            .withIndex('by_token', (q) => q.eq('token', token))
            .unique()
        if (!invite) throw new Error('Invalid or expired invite')

        const influencer = await ctx.db.get(invite.influencerId)
        if (!influencer) throw new Error('Invalid or expired invite')

        // The signup used the invite's email; this blocks any other signed-in
        // user from claiming the influencer with a leaked token.
        if (user.email !== influencer.email) throw new Error('Invite email mismatch')

        const existing = await ctx.db
            .query('users')
            .withIndex('by_influencer', (q) => q.eq('influencerId', influencer._id))
            .first()
        if (existing) throw new Error('This influencer has already been set up')

        // Role is already INFLUENCER from signup (see convex/auth.ts) — we only
        // link the influencer record here, never flip the role.
        await ctx.db.patch(user._id, {
            influencerId: influencer._id,
            ...(name ? { name } : {}),
        })
        await ctx.db.patch(influencer._id, {
            platforms,
            bio,
            ...(name ? { name } : {}),
        })

        await ctx.db.delete(invite._id)
    },
})
