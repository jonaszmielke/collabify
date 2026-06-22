'use client'

import { AddDeliverableModal } from './components/AddDeliverableModal'
import { PlatformChip } from '@/components/PlatformChip'
import { StatusBadge } from '@/components/StatusBadge'
import { Button } from '@/components/ui/button'
import { api } from '@/convex/_generated/api'
import { Id } from '@/convex/_generated/dataModel'
import { useQuery } from 'convex/react'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'

const initialsOf = (name: string) =>
    name
        .split(' ')
        .map((part) => part[0])
        .filter(Boolean)
        .slice(0, 2)
        .join('')
        .toUpperCase()

// Influencer platforms aren't returned by the campaign query yet — mocked per group for display.
const MOCK_PLATFORMS = [
    ['tiktok', 'instagram'],
    ['youtube', 'instagram'],
    ['instagram', 'tiktok', 'youtube'],
]

const CampaignPage = () => {
    const { id } = useParams()

    const [modalOpened, setModalOpened] = useState<boolean>(false)

    const campaign = useQuery(api.campaigns.getCampaignById, {
        id: id as Id<'campaigns'>,
    })

    if (campaign === undefined) {
        return <div className="mx-auto max-w-5xl p-8 text-muted-foreground">Loading…</div>
    }

    if (campaign === null) {
        return (
            <div className="mx-auto max-w-5xl p-8 text-muted-foreground">Campaign not found</div>
        )
    }

    const groups = campaign.deliverables
    const totalDeliverables = groups.reduce((sum, g) => sum + g.deliverables.length, 0)
    const approvedCount = groups.reduce(
        (sum, g) => sum + g.deliverables.filter((d) => d.status === 'approved').length,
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
                            <div className="text-lg font-bold text-foreground">
                                {groups.length}
                            </div>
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
                    const name = group.influencer?.name ?? 'Unknown influencer'
                    const handle = group.influencer?.handle
                    const platforms = MOCK_PLATFORMS[index % MOCK_PLATFORMS.length]
                    return (
                        <div
                            key={handle ?? index}
                            className="overflow-hidden rounded-[13px] border border-border bg-card"
                        >
                            <div className="flex items-center gap-3 border-b border-band-border bg-band px-4 py-3.5">
                                <div className="flex size-[34px] flex-none items-center justify-center rounded-full border border-[#f3ffd9] bg-card font-mono text-[11px] font-semibold text-accent-text">
                                    {initialsOf(name)}
                                </div>
                                <div className="flex-1">
                                    <div className="text-sm font-semibold text-foreground">
                                        {name}
                                    </div>
                                    {handle && (
                                        <div className="font-mono text-xs text-accent-text">
                                            @{handle}
                                        </div>
                                    )}
                                </div>
                                <div className="flex gap-1.5">
                                    {platforms.map((platform) => (
                                        <PlatformChip key={platform} platform={platform} />
                                    ))}
                                </div>
                                <span className="ml-1 text-xs font-medium text-accent-text">
                                    {group.deliverables.length} pieces
                                </span>
                            </div>

                            {group.deliverables.map((deliverable) => (
                                <div
                                    key={deliverable.id}
                                    className="flex items-center gap-3.5 border-t border-[#f3efe5] px-4 py-3 transition-colors hover:bg-[#faf8f2]"
                                >
                                    <span className="size-[5px] flex-none rounded-full bg-[#d8d1c2]" />
                                    <span className="flex-1 text-sm font-medium text-[#2a2924]">
                                        {deliverable.name}
                                    </span>
                                    <StatusBadge status={deliverable.status} />
                                </div>
                            ))}
                        </div>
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

export default CampaignPage
