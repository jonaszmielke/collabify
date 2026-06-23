'use client'

import { Deliverable, initialsOf } from './types'
import { useUploader } from './useUploader'
import { api } from '@/convex/_generated/api'
import { Id } from '@/convex/_generated/dataModel'
import { useMutation } from 'convex/react'
import { useRef } from 'react'

export const SpecPanel = ({
    deliverableId,
    deliverable,
    canEdit,
}: {
    deliverableId: Id<'deliverables'>
    deliverable: Deliverable
    canEdit: boolean
}) => {
    const { upload, uploading } = useUploader()
    const addReference = useMutation(api.deliverables.addReference)
    const inputRef = useRef<HTMLInputElement>(null)

    const handleFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        event.target.value = ''
        if (!file) return
        const storageId = await upload(file)
        await addReference({ deliverableId, storageId })
    }

    return (
        <div className="flex w-[372px] flex-none flex-col overflow-hidden rounded-[14px] border border-[#ebe5d8] bg-white">
            <div className="border-b border-[#f3efe5] px-[18px] pb-[15px] pt-4">
                <div className="mb-[13px] font-mono text-[10px] font-semibold uppercase tracking-[.14em] text-[#a8a498]">
                    The request
                </div>
                <div className="flex items-center gap-[11px]">
                    <div className="flex size-[42px] flex-none items-center justify-center rounded-full bg-accent-soft font-mono text-[13px] font-semibold text-accent-text">
                        {initialsOf(deliverable.influencer?.name)}
                    </div>
                    <div>
                        <div className="text-[15px] font-semibold text-foreground">
                            {deliverable.influencer?.name ?? 'Unknown influencer'}
                        </div>
                        {deliverable.influencer?.handle && (
                            <div className="font-mono text-xs text-accent-text">
                                @{deliverable.influencer.handle}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="border-b border-[#f3efe5] px-[18px] py-4">
                <div className="mb-[9px] font-mono text-[10px] font-semibold uppercase tracking-[.14em] text-[#a8a498]">
                    Brief
                </div>
                <div className="text-sm leading-[1.6] text-[#3f3e38]">
                    {deliverable.brief || 'No brief provided.'}
                </div>
            </div>

            <div className="flex flex-1 flex-col px-[18px] py-4">
                <div className="mb-[11px] font-mono text-[10px] font-semibold uppercase tracking-[.14em] text-[#a8a498]">
                    Reference files
                </div>
                <div className="flex flex-col gap-2">
                    {deliverable.references.length === 0 && (
                        <div className="text-[13px] text-[#a8a498]">No reference files.</div>
                    )}
                    {deliverable.references.map((ref, i) => (
                        <a
                            key={ref.storageId}
                            href={ref.url ?? '#'}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-[11px] rounded-[10px] border border-[#ebe5d8] p-2 transition-colors hover:bg-[#faf8f2]"
                        >
                            <div className="flex size-[38px] flex-none items-center justify-center rounded-[7px] bg-[#f1ede3] font-mono text-[9px] font-semibold text-[#aaa492]">
                                FILE
                            </div>
                            <div className="min-w-0 flex-1">
                                <div className="text-[13px] font-medium text-[#2a2924]">
                                    Reference {i + 1}
                                </div>
                            </div>
                            <span className="flex size-7 flex-none items-center justify-center rounded-[7px] border border-border text-[#8a877e]">
                                ↓
                            </span>
                        </a>
                    ))}
                </div>

                {canEdit && (
                    <>
                        <input
                            ref={inputRef}
                            type="file"
                            className="hidden"
                            onChange={handleFile}
                        />
                        <button
                            type="button"
                            disabled={uploading}
                            onClick={() => inputRef.current?.click()}
                            className="mt-2.5 flex h-10 items-center justify-center gap-2 rounded-[10px] border-[1.5px] border-dashed border-[#d8d1c2] bg-[#faf8f2] text-[13px] font-medium text-[#8a877e]"
                        >
                            {uploading ? 'Uploading…' : '+ Add reference file'}
                        </button>
                    </>
                )}
            </div>
        </div>
    )
}
