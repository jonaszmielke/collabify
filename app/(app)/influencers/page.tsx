'use client'

import { AddInfluencerModal } from './components/AddInfluencerModal'
import { PlatformChip } from '@/components/PlatformChip'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { api } from '@/convex/_generated/api'
import { useDebouncedState } from '@/hooks/useDebouncedState'
import useFetchMoreObserver from '@/hooks/useFetchMoreObserver'
import { usePaginatedQuery } from 'convex/react'
import { Plus, Search } from 'lucide-react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

const INFLUENCERS_PER_PAGE = 10

// Followers and per-creator campaign counts aren't in the schema yet — mocked for display.
const MOCK_STATS = [
    { followers: '248K', camps: 3 },
    { followers: '512K', camps: 2 },
    { followers: '89K', camps: 1 },
    { followers: '134K', camps: 2 },
    { followers: '310K', camps: 0 },
    { followers: '176K', camps: 1 },
]

const initialsOf = (name: string) =>
    name
        .split(' ')
        .map((part) => part[0])
        .filter(Boolean)
        .slice(0, 2)
        .join('')
        .toUpperCase()

const InfluencersListPage = () => {
    const router = useRouter()

    const [modalOpen, setModalOpen] = useState<boolean>(false)
    const [search, debouncedSearch, setSearch] = useDebouncedState<string>('', 500)

    const { results, status, loadMore } = usePaginatedQuery(
        api.influencers.getInfluencersList,
        { search: debouncedSearch.trim() ? debouncedSearch.trim() : undefined },
        { initialNumItems: INFLUENCERS_PER_PAGE }
    )
    const { lastElementRef } = useFetchMoreObserver({
        status,
        loadMore,
        numItems: INFLUENCERS_PER_PAGE,
    })

    return (
        <div className="mx-auto flex max-w-5xl flex-col">
            <div className="flex items-start justify-between gap-6 px-[30px] pt-6 pb-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Influencers</h1>
                    <div className="mt-1 flex items-center gap-2">
                        <span
                            className="size-[7px] rounded-full bg-[#16a34a]"
                            style={{ animation: 'livePulse 2s ease-in-out infinite' }}
                        />
                        <span className="text-[13px] text-muted-foreground">
                            Live · {results.length} creators in your roster
                        </span>
                    </div>
                </div>
                <Button size="lg" onClick={() => setModalOpen(true)}>
                    <Plus className="size-4" />
                    Add influencer
                </Button>
            </div>

            <div className="flex items-center gap-2.5 border-b border-border px-[30px] pb-3.5">
                <div className="relative max-w-[300px] flex-1">
                    <Search className="absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search creators…"
                        className="h-9 rounded-[9px] bg-card pl-8"
                    />
                </div>
                <span className="ml-auto font-mono text-xs text-muted-foreground">
                    sorted · followers
                </span>
            </div>

            <div className="grid grid-cols-1 gap-3.5 px-[30px] py-[18px] sm:grid-cols-2 lg:grid-cols-3">
                {results.map((influencer, index) => {
                    const stats = MOCK_STATS[index % MOCK_STATS.length]
                    return (
                        <div
                            key={influencer._id}
                            onClick={() => router.push(`/influencers/${influencer._id}`)}
                            ref={index === results.length - 1 ? lastElementRef : null}
                            className="flex cursor-pointer flex-col gap-3.5 rounded-[13px] border border-border bg-card p-[18px] transition-all hover:-translate-y-px hover:border-[#ddd6c6] hover:shadow-[0_6px_18px_-8px_rgba(40,30,10,.18)]"
                        >
                            <div className="flex items-start gap-3">
                                <div className="flex size-[46px] flex-none items-center justify-center rounded-full bg-accent-soft font-mono text-sm font-semibold text-accent-text">
                                    {initialsOf(influencer.name)}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="truncate text-[15px] font-semibold text-foreground">
                                        {influencer.name}
                                    </div>
                                    <div className="font-mono text-xs text-accent-text">
                                        @{influencer.handle}
                                    </div>
                                </div>
                            </div>

                            {influencer.platforms.length > 0 && (
                                <div className="flex flex-wrap gap-1.5">
                                    {influencer.platforms.map((platform) => (
                                        <PlatformChip key={platform} platform={platform} />
                                    ))}
                                </div>
                            )}

                            <div className="flex border-t border-[#f3efe5] pt-3.5">
                                <div className="flex-1">
                                    <div className="text-base font-bold text-foreground">
                                        {stats.followers}
                                    </div>
                                    <div className="text-[11px] text-muted-foreground">
                                        Followers
                                    </div>
                                </div>
                                <div className="flex-1">
                                    <div className="text-base font-bold text-foreground">
                                        {stats.camps}
                                    </div>
                                    <div className="text-[11px] text-muted-foreground">
                                        Campaigns
                                    </div>
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>

            <AddInfluencerModal open={modalOpen} onOpenChange={setModalOpen} />
        </div>
    )
}

export default InfluencersListPage
