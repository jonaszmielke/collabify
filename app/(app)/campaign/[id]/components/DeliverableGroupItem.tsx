import { PlatformChip } from '@/components/PlatformChip'
import { StatusBadge } from '@/components/StatusBadge'
import { api } from '@/convex/_generated/api'
import { Doc } from '@/convex/_generated/dataModel'
import { FunctionReturnType } from 'convex/server'
import Link from 'next/link'

type Campaign = NonNullable<FunctionReturnType<typeof api.campaigns.getCampaignById>>
type DeliverableGroup = Campaign['deliverables'][number]

type DeliverableGroupItemProps = {
    group: DeliverableGroup
    platforms: NonNullable<Doc<'influencers'>['platforms']>
}

export const DeliverableGroupItem = ({ group, platforms }: DeliverableGroupItemProps) => {
    const name = group.influencer?.name ?? 'Unknown influencer'
    const handle = group.influencer?.handle

    return (
        <div className="overflow-hidden rounded-[13px] border border-border bg-card">
            <div className="flex items-center gap-3 border-b border-band-border bg-band px-4 py-3.5">
                <div className="flex size-[34px] flex-none items-center justify-center rounded-full border border-[#f3ffd9] bg-card font-mono text-[11px] font-semibold text-accent-text">
                    IMG
                </div>
                <div className="flex-1">
                    <div className="text-sm font-semibold text-foreground">{name}</div>
                    {handle && <div className="font-mono text-xs text-accent-text">@{handle}</div>}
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
                <Link
                    key={deliverable.id}
                    href={`/deliverable/${deliverable.id}`}
                    className="flex items-center gap-3.5 border-t border-[#f3efe5] px-4 py-3 transition-colors hover:bg-[#faf8f2]"
                >
                    <span className="size-[5px] flex-none rounded-full bg-[#d8d1c2]" />
                    <span className="flex-1 text-sm font-medium text-[#2a2924]">
                        {deliverable.name}
                    </span>
                    <StatusBadge status={deliverable.status} />
                </Link>
            ))}
        </div>
    )
}
