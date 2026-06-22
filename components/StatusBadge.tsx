import { cn } from '@/lib/utils'

type StatusMeta = { label: string; dot: string }

// Covers both campaign and deliverable statuses (keys are unique across both unions).
const STATUS: Record<string, StatusMeta> = {
    // campaigns
    draft: { label: 'Draft', dot: '#a1a1aa' },
    active: { label: 'Active', dot: '#16a34a' },
    completed: { label: 'Completed', dot: '#1a1a17' },
    // deliverables
    assigned: { label: 'Assigned', dot: '#a1a1aa' },
    draft_submitted: { label: 'Draft submitted', dot: '#f59e0b' },
    in_review: { label: 'In review', dot: 'var(--accent-text)' },
    approved: { label: 'Approved', dot: '#16a34a' },
    posted: { label: 'Posted', dot: '#2563eb' },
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
