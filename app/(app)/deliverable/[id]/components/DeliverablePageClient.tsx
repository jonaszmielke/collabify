'use client'

import { AgentReviewBox } from './AgentReviewBox'
import { MarkPostedCard } from './MarkPostedCard'
import { SpecPanel } from './SpecPanel'
import { SubmissionComposer } from './SubmissionComposer'
import { SubmissionRound } from './SubmissionRound'
import { PlatformChip } from '@/components/PlatformChip'
import { StatusBadge } from '@/components/StatusBadge'
import { api } from '@/convex/_generated/api'
import { Preloaded, usePreloadedQuery } from 'convex/react'
import Link from 'next/link'

const WaitingHint = ({ dot, children }: { dot: string; children: React.ReactNode }) => (
    <div className="flex items-center gap-[11px] rounded-xl border-[1.5px] border-dashed border-[#ddd6c6] bg-[#faf8f2] px-4 py-[15px]">
        <span className="size-2 flex-none rounded-full" style={{ background: dot }} />
        <span className="text-sm font-medium text-[#57564f]">{children}</span>
    </div>
)

export const DeliverablePageClient = ({
    preloaded,
}: {
    preloaded: Preloaded<typeof api.deliverables.getDeliverableById>
}) => {
    const deliverable = usePreloadedQuery(preloaded)

    if (deliverable === undefined)
        return <div className="mx-auto max-w-5xl p-8 text-muted-foreground">Loading…</div>
    if (deliverable === null)
        return (
            <div className="mx-auto max-w-5xl p-8 text-muted-foreground">Deliverable not found</div>
        )

    const { status, rounds, viewer, influencer } = deliverable
    const authorName = influencer?.name ?? 'Influencer'
    const latest = rounds.length ? rounds[rounds.length - 1] : null
    const openDraft = latest && latest.status === 'draft' ? latest : undefined
    const threadRounds = rounds.filter((r) => r.status !== 'draft')

    const isInfluencer = viewer.isAssignedInfluencer
    const isAgent = viewer.role === 'AGENT'
    const canCompose = isInfluencer && ['assigned', 'draft', 'changes_requested'].includes(status)

    return (
        <div className="mx-auto flex max-w-5xl flex-col">
            {/* Breadcrumb */}
            <div className="px-8 pt-[18px] font-mono text-xs text-muted-foreground">
                <Link href="/home" className="hover:underline">
                    Campaigns
                </Link>{' '}
                /{' '}
                {deliverable.campaign && (
                    <Link
                        href={`/campaign/${deliverable.campaign._id}`}
                        className="hover:underline"
                    >
                        {deliverable.campaign.name}
                    </Link>
                )}{' '}
                / <span className="text-accent-text">{deliverable.name}</span>
            </div>

            {/* Title row */}
            <div className="flex items-center justify-between gap-6 border-b border-border px-8 pb-[22px] pt-3.5">
                <div className="flex flex-wrap items-center gap-3">
                    <h1 className="text-[26px] font-bold tracking-tight">{deliverable.name}</h1>
                    <PlatformChip platform={deliverable.platform} />
                    <span className="flex h-6 items-center rounded-[7px] border border-[#e4f3c4] bg-[#f9ffed] px-2.5 font-mono text-[11px] font-medium uppercase text-[#5f7330]">
                        {deliverable.format}
                    </span>
                </div>
                <StatusBadge status={status} className="flex-none" />
            </div>

            {/* Changes-requested banner */}
            {status === 'changes_requested' && latest?.feedback && (
                <div className="mx-8 mt-[18px] flex items-start gap-3 rounded-xl border border-[#f1ddc4] bg-[#fbf0e4] px-[18px] py-3.5">
                    <span className="mt-1.5 size-2 flex-none rounded-full bg-[#ea7a2a]" />
                    <div>
                        <div className="text-sm font-bold text-[#8a4d18]">
                            Changes requested · revise &amp; resubmit
                        </div>
                        <div className="mt-[3px] text-[13px] leading-[1.55] text-[#7a4d18]">
                            {latest.feedback}
                        </div>
                    </div>
                </div>
            )}

            {/* Body: spec panel + thread */}
            <div className="flex gap-6 px-8 py-[22px]">
                <SpecPanel
                    deliverableId={deliverable._id}
                    deliverable={deliverable}
                    canEdit={isAgent}
                />

                <div className="flex min-w-0 flex-1 flex-col gap-3.5">
                    <div className="flex items-baseline justify-between">
                        <h3 className="text-base font-bold text-foreground">Submission thread</h3>
                        <span className="font-mono text-xs text-[#a8a498]">
                            {threadRounds.length} {threadRounds.length === 1 ? 'round' : 'rounds'}
                        </span>
                    </div>

                    {threadRounds.length === 0 ? (
                        <div className="flex flex-col items-center gap-2 rounded-[13px] border-[1.5px] border-dashed border-[#ddd6c6] bg-[#faf8f2] p-7 text-center">
                            <div className="text-[15px] font-semibold text-[#3f3e38]">
                                No submissions yet
                            </div>
                            <div className="max-w-[320px] text-[13px] leading-normal text-[#908d83]">
                                When {authorName} submits media it&apos;ll appear here as Round 1,
                                ready for review.
                            </div>
                        </div>
                    ) : (
                        threadRounds.map((round) => (
                            <SubmissionRound
                                key={round._id}
                                round={round}
                                authorName={authorName}
                            />
                        ))
                    )}

                    {/* Action area — gated by role + state */}
                    {status === 'posted' ? (
                        <div className="rounded-[13px] border border-[#e4f3c4] bg-[#f3f9e4] px-[18px] py-[15px]">
                            <div className="text-sm font-bold text-[#3a4d12]">Posted — live</div>
                            {deliverable.livePostUrl && (
                                <a
                                    href={deliverable.livePostUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="mt-1 inline-block break-all text-[13px] text-accent-text underline"
                                >
                                    {deliverable.livePostUrl}
                                </a>
                            )}
                        </div>
                    ) : canCompose ? (
                        <SubmissionComposer
                            deliverableId={deliverable._id}
                            format={deliverable.format}
                            draft={openDraft}
                            title={
                                status === 'changes_requested'
                                    ? `Revision · Round ${rounds.length + 1}`
                                    : status === 'draft' && openDraft
                                      ? openDraft.roundLabel
                                      : 'First submission · Round 1'
                            }
                            submitLabel={
                                status === 'changes_requested'
                                    ? 'Submit revision →'
                                    : 'Submit for review →'
                            }
                        />
                    ) : isAgent && status === 'in_review' && latest ? (
                        <AgentReviewBox
                            deliverableId={deliverable._id}
                            roundLabel={latest.roundLabel}
                        />
                    ) : isInfluencer && status === 'approved' ? (
                        <MarkPostedCard
                            deliverableId={deliverable._id}
                            reviewedByName={latest?.reviewedByName ?? null}
                        />
                    ) : (
                        <WaitingHint
                            dot={
                                status === 'in_review'
                                    ? '#637639'
                                    : status === 'changes_requested'
                                      ? '#ea7a2a'
                                      : status === 'approved'
                                        ? '#16a34a'
                                        : '#a1a1aa'
                            }
                        >
                            {status === 'in_review'
                                ? 'Submitted — waiting on the agent to review.'
                                : status === 'changes_requested'
                                  ? `Changes requested — waiting on ${authorName}'s revision.`
                                  : status === 'approved'
                                    ? `Approved — waiting on ${authorName} to mark it posted.`
                                    : status === 'draft'
                                      ? `${authorName} has a draft in progress.`
                                      : `Nothing to review yet — assigned to ${authorName}, no submission.`}
                        </WaitingHint>
                    )}
                </div>
            </div>
        </div>
    )
}
