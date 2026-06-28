'use client'

import { StatusBadge } from '@/components/StatusBadge'
import { api } from '@/convex/_generated/api'
import { DerivedDeliverableStatus } from '@/types/deliverable'
import { Preloaded, usePreloadedQuery } from 'convex/react'
import { FunctionReturnType } from 'convex/server'
import Link from 'next/link'

type MyDeliverables = FunctionReturnType<typeof api.deliverables.getMyDeliverables>
type Group = MyDeliverables['groups'][number]
type Deliverable = Group['deliverables'][number]

// Statuses the creator still has to act on (vs. waiting on review / done).
const NEEDS_ACTION: Deliverable['status'][] = [
    DerivedDeliverableStatus.ASSIGNED,
    DerivedDeliverableStatus.DRAFT,
    DerivedDeliverableStatus.CHANGES_REQUESTED,
]

const titleCase = (value: string) => value.charAt(0).toUpperCase() + value.slice(1).toLowerCase()

const STAT_CARDS: { key: string; label: string; color: string; match: Deliverable['status'][] }[] =
    [
        { key: 'needs', label: 'Needs action', color: '#dc2626', match: NEEDS_ACTION },
        {
            key: 'review',
            label: 'In review',
            color: 'var(--accent-text)',
            match: [DerivedDeliverableStatus.IN_REVIEW],
        },
        {
            key: 'approved',
            label: 'Approved',
            color: '#16a34a',
            match: [DerivedDeliverableStatus.APPROVED],
        },
        {
            key: 'posted',
            label: 'Posted',
            color: '#2563eb',
            match: [DerivedDeliverableStatus.POSTED],
        },
    ]

export const InfluencerHome = ({
    preloaded,
}: {
    preloaded: Preloaded<typeof api.deliverables.getMyDeliverables>
}) => {
    const data = usePreloadedQuery(preloaded)

    if (data === undefined) {
        return <div className="mx-auto max-w-5xl p-8 text-muted-foreground">Loading…</div>
    }

    const { influencerName, groups } = data
    const firstName = influencerName?.trim().split(/\s+/)[0] ?? 'there'

    const allDeliverables = groups.flatMap((group) => group.deliverables)
    const countFor = (statuses: Deliverable['status'][]) =>
        allDeliverables.filter((deliverable) => statuses.includes(deliverable.status)).length

    return (
        <div className="mx-auto flex max-w-5xl flex-col">
            <div className="flex items-start justify-between gap-6 border-b border-border px-8 pt-6 pb-[18px]">
                <div>
                    <h2 className="text-[26px] font-bold tracking-tight">Hi, {firstName} 👋</h2>
                    <div className="mt-1.5 flex items-center gap-2">
                        <span
                            className="size-[7px] rounded-full bg-[#16a34a]"
                            style={{ animation: 'livePulse 2s ease-in-out infinite' }}
                        />
                        <span className="text-[13px] text-muted-foreground">
                            {allDeliverables.length} deliverables assigned to you across{' '}
                            {groups.length} campaigns
                        </span>
                    </div>
                </div>
                <div className="flex gap-2.5">
                    {STAT_CARDS.map((stat) => (
                        <div
                            key={stat.key}
                            className="min-w-[118px] rounded-xl border border-border bg-card px-4 py-3"
                        >
                            <div
                                className="text-[22px] font-bold tracking-tight"
                                style={{ color: stat.color }}
                            >
                                {countFor(stat.match)}
                            </div>
                            <div className="mt-px text-xs text-muted-foreground">{stat.label}</div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="flex items-center gap-2.5 border-b border-border px-8 py-3.5">
                <h3 className="text-base font-bold">My deliverables</h3>
                <span className="ml-auto font-mono text-xs text-muted-foreground">
                    grouped by campaign
                </span>
            </div>

            <div className="flex flex-col gap-4 px-8 py-[18px] pb-7">
                {groups.length === 0 && (
                    <div className="rounded-[13px] border border-border bg-card p-8 text-center text-sm text-muted-foreground">
                        No deliverables assigned to you yet.
                    </div>
                )}

                {groups.map((group, index) => {
                    const name = group.campaign?.name ?? 'Unknown campaign'
                    const brand = group.campaign?.brand

                    return (
                        <div
                            key={group.campaign?._id ?? index}
                            className="overflow-hidden rounded-[13px] border border-border bg-card"
                        >
                            <div className="flex items-center gap-3 border-b border-band-border bg-band px-4 py-3.5">
                                <div
                                    className="flex size-[38px] flex-none items-center justify-center rounded-[9px] font-mono text-[11px] font-semibold text-muted-foreground"
                                    style={{
                                        background:
                                            'repeating-linear-gradient(135deg,#f0ebe0 0 6px,#e6e0d2 6px 12px)',
                                    }}
                                >
                                    IMG
                                </div>
                                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                                    <span className="text-[15px] font-semibold text-foreground">
                                        {name}
                                    </span>
                                    {brand && (
                                        <>
                                            <span className="text-xs text-muted-foreground">·</span>
                                            <span className="text-xs font-medium text-muted-foreground">
                                                {brand}
                                            </span>
                                        </>
                                    )}
                                </div>
                            </div>

                            {group.deliverables.map((deliverable) => (
                                <Link
                                    key={deliverable.id}
                                    href={`/deliverable/${deliverable.id}`}
                                    className="flex items-center gap-3.5 border-t border-[#f3efe5] px-4 py-3.5 transition-colors hover:bg-[#faf8f2]"
                                >
                                    <span className="size-[6px] flex-none rounded-full bg-[#d8d1c2]" />
                                    <div className="min-w-0 flex-1">
                                        <div className="text-sm font-medium text-[#2a2924]">
                                            {deliverable.name}
                                        </div>
                                        <div className="mt-0.5 font-mono text-xs text-muted-foreground">
                                            {titleCase(deliverable.platform)} ·{' '}
                                            {titleCase(deliverable.format)}
                                        </div>
                                    </div>
                                    <StatusBadge status={deliverable.status} />
                                </Link>
                            ))}
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
