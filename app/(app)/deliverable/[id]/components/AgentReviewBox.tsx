'use client'

import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { api } from '@/convex/_generated/api'
import { Id } from '@/convex/_generated/dataModel'
import { useMutation } from 'convex/react'
import { useState } from 'react'

export const AgentReviewBox = ({
    deliverableId,
    roundLabel,
}: {
    deliverableId: Id<'deliverables'>
    roundLabel: string
}) => {
    const requestChanges = useMutation(api.submissions.requestChanges)
    const approve = useMutation(api.submissions.approveSubmission)

    const [feedback, setFeedback] = useState('')
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const run = async (action: 'approve' | 'changes') => {
        setError(null)
        setBusy(true)
        try {
            if (action === 'changes') await requestChanges({ deliverableId, feedback })
            else await approve({ deliverableId, feedback: feedback.trim() || undefined })
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Something went wrong')
        } finally {
            setBusy(false)
        }
    }

    return (
        <div className="rounded-[13px] border border-[#ebe5d8] bg-white px-[18px] py-4">
            <div className="mb-3 flex items-center gap-[9px]">
                <span className="flex h-5 items-center rounded-md bg-[#1a1a17] px-2 font-mono text-[10px] font-semibold uppercase tracking-[.05em] text-white">
                    Agent
                </span>
                <span className="text-[15px] font-semibold text-foreground">
                    Review {roundLabel}
                </span>
            </div>
            <Textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Add a feedback note (required when requesting changes)…"
                className="min-h-[62px] resize-none"
            />
            {error && <div className="mt-2 text-[13px] text-destructive">{error}</div>}
            <div className="mt-3 flex justify-end gap-[9px]">
                <Button
                    variant="outline"
                    disabled={busy}
                    onClick={() => run('changes')}
                    className="border-[#e8d4c0] text-[#b5651e]"
                >
                    Request changes
                </Button>
                <Button disabled={busy} onClick={() => run('approve')}>
                    Approve ✓
                </Button>
            </div>
        </div>
    )
}
