import { initialsOf, Round, RoundMedia, timeAgo } from './types'
import { DeliverableType } from '@/types/deliverable'
import Image from 'next/image'

const HATCH = 'repeating-linear-gradient(135deg,#ece6da 0 9px,#e2dccd 9px 18px)'

const ROUND_STATUS: Record<Round['status'], { label: string; dot: string }> = {
    draft: { label: 'Draft', dot: '#a1a1aa' },
    submitted: { label: 'In review', dot: '#637639' },
    changes_requested: { label: 'Changes requested', dot: '#ea7a2a' },
    approved: { label: 'Approved', dot: '#16a34a' },
}

const FEEDBACK_STYLE: Record<
    string,
    { bg: string; label: string; labelColor: string; text: string }
> = {
    changes_requested: {
        bg: '#fbf0e4',
        label: 'Agent · changes requested',
        labelColor: '#b5651e',
        text: '#7a4d18',
    },
    approved: { bg: '#f3f9e4', label: 'Agent · approved', labelColor: '#5f7330', text: '#4d6b16' },
}

const MediaPreview = ({ media }: { media: RoundMedia }) => {
    switch (media.type) {
        case DeliverableType.POST:
            return (
                <div
                    className="relative flex h-[258px] w-[206px] items-end overflow-hidden rounded-[9px] p-[11px]"
                    style={{ background: HATCH }}
                >
                    {media.imageUrl ? (
                        <Image
                            src={media.imageUrl}
                            alt=""
                            fill
                            priority
                            sizes="206px"
                            className="object-cover"
                        />
                    ) : (
                        <span className="font-mono text-[11px] font-medium text-[#a8a498]">
                            IMAGE · 1080×1350
                        </span>
                    )}
                </div>
            )
        case DeliverableType.VIDEO:
        case DeliverableType.REEL:
            return (
                <div
                    className="relative h-[300px] w-[174px] overflow-hidden rounded-[9px]"
                    style={{ background: HATCH }}
                >
                    {media.videoUrl ? (
                        <video src={media.videoUrl} controls className="size-full object-cover" />
                    ) : (
                        <>
                            <div className="flex size-full items-center justify-center">
                                <div className="flex size-[46px] items-center justify-center rounded-full bg-[#1a1a17]/50">
                                    <div className="ml-1 size-0 border-y-8 border-l-13 border-y-transparent border-l-white" />
                                </div>
                            </div>
                            <span className="absolute bottom-[11px] left-[10px] rounded-[5px] bg-[#1a1a17]/50 px-[7px] py-0.5 font-mono text-[11px] font-medium text-white">
                                0:38
                            </span>
                        </>
                    )}
                </div>
            )
        case DeliverableType.STORY:
            return (
                <div
                    className="relative h-[300px] w-[174px] overflow-hidden rounded-[9px]"
                    style={{ background: HATCH }}
                >
                    {media.mediaUrl ? (
                        <Image
                            src={media.mediaUrl}
                            alt=""
                            fill
                            priority
                            sizes="174px"
                            className="object-cover"
                        />
                    ) : (
                        <>
                            <div className="absolute inset-x-[9px] top-[9px] flex gap-1">
                                <div className="h-[3px] flex-1 rounded-sm bg-white" />
                                <div className="h-[3px] flex-1 rounded-sm bg-white/45" />
                                <div className="h-[3px] flex-1 rounded-sm bg-white/45" />
                            </div>
                            <span className="absolute bottom-[11px] left-[11px] rounded-[5px] bg-[#1a1a17]/50 px-[7px] py-0.5 font-mono text-[11px] font-medium text-white">
                                STORY · 9:16
                            </span>
                        </>
                    )}
                </div>
            )
        case DeliverableType.CAROUSEL: {
            const urls = media.imageUrls
            const tiles = urls.length ? urls : [null, null, null]
            return (
                <div className="flex flex-col gap-2">
                    <div className="flex gap-[7px]">
                        {tiles.map((url, i) => (
                            <div
                                key={i}
                                className="relative flex h-[128px] w-[102px] items-end overflow-hidden rounded-lg p-[7px]"
                                style={{ background: HATCH }}
                            >
                                {url ? (
                                    <Image
                                        src={url}
                                        alt=""
                                        fill
                                        priority
                                        sizes="102px"
                                        className="object-cover"
                                    />
                                ) : (
                                    <span className="font-mono text-[10px] font-medium text-[#a8a498]">
                                        {String(i + 1).padStart(2, '0')}
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>
                    <span className="font-mono text-[11px] font-medium text-[#a8a498]">
                        carousel · {urls.length} images
                    </span>
                </div>
            )
        }
    }
}

export const SubmissionRound = ({ round, authorName }: { round: Round; authorName: string }) => {
    const status = ROUND_STATUS[round.status]
    const fb = round.feedback ? FEEDBACK_STYLE[round.status] : null

    return (
        <div className="overflow-hidden rounded-[13px] border border-[#ebe5d8] bg-white">
            <div className="flex items-center gap-[11px] border-b border-[#f3efe5] px-4 py-[13px]">
                <div className="flex size-[34px] flex-none items-center justify-center rounded-full bg-accent-soft font-mono text-xs font-semibold text-accent-text">
                    {initialsOf(authorName)}
                </div>
                <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-foreground">{authorName}</span>
                        <span className="flex h-[18px] items-center rounded-[5px] bg-[#eef7d6] px-[7px] font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5f7330]">
                            Influencer
                        </span>
                    </div>
                    <div className="mt-0.5 text-xs text-[#a8a498]">
                        {round.roundLabel} · {timeAgo(round._creationTime)}
                    </div>
                </div>
                <span className="flex h-6 flex-none items-center gap-1.5 rounded-[7px] bg-[#f1ede3] px-2.5 text-xs font-medium text-[#3f3e38]">
                    <span className="size-1.5 rounded-full" style={{ background: status.dot }} />
                    {status.label}
                </span>
            </div>

            <div className="flex items-start gap-4 px-4 py-[15px]">
                <div className="relative flex-none">
                    <MediaPreview media={round.media} />
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-3">
                    <div>
                        <div className="mb-1.5 font-mono text-[10px] font-semibold uppercase tracking-[.13em] text-[#a8a498]">
                            Caption
                        </div>
                        <div className="text-sm leading-[1.55] text-[#3f3e38]">{round.text}</div>
                    </div>
                    {fb && (
                        <div
                            className="rounded-[10px] px-[14px] py-3"
                            style={{ background: fb.bg }}
                        >
                            <div
                                className="mb-[5px] font-mono text-[10px] font-semibold uppercase tracking-widest"
                                style={{ color: fb.labelColor }}
                            >
                                {fb.label}
                            </div>
                            <div className="text-[13px] leading-[1.55]" style={{ color: fb.text }}>
                                {round.feedback}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
