import { cn } from '@/lib/utils'

type StatusMeta = { label: string; dot: string }

// Covers both campaign and deliverable statuses. `draft` is shared by both.
const STATUS: Record<string, StatusMeta> = {
    // campaigns
    draft: { label: 'Draft', dot: '#a1a1aa' },
    active: { label: 'Active', dot: '#16a34a' },
    completed: { label: 'Completed', dot: '#1a1a17' },
    // deliverables
    assigned: { label: 'Assigned', dot: '#a1a1aa' },
    in_review: { label: 'In review', dot: 'var(--accent-text)' },
    changes_requested: { label: 'Changes requested', dot: '#ea7a2a' },
    approved: { label: 'Approved', dot: '#16a34a' },
    posted: { label: 'Posted', dot: '#16a34a' },
}

type StatusBadgeProps = {
    status: string
    className?: string
}

export const StatusBadge = ({ status, className }: StatusBadgeProps) => {
    const meta = STATUS[status] ?? { label: status, dot: '#a1a1aa' }

    return (
        <span
            className={cn(
                'inline-flex h-6 items-center gap-1.5 rounded-[7px] bg-muted px-2.5 text-xs font-medium text-[#3f3e38]',
                className
            )}
        >
            <span className="size-1.5 rounded-full" style={{ background: meta.dot }} />
            {meta.label}
        </span>
    )
}
