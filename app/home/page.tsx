'use client'

import { NavigationSidebar } from '@/components/NavigationSidebar'
import { api } from '@/convex/_generated/api'
import { useDebouncedState } from '@/hooks/useDebouncedState'
import useFetchMoreObserver from '@/hooks/useFetchMoreObserver'
import { useMutation, usePaginatedQuery } from 'convex/react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

const CAMPAIGNS_PER_PAGE = 10

const HomePage = () => {
    const router = useRouter()

    const [newCampaignName, setNewCampaignName] = useState<string>('')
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

    const createNewCampaign = useMutation(api.campaigns.createCampaign)

    const handleCreate = async () => {
        const { id } = await createNewCampaign({ name: newCampaignName })
        router.push(`/campaign/${id}`)
    }

    return (
        <div className="flex flex-row">
            <NavigationSidebar />

            <div className="mx-auto flex max-w-2xl flex-col gap-8 p-6">
                <section className="flex flex-col gap-3 rounded-lg border border-gray-200 p-4">
                    <h1 className="text-xl font-semibold">Create new campaign</h1>
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={newCampaignName}
                            onChange={(e) => setNewCampaignName(e.target.value)}
                            placeholder="Enter campaign name"
                            className="flex-1 rounded border border-gray-300 px-3 py-2"
                        />
                        <button
                            onClick={() => handleCreate()}
                            className="rounded bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
                        >
                            Create campaign
                        </button>
                    </div>
                </section>

                <section className="flex flex-col gap-3">
                    <h1 className="text-xl font-semibold">Existing campaigns</h1>
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by name"
                        className="rounded border border-gray-300 px-3 py-2"
                    />
                    <div className="flex flex-col gap-2">
                        {results.map((campaign, index) => (
                            <div
                                key={campaign._id}
                                className="cursor-pointer rounded-lg border border-gray-200 p-4 hover:bg-gray-50 hover:text-black"
                                onClick={() => router.push(`/campaign/${campaign._id}`)}
                                ref={index === results.length - 1 ? lastElementRef : null}
                            >
                                <div className="flex items-center justify-between">
                                    <h2 className="font-medium">{campaign.name}</h2>
                                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-black">
                                        {campaign.status}
                                    </span>
                                </div>
                                {campaign.description && (
                                    <p className="text-sm text-gray-600">{campaign.description}</p>
                                )}
                                {campaign.brand && (
                                    <p className="text-sm text-gray-500">{campaign.brand}</p>
                                )}
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    )
}

export default HomePage
