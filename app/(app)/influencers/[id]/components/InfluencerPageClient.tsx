'use client'

import { PlatformChip } from '@/components/PlatformChip'
import { StatusBadge } from '@/components/StatusBadge'
import { api } from '@/convex/_generated/api'
import { Preloaded, usePreloadedQuery } from 'convex/react'

const PLATFORM_LABELS: Record<string, string> = {
    tiktok: 'TikTok',
    instagram: 'Instagram',
    youtube: 'YouTube',
}

// Not in the schema yet — mocked for display.
const MOCK_BIO =
    'Beauty and skincare creator. Texture-obsessed close-ups, honest reviews, and a calm, considered tone her audience trusts.'
const MOCK_STATS = [
    { k: 'Campaigns', v: '6' },
    { k: 'Deliverables', v: '18' },
    { k: 'Approval rate', v: '94%' },
]
const MOCK_RECENT = [
    { name: 'Hero Reel — texture close-up', status: 'approved' },
    { name: 'Carousel — before and after', status: 'posted' },
    { name: 'TikTok GRWM integration', status: 'in_review' },
    { name: 'IG Story — restock alert', status: 'assigned' },
]
const MOCK_CAMPAIGNS = [
    { name: 'Summer Glow Launch', role: '3 deliverables', status: 'active' },
    { name: 'Hydration Heroes', role: '2 deliverables', status: 'active' },
    { name: 'Spring Capsule Drop', role: '4 deliverables', status: 'completed' },
]

export const InfluencerPageClient = ({
    preloaded,
}: {
    preloaded: Preloaded<typeof api.influencers.getInfluencerById>
}) => {
    const influencer = usePreloadedQuery(preloaded)

    if (influencer === undefined) {
        return <div className="mx-auto max-w-5xl p-8 text-muted-foreground">Loading…</div>
    }

    if (influencer === null) {
        return (
            <div className="mx-auto max-w-5xl p-8 text-muted-foreground">Influencer not found</div>
        )
    }

    const platformsLabel = (influencer.platforms ?? [])
        .map((p) => PLATFORM_LABELS[p] ?? p)
        .join(' · ')

    return (
        <div className="mx-auto flex max-w-5xl">
            <div className="flex flex-1 flex-col p-[34px]">
                <div className="mb-2.5 font-mono text-[11px] font-semibold tracking-[0.18em] text-accent-text uppercase">
                    Influencer
                </div>
                <h1 className="text-[46px] leading-none font-bold tracking-tight">
                    {influencer.name}
                </h1>
                <div className="mt-3 flex items-center gap-3">
                    <span className="flex h-[26px] items-center rounded-[7px] bg-accent-soft px-3 font-mono text-[13px] font-semibold text-accent-text">
                        {influencer.handle ? `@${influencer.handle}` : influencer.email}
                    </span>
                    {platformsLabel && (
                        <span className="text-[13px] font-medium text-muted-foreground">
                            {platformsLabel}
                        </span>
                    )}
                </div>

                {!influencer.hasJoined ? (
                    <div className="mt-4 max-w-[460px] rounded-xl border border-border bg-muted px-4 py-3 text-[13px] text-muted-foreground">
                        This influencer hasn&apos;t joined the app yet. They&apos;ll set up their
                        profile after accepting their email invite.
                    </div>
                ) : (
                    <div className="mt-4 max-w-[460px] text-[15px] leading-relaxed text-[#57564f]">
                        {MOCK_BIO}
                    </div>
                )}

                <div className="mt-[26px] flex gap-3">
                    {MOCK_STATS.map((stat) => (
                        <div
                            key={stat.k}
                            className="flex-1 rounded-xl border border-border bg-card px-[18px] py-4"
                        >
                            <div className="text-[26px] font-bold tracking-tight text-foreground">
                                {stat.v}
                            </div>
                            <div className="mt-0.5 text-[13px] text-muted-foreground">{stat.k}</div>
                        </div>
                    ))}
                </div>

                <div className="mt-7">
                    <div className="mb-3 text-sm font-bold text-foreground">
                        Recent deliverables
                    </div>
                    <div className="flex flex-col gap-2">
                        {MOCK_RECENT.map((item) => (
                            <div
                                key={item.name}
                                className="flex items-center gap-3 rounded-[11px] border border-border bg-card px-3.5 py-3"
                            >
                                <span className="flex-1 text-sm font-medium text-[#2a2924]">
                                    {item.name}
                                </span>
                                <StatusBadge status={item.status} />
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <aside className="flex w-[372px] flex-none flex-col gap-5 border-l border-border bg-[#faf7f0] px-6 py-[26px]">
                <div
                    className="flex h-[236px] flex-none items-center justify-center rounded-[14px] font-mono text-xs text-muted-foreground"
                    style={{
                        background:
                            'repeating-linear-gradient(135deg,#ece6da 0 9px,#e2dccd 9px 18px)',
                    }}
                >
                    PORTRAIT
                </div>

                <div className="flex flex-col">
                    <div className="mb-3 text-sm font-bold text-foreground">Active campaigns</div>
                    <div className="flex flex-col gap-2">
                        {MOCK_CAMPAIGNS.map((campaign) => (
                            <div
                                key={campaign.name}
                                className="flex items-center gap-3 rounded-[11px] border border-border bg-card px-3.5 py-3"
                            >
                                <div
                                    className="size-[30px] flex-none rounded-lg"
                                    style={{
                                        background:
                                            'repeating-linear-gradient(135deg,#f0ebe0 0 5px,#e6e0d2 5px 10px)',
                                    }}
                                />
                                <div className="min-w-0 flex-1">
                                    <div className="text-[13px] font-semibold text-foreground">
                                        {campaign.name}
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                        {campaign.role}
                                    </div>
                                </div>
                                <StatusBadge status={campaign.status} />
                            </div>
                        ))}
                    </div>
                </div>

                {influencer.platforms && influencer.platforms.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                        {influencer.platforms.map((platform) => (
                            <PlatformChip key={platform} platform={platform} />
                        ))}
                    </div>
                )}
            </aside>
        </div>
    )
}
