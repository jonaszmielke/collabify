'use client'

import { AgentReviewBox } from './AgentReviewBox'
import { MarkPostedCard } from './MarkPostedCard'
import { SubmissionComposer } from './SubmissionComposer'
import { Deliverable } from './types'

const WaitingHint = ({ dot, children }: { dot: string; children: React.ReactNode }) => (
    <div className="flex items-center gap-[11px] rounded-xl border-[1.5px] border-dashed border-[#ddd6c6] bg-[#faf8f2] px-4 py-[15px]">
        <span className="size-2 flex-none rounded-full" style={{ background: dot }} />
        <span className="text-sm font-medium text-[#57564f]">{children}</span>
    </div>
)

type ActionAreaProps = {
    deliverable: Deliverable
    authorName: string
    canCompose: boolean
    isAgent: boolean
    isInfluencer: boolean
}

export const ActionArea = ({
    deliverable,
    authorName,
    canCompose,
    isAgent,
    isInfluencer,
}: ActionAreaProps) => {
    const { status, rounds } = deliverable
    const latest = rounds.length ? rounds[rounds.length - 1] : null
    const openDraft = latest && latest.status === 'draft' ? latest : undefined

    if (status === 'posted')
        return (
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
        )

    if (canCompose)
        return (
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
                submitLabel={`Submit ${status === 'changes_requested' ? 'revision' : 'for review'} →`}
            />
        )

    if (isAgent && status === 'in_review' && latest)
        return <AgentReviewBox deliverableId={deliverable._id} roundLabel={latest.roundLabel} />

    if (isInfluencer && status === 'approved')
        return (
            <MarkPostedCard
                deliverableId={deliverable._id}
                reviewedByName={latest?.reviewedByName ?? null}
            />
        )

    const waiting: { color: string; text: string } = (() => {
        switch (status) {
            case 'in_review':
                return { color: '#637639', text: 'Submitted — waiting on the agent to review.' }
            case 'changes_requested':
                return {
                    color: '#ea7a2a',
                    text: `Changes requested — waiting on ${authorName}'s revision.`,
                }
            case 'approved':
                return {
                    color: '#16a34a',
                    text: `Approved — waiting on ${authorName} to mark it posted.`,
                }
            case 'draft':
                return { color: '#a1a1aa', text: `${authorName} has a draft in progress.` }
            default:
                return {
                    color: '#a1a1aa',
                    text: `Nothing to review yet — assigned to ${authorName}, no submission.`,
                }
        }
    })()

    return <WaitingHint dot={waiting.color}>{waiting.text}</WaitingHint>
}
