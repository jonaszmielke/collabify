'use client'

import { errorMessage, Round } from './types'
import { useUploader } from './useUploader'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { api } from '@/convex/_generated/api'
import { Doc, Id } from '@/convex/_generated/dataModel'
import { DeliverableType } from '@/types/deliverable'
import { useMutation } from 'convex/react'
import { useRef, useState } from 'react'
import Image from 'next/image'

type Format = Doc<'deliverables'>['format']
type Content = Doc<'submissions'>['content']
type Asset = { id: Id<'_storage'>; url: string }

const ACCEPT: Record<Format, string> = {
    POST: 'image/*',
    CAROUSEL: 'image/*',
    REEL: 'video/*',
    VIDEO: 'video/*',
    STORY: 'image/*,video/*',
}

const HATCH = 'repeating-linear-gradient(135deg,#ece6da 0 8px,#e2dccd 8px 16px)'

// Reconstruct the editable asset state from an existing draft round's media.
const draftSingle = (media?: Round['media']): Asset | null => {
    if (!media) return null
    if (media.type === DeliverableType.POST && media.imageId && media.imageUrl)
        return { id: media.imageId, url: media.imageUrl }
    if (
        (media.type === DeliverableType.VIDEO || media.type === DeliverableType.REEL) &&
        media.videoUrl
    )
        return { id: media.videoId, url: media.videoUrl }
    if (media.type === DeliverableType.STORY && media.mediaId && media.mediaUrl)
        return { id: media.mediaId, url: media.mediaUrl }
    return null
}
const draftTiles = (media?: Round['media']): Asset[] => {
    if (!media || media.type !== DeliverableType.CAROUSEL) return []
    return media.imageIds.map((id, i) => ({ id, url: media.imageUrls[i] }))
}

export const SubmissionComposer = ({
    deliverableId,
    format,
    title,
    submitLabel,
    draft,
}: {
    deliverableId: Id<'deliverables'>
    format: Format
    title: string
    submitLabel: string
    draft?: Round
}) => {
    const isCarousel = format === DeliverableType.CAROUSEL
    const { upload, uploading } = useUploader()
    const saveDraft = useMutation(api.submissions.saveDraft)
    const submit = useMutation(api.submissions.submitSubmission)

    const [caption, setCaption] = useState(draft?.text ?? '')
    const [single, setSingle] = useState<Asset | null>(draftSingle(draft?.media))
    const [tiles, setTiles] = useState<Asset[]>(draftTiles(draft?.media))
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const inputRef = useRef<HTMLInputElement>(null)

    const buildContent = (): Content | null => {
        switch (format) {
            case DeliverableType.POST:
                return { type: DeliverableType.POST, imageId: single?.id }
            case DeliverableType.STORY:
                return { type: DeliverableType.STORY, mediaId: single?.id }
            case DeliverableType.VIDEO:
                return single ? { type: DeliverableType.VIDEO, videoId: single.id } : null
            case DeliverableType.REEL:
                return single ? { type: DeliverableType.REEL, videoId: single.id } : null
            case DeliverableType.CAROUSEL:
                return { type: DeliverableType.CAROUSEL, imageIds: tiles.map((t) => t.id) }
        }
    }

    const handleFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        event.target.value = ''
        if (!file) return
        setError(null)
        const id = await upload(file)
        const asset = { id, url: URL.createObjectURL(file) }
        if (isCarousel) setTiles((prev) => [...prev, asset])
        else setSingle(asset)
    }

    // Mirrors the server's validateForSubmit so submit never reaches the backend
    // with an obviously-incomplete round.
    const validateSubmit = (): string | null => {
        if (!caption.trim()) return 'A caption is required'
        if (isCarousel) {
            if (tiles.length < 2) return 'A carousel needs at least 2 images'
        } else if (!single) {
            return 'Add the required media first.'
        }
        return null
    }

    const run = async (action: 'draft' | 'submit') => {
        setError(null)
        const content = buildContent()
        if (!content) {
            setError('Add the required media first.')
            return
        }
        if (action === 'submit') {
            const invalid = validateSubmit()
            if (invalid) {
                setError(invalid)
                return
            }
        }
        setBusy(true)
        try {
            if (action === 'draft') await saveDraft({ deliverableId, text: caption, content })
            else await submit({ deliverableId, text: caption, content })
        } catch (e) {
            setError(errorMessage(e))
        } finally {
            setBusy(false)
        }
    }

    const disabled = busy || uploading

    return (
        <div className="rounded-[14px] border border-[#ebe5d8] bg-white p-[18px]">
            <div className="mb-[14px] flex items-center gap-[9px]">
                <span className="flex h-5 items-center rounded-md bg-[#eef7d6] px-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5f7330]">
                    Influencer
                </span>
                <span className="text-[15px] font-semibold text-foreground">{title}</span>
            </div>

            <input
                ref={inputRef}
                type="file"
                accept={ACCEPT[format]}
                className="hidden"
                onChange={handleFile}
            />

            {isCarousel ? (
                <>
                    <div className="mb-[9px] font-mono text-[10px] font-semibold uppercase tracking-[.13em] text-[#a8a498]">
                        Carousel images{' '}
                        <span className="tracking-normal text-[#c2bcae] normal-case">
                            · minimum 2
                        </span>
                    </div>
                    <div className="mb-[15px] flex flex-wrap gap-[9px]">
                        {tiles.map((tile, i) => (
                            <div
                                key={i}
                                className="relative h-[110px] w-[88px] overflow-hidden rounded-[9px]"
                                style={{ background: HATCH }}
                            >
                                <Image
                                    src={tile.url}
                                    alt=""
                                    fill
                                    unoptimized
                                    sizes="88px"
                                    className="object-cover"
                                />
                            </div>
                        ))}
                        <button
                            type="button"
                            disabled={disabled}
                            onClick={() => inputRef.current?.click()}
                            className="flex h-[110px] w-[88px] flex-col items-center justify-center gap-1 rounded-[9px] border-[1.5px] border-dashed border-[#d8d1c2] bg-[#faf8f2] text-[#8a877e]"
                        >
                            <span className="text-xl leading-none">+</span>
                            <span className="text-[10px] font-medium">add image</span>
                        </button>
                    </div>
                </>
            ) : (
                <div className="mb-[15px] flex gap-4">
                    <button
                        type="button"
                        disabled={disabled}
                        onClick={() => inputRef.current?.click()}
                        className="flex h-[150px] w-[150px] flex-none flex-col items-center justify-center gap-2 overflow-hidden rounded-[11px] border-[1.5px] border-dashed border-[#d8d1c2] bg-[#faf8f2] text-[#8a877e]"
                        style={single ? { background: HATCH } : undefined}
                    >
                        {single ? (
                            ACCEPT[format].startsWith('video') ? (
                                <video src={single.url} className="size-full object-cover" />
                            ) : (
                                <span className="relative size-full">
                                    <Image
                                        src={single.url}
                                        alt=""
                                        fill
                                        unoptimized
                                        sizes="150px"
                                        className="object-cover"
                                    />
                                </span>
                            )
                        ) : (
                            <>
                                <span className="text-2xl leading-none">↑</span>
                                <span className="text-center text-xs font-semibold leading-[1.35]">
                                    Drop media
                                </span>
                            </>
                        )}
                    </button>
                </div>
            )}

            <div className="mb-[7px] font-mono text-[10px] font-semibold uppercase tracking-[.13em] text-[#a8a498]">
                Caption <span className="text-destructive">*</span>
            </div>
            <Textarea
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Write the caption…"
                className="min-h-[60px] resize-none"
            />

            {error && <div className="mt-2 text-[13px] text-destructive">{error}</div>}

            <div className="mt-[13px] flex justify-end gap-[9px]">
                <Button variant="outline" disabled={disabled} onClick={() => run('draft')}>
                    Save draft
                </Button>
                <Button disabled={disabled} onClick={() => run('submit')}>
                    {submitLabel}
                </Button>
            </div>
        </div>
    )
}
