'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { api } from '@/convex/_generated/api'
import { Id } from '@/convex/_generated/dataModel'
import { useMutation } from 'convex/react'
import { useState } from 'react'

export const MarkPostedCard = ({
    deliverableId,
    reviewedByName,
}: {
    deliverableId: Id<'deliverables'>
    reviewedByName: string | null
}) => {
    const markPosted = useMutation(api.deliverables.markPosted)
    const [url, setUrl] = useState('')
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const run = async () => {
        setError(null)
        setBusy(true)
        try {
            await markPosted({ deliverableId, livePostUrl: url })
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Something went wrong')
        } finally {
            setBusy(false)
        }
    }

    return (
        <div className="rounded-[13px] border border-[#e4f3c4] bg-[#f3f9e4] px-[18px] py-[15px]">
            <div className="flex items-center gap-[14px]">
                <div className="flex size-[34px] flex-none items-center justify-center rounded-full bg-primary text-base font-bold text-foreground">
                    ✓
                </div>
                <div className="flex-1">
                    <div className="text-sm font-bold text-[#3a4d12]">
                        Approved{reviewedByName ? ` by ${reviewedByName}` : ''}
                    </div>
                    <div className="mt-px text-[13px] text-[#5a6b30]">
                        Cleared to go live — post it, then mark it here.
                    </div>
                </div>
            </div>
            <div className="mt-3 flex items-center gap-2">
                <Input
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://… link to the live post"
                    className="h-10 bg-white"
                />
                <Button disabled={busy} onClick={run} className="flex-none">
                    Mark as posted →
                </Button>
            </div>
            {error && <div className="mt-2 text-[13px] text-destructive">{error}</div>}
        </div>
    )
}
