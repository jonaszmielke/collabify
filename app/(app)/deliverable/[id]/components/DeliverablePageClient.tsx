'use client'

import { ActionArea } from './ActionArea'
import { SpecPanel } from './SpecPanel'
import { SubmissionRound } from './SubmissionRound'
import { PlatformChip } from '@/components/PlatformChip'
import { StatusBadge } from '@/components/StatusBadge'
import { api } from '@/convex/_generated/api'
import { DerivedDeliverableStatus } from '@/types/deliverable'
import { SubmissionStatus } from '@/types/submission'
import { UserRole } from '@/types/user'
import { Preloaded, usePreloadedQuery } from 'convex/react'
import Link from 'next/link'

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
    const threadRounds = rounds.filter((r) => r.status !== SubmissionStatus.DRAFT)

    const isInfluencer = viewer.isAssignedInfluencer
    const isAgent = viewer.role === UserRole.AGENT
    const canCompose =
        isInfluencer &&
        [
            DerivedDeliverableStatus.ASSIGNED,
            DerivedDeliverableStatus.DRAFT,
            DerivedDeliverableStatus.CHANGES_REQUESTED,
        ].includes(status)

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
            {status === DerivedDeliverableStatus.CHANGES_REQUESTED && latest?.feedback && (
                <div className="mx-8 mt-[18px] flex items-start gap-3 rounded-xl border border-[#f1ddc4] bg-[#fbf0e4] px-[18px] py-3.5">
                    <span className="mt-1.5 size-2 flex-none rounded-full bg-[#ea7a2a]" />
                    <div>
                        <div className="text-sm font-bold text-[#8a4d18]">
                            Changes requested {isInfluencer && '· revise &amp; resubmit'}
                        </div>
                        {isInfluencer && (
                            <div className="mt-[3px] text-[13px] leading-[1.55] text-[#7a4d18]">
                                {latest.feedback}
                            </div>
                        )}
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
                            {isAgent && (
                                <div className="max-w-[320px] text-[13px] leading-normal text-[#908d83]">
                                    When {authorName} submits media it&apos;ll appear here as Round
                                    1, ready for review.
                                </div>
                            )}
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
                    <ActionArea
                        deliverable={deliverable}
                        authorName={authorName}
                        canCompose={canCompose}
                        isAgent={isAgent}
                        isInfluencer={isInfluencer}
                    />
                </div>
            </div>
        </div>
    )
}
