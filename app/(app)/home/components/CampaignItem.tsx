import { StatusBadge } from '@/components/StatusBadge'
import { Doc } from '@/convex/_generated/dataModel'
import { ChevronRight } from 'lucide-react'
import { Ref } from 'react'
import { useRouter } from 'next/navigation'

type CampaignItemProps = {
    campaign: Doc<'campaigns'>
    counts: { dels: number; infs: number }
    ref?: Ref<HTMLDivElement>
}

export const CampaignItem = ({ campaign, counts, ref }: CampaignItemProps) => {
    const router = useRouter()

    return (
        <div
            onClick={() => router.push(`/campaign/${campaign._id}`)}
            ref={ref}
            className="flex cursor-pointer items-center gap-4 rounded-[11px] border border-border bg-card p-4 transition-all hover:-translate-y-px hover:border-[#ddd6c6] hover:shadow-[0_6px_18px_-8px_rgba(40,30,10,.18)]"
        >
            <div
                className="flex size-[38px] flex-none items-center justify-center rounded-[9px] font-mono text-[11px] font-semibold text-muted-foreground"
                style={{
                    background: 'repeating-linear-gradient(135deg,#f0ebe0 0 6px,#e6e0d2 6px 12px)',
                }}
            >
                IMG
            </div>
            <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2.5">
                    <span className="text-[15px] font-semibold text-foreground">
                        {campaign.name}
                    </span>
                    {campaign.brand && (
                        <>
                            <span className="text-xs text-muted-foreground">·</span>
                            <span className="text-xs font-medium text-muted-foreground">
                                {campaign.brand}
                            </span>
                        </>
                    )}
                </div>
                {campaign.description && (
                    <div className="mt-1 truncate text-[13px] text-muted-foreground">
                        {campaign.description}
                    </div>
                )}
            </div>
            <div className="text-right">
                <div className="text-[13px] font-semibold text-[#3f3e38]">
                    {counts.dels} deliverables
                </div>
                <div className="text-xs text-muted-foreground">{counts.infs} influencers</div>
            </div>
            <StatusBadge status={campaign.status} />
            <ChevronRight className="size-4 text-muted-foreground/60" />
        </div>
    )
}

export default CampaignItem
