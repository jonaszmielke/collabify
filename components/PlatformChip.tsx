import { cn } from '@/lib/utils'

const LABELS: Record<string, string> = {
    tiktok: 'TikTok',
    instagram: 'Instagram',
    youtube: 'YouTube',
}

type PlatformChipProps = {
    platform: string
    className?: string
}

export const PlatformChip = ({ platform, className }: PlatformChipProps) => {
    return (
        <span
            className={cn(
                'flex h-5 items-center rounded-[5px] border border-chip-border bg-chip-bg px-2 font-mono text-[11px] font-medium text-chip-text',
                className
            )}
        >
            {LABELS[platform] ?? platform}
        </span>
    )
}
