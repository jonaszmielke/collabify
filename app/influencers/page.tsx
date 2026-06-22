'use client'

import { NavigationSidebar } from '@/components/NavigationSidebar'
import { api } from '@/convex/_generated/api'
import { useDebouncedState } from '@/hooks/useDebouncedState'
import useFetchMoreObserver from '@/hooks/useFetchMoreObserver'
import { useMutation, usePaginatedQuery } from 'convex/react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

const INFLUENCERS_PER_PAGE = 10

const InfluencersListPage = () => {
    const router = useRouter()

    const [newInfluencerName, setNewInfluencerName] = useState<string>('')
    const [newInfluencerHandle, setNewInfluencerHandle] = useState<string>('')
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

    const createNewInfluencer = useMutation(api.influencers.createInfluencer)

    const handleCreate = async () => {
        const { id } = await createNewInfluencer({
            name: newInfluencerName,
            handle: newInfluencerHandle,
            platforms: [],
        })
        router.push(`/influencers/${id}`)
    }

    return (
        <div className="flex flex-row">
            <NavigationSidebar />
            <div className="mx-auto flex max-w-2xl flex-col gap-8 p-6">
                <section className="flex flex-col gap-3 rounded-lg border border-gray-200 p-4">
                    <h1 className="text-xl font-semibold">Create new influencer</h1>
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={newInfluencerName}
                            onChange={(e) => setNewInfluencerName(e.target.value)}
                            placeholder="Enter influencer name"
                            className="flex-1 rounded border border-gray-300 px-3 py-2"
                        />
                        <input
                            type="text"
                            value={newInfluencerHandle}
                            onChange={(e) => setNewInfluencerHandle(e.target.value)}
                            placeholder="Enter handle"
                            className="flex-1 rounded border border-gray-300 px-3 py-2"
                        />
                        <button
                            onClick={() => handleCreate()}
                            className="rounded bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
                        >
                            Create influencer
                        </button>
                    </div>
                </section>

                <section className="flex flex-col gap-3">
                    <h1 className="text-xl font-semibold">Existing influencers</h1>
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by name"
                        className="rounded border border-gray-300 px-3 py-2"
                    />
                    <div className="flex flex-col gap-2">
                        {results.map((influencer, index) => (
                            <div
                                key={influencer._id}
                                className="cursor-pointer rounded-lg border border-gray-200 p-4 hover:bg-gray-50 hover:text-black"
                                onClick={() => router.push(`/influencers/${influencer._id}`)}
                                ref={index === results.length - 1 ? lastElementRef : null}
                            >
                                <div className="flex items-center justify-between">
                                    <h2 className="font-medium">{influencer.name}</h2>
                                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-black">
                                        @{influencer.handle}
                                    </span>
                                </div>
                                {influencer.platforms.length > 0 && (
                                    <p className="text-sm text-gray-600">
                                        {influencer.platforms.join(', ')}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    )
}

export default InfluencersListPage
