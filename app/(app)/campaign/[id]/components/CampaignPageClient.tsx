'use client'

import { AddDeliverableModal } from './AddDeliverableModal'
import { DeliverableGroupItem } from './DeliverableGroupItem'
import { StatusBadge } from '@/components/StatusBadge'
import { Button } from '@/components/ui/button'
import { api } from '@/convex/_generated/api'
import { Doc } from '@/convex/_generated/dataModel'
import { Platform } from '@/types/campaign'
import { DerivedDeliverableStatus } from '@/types/deliverable'
import { Preloaded, usePreloadedQuery } from 'convex/react'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import Link from 'next/link'

// Influencer platforms aren't returned by the campaign query yet — mocked per group for display.
const MOCK_PLATFORMS: Doc<'influencers'>['platforms'][] = [
    [Platform.TIKTOK, Platform.INSTAGRAM],
    [Platform.YOUTUBE, Platform.INSTAGRAM],
    [Platform.INSTAGRAM, Platform.TIKTOK, Platform.YOUTUBE],
]

export const CampaignPageClient = ({
    preloaded,
}: {
    preloaded: Preloaded<typeof api.campaigns.getCampaignById>
}) => {
    const [modalOpened, setModalOpened] = useState<boolean>(false)

    const campaign = usePreloadedQuery(preloaded)

    if (campaign === undefined) {
        return <div className="mx-auto max-w-5xl p-8 text-muted-foreground">Loading…</div>
    }

    if (campaign === null) {
        return <div className="mx-auto max-w-5xl p-8 text-muted-foreground">Campaign not found</div>
    }

    const groups = campaign.deliverables
    const totalDeliverables = groups.reduce((sum, g) => sum + g.deliverables.length, 0)
    const approvedCount = groups.reduce(
        (sum, g) =>
            sum +
            g.deliverables.filter((d) => d.status === DerivedDeliverableStatus.APPROVED).length,
        0
    )

    return (
        <div className="mx-auto flex max-w-5xl flex-col">
            <div className="px-8 pt-[18px] font-mono text-xs text-muted-foreground">
                <Link href="/home" className="hover:underline">
                    Campaigns
                </Link>{' '}
                / <span className="text-accent-text">{campaign.name}</span>
            </div>

            <div className="flex items-start justify-between gap-6 border-b border-border px-8 pt-3.5 pb-[22px]">
                <div className="max-w-[640px]">
                    <div className="flex items-center gap-3">
                        <h1 className="text-[28px] font-bold tracking-tight">{campaign.name}</h1>
                        <StatusBadge status={campaign.status} />
                    </div>
                    {campaign.brand && (
                        <div className="mt-[7px] text-sm font-medium text-muted-foreground">
                            {campaign.brand}
                        </div>
                    )}
                    {campaign.description && (
                        <div className="mt-2 text-[15px] leading-relaxed text-[#57564f]">
                            {campaign.description}
                        </div>
                    )}
                    <div className="mt-4 flex gap-[22px]">
                        <div>
                            <div className="text-lg font-bold text-foreground">
                                {totalDeliverables}
                            </div>
                            <div className="text-xs text-muted-foreground">Deliverables</div>
                        </div>
                        <div>
                            <div className="text-lg font-bold text-foreground">{groups.length}</div>
                            <div className="text-xs text-muted-foreground">Influencers</div>
                        </div>
                        <div>
                            <div className="text-lg font-bold text-accent-text">
                                {approvedCount}
                            </div>
                            <div className="text-xs text-muted-foreground">Approved</div>
                        </div>
                    </div>
                </div>
                <Button size="lg" className="flex-none" onClick={() => setModalOpened(true)}>
                    <Plus className="size-4" />
                    Add Deliverable
                </Button>
            </div>

            <div className="flex items-baseline justify-between px-8 pt-[18px] pb-2">
                <h2 className="text-base font-bold">Deliverables</h2>
                <span className="font-mono text-xs text-muted-foreground">
                    grouped by influencer
                </span>
            </div>

            <div className="flex flex-col gap-3.5 px-8 pt-1.5 pb-6">
                {groups.length === 0 && (
                    <div className="rounded-[13px] border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
                        No deliverables yet. Add the first one.
                    </div>
                )}
                {groups.map((group, index) => {
                    const handle = group.influencer?.handle
                    const platforms = MOCK_PLATFORMS[index % MOCK_PLATFORMS.length] ?? []
                    return (
                        <DeliverableGroupItem
                            key={handle ?? index}
                            group={group}
                            platforms={platforms}
                        />
                    )
                })}
            </div>

            {modalOpened && (
                <AddDeliverableModal
                    open={modalOpened}
                    onOpenChange={setModalOpened}
                    campaignId={campaign._id}
                    campaignName={campaign.name}
                    campaignBrand={campaign.brand}
                />
            )}
        </div>
    )
}
