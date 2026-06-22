'use client'

import { AddCampaignModal } from './components/AddCampaignModal'
import { StatusBadge } from '@/components/StatusBadge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { api } from '@/convex/_generated/api'
import { useDebouncedState } from '@/hooks/useDebouncedState'
import useFetchMoreObserver from '@/hooks/useFetchMoreObserver'
import { usePaginatedQuery } from 'convex/react'
import { ChevronRight, Loader2, Search } from 'lucide-react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

const CAMPAIGNS_PER_PAGE = 10

const FILTERS = ['All', 'Active', 'Draft', 'Completed']

// Per-row counts aren't returned by the list query yet — mocked for display.
const MOCK_COUNTS = [
    { dels: 12, infs: 5 },
    { dels: 8, infs: 4 },
    { dels: 9, infs: 6 },
    { dels: 4, infs: 3 },
    { dels: 15, infs: 3 },
    { dels: 2, infs: 2 },
]

const HomePage = () => {
    const router = useRouter()

    const [modalOpen, setModalOpen] = useState<boolean>(false)
    const [activeFilter, setActiveFilter] = useState<string>('All')
    const [search, debouncedSearch, setSearch] = useDebouncedState<string>('', 500)

    const { results, status, loadMore } = usePaginatedQuery(
        api.campaigns.getCampaignsList,
        { search: debouncedSearch.trim() ? debouncedSearch.trim() : undefined },
        { initialNumItems: CAMPAIGNS_PER_PAGE }
    )
    const { lastElementRef } = useFetchMoreObserver({
        status,
        loadMore,
        numItems: CAMPAIGNS_PER_PAGE,
    })

    return (
        <div className="mx-auto flex max-w-5xl flex-col">
            <div className="flex items-start justify-between gap-6 px-[30px] pt-6 pb-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Campaigns</h1>
                    <div className="mt-1 flex items-center gap-2">
                        <span
                            className="size-[7px] rounded-full bg-[#16a34a]"
                            style={{ animation: 'livePulse 2s ease-in-out infinite' }}
                        />
                        <span className="text-[13px] text-muted-foreground">
                            Live · {results.length} programs in your workspace
                        </span>
                    </div>
                </div>
                <Button size="lg" onClick={() => setModalOpen(true)}>
                    Create →
                </Button>
            </div>

            <div className="flex items-center gap-2.5 border-b border-border px-[30px] pb-3.5">
                <div className="relative max-w-[300px] flex-1">
                    <Search className="absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search campaigns…"
                        className="h-9 rounded-[9px] bg-card pl-8"
                    />
                </div>
                <div className="flex gap-1.5">
                    {FILTERS.map((filter) => (
                        <button
                            key={filter}
                            onClick={() => setActiveFilter(filter)}
                            className={
                                activeFilter === filter
                                    ? 'flex h-[30px] items-center rounded-lg bg-foreground px-3 text-[13px] font-medium text-background'
                                    : 'flex h-[30px] items-center rounded-lg border border-border px-3 text-[13px] font-medium text-muted-foreground hover:bg-muted'
                            }
                        >
                            {filter}
                        </button>
                    ))}
                </div>
                <span className="ml-auto font-mono text-xs text-muted-foreground">
                    sorted · recent
                </span>
            </div>

            <div className="flex flex-col gap-2.5 px-[30px] py-3.5">
                {results.map((campaign, index) => {
                    const counts = MOCK_COUNTS[index % MOCK_COUNTS.length]
                    return (
                        <div
                            key={campaign._id}
                            onClick={() => router.push(`/campaign/${campaign._id}`)}
                            ref={index === results.length - 1 ? lastElementRef : null}
                            className="flex cursor-pointer items-center gap-4 rounded-[11px] border border-border bg-card p-4 transition-all hover:-translate-y-px hover:border-[#ddd6c6] hover:shadow-[0_6px_18px_-8px_rgba(40,30,10,.18)]"
                        >
                            <div
                                className="flex size-[38px] flex-none items-center justify-center rounded-[9px] font-mono text-[11px] font-semibold text-muted-foreground"
                                style={{
                                    background:
                                        'repeating-linear-gradient(135deg,#f0ebe0 0 6px,#e6e0d2 6px 12px)',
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
                                <div className="text-xs text-muted-foreground">
                                    {counts.infs} influencers
                                </div>
                            </div>
                            <StatusBadge status={campaign.status} />
                            <ChevronRight className="size-4 text-muted-foreground/60" />
                        </div>
                    )
                })}

                {status === 'LoadingMore' && (
                    <div className="flex items-center justify-center gap-2 p-2.5 font-mono text-xs text-muted-foreground">
                        <Loader2 className="size-3.5 animate-spin" />
                        Loading more…
                    </div>
                )}
            </div>

            <AddCampaignModal open={modalOpen} onOpenChange={setModalOpen} />
        </div>
    )
}

export default HomePage
