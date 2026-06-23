'use client'

import { PlatformChip } from '@/components/PlatformChip'
import { Doc } from '@/convex/_generated/dataModel'
import { Ref } from 'react'
import { useRouter } from 'next/navigation'

type InfluencerItemProps = {
    influencer: Doc<'influencers'> & { hasJoined: boolean }
    stats: { followers: string; camps: number }
    ref?: Ref<HTMLDivElement>
}

export const InfluencerItem = ({ influencer, stats, ref }: InfluencerItemProps) => {
    const router = useRouter()

    return (
        <div
            onClick={() => router.push(`/influencers/${influencer._id}`)}
            ref={ref}
            className="flex cursor-pointer flex-col gap-3.5 rounded-[13px] border border-border bg-card p-[18px] transition-all hover:-translate-y-px hover:border-[#ddd6c6] hover:shadow-[0_6px_18px_-8px_rgba(40,30,10,.18)]"
        >
            <div className="flex items-start gap-3">
                <div className="flex size-[46px] flex-none items-center justify-center rounded-full bg-accent-soft font-mono text-sm font-semibold text-accent-text">
                    IMG
                </div>
                <div className="min-w-0 flex-1">
                    <div className="truncate text-[15px] font-semibold text-foreground">
                        {influencer.name}
                    </div>
                    {influencer.handle ? (
                        <div className="font-mono text-xs text-accent-text">
                            @{influencer.handle}
                        </div>
                    ) : (
                        <div className="font-mono text-xs text-muted-foreground">
                            {influencer.email}
                        </div>
                    )}
                </div>
                {!influencer.hasJoined && (
                    <span className="flex h-[22px] flex-none items-center gap-1.5 rounded-full bg-muted px-2.5 text-[11px] font-medium text-muted-foreground">
                        <span className="size-1.5 rounded-full bg-[#a1a1aa]" />
                        Not joined
                    </span>
                )}
            </div>

            {influencer.platforms && influencer.platforms.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                    {influencer.platforms.map((platform) => (
                        <PlatformChip key={platform} platform={platform} />
                    ))}
                </div>
            )}

            <div className="flex border-t border-[#f3efe5] pt-3.5">
                <div className="flex-1">
                    <div className="text-base font-bold text-foreground">{stats.followers}</div>
                    <div className="text-[11px] text-muted-foreground">Followers</div>
                </div>
                <div className="flex-1">
                    <div className="text-base font-bold text-foreground">{stats.camps}</div>
                    <div className="text-[11px] text-muted-foreground">Campaigns</div>
                </div>
            </div>
        </div>
    )
}
