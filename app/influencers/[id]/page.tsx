'use client'

import { api } from '@/convex/_generated/api'
import { Id } from '@/convex/_generated/dataModel'
import { useQuery } from 'convex/react'
import { useParams } from 'next/navigation'

const InfluencerDetailsPage = () => {
    const { id } = useParams()

    const influencer = useQuery(api.influencers.getInfluencerById, {
        id: id as Id<'influencers'>,
    })

    if (influencer === undefined) {
        return <div className="mx-auto max-w-2xl p-6 text-gray-500">Loading…</div>
    }

    if (influencer === null) {
        return <div className="mx-auto max-w-2xl p-6 text-gray-500">Influencer not found</div>
    }

    return (
        <div className="mx-auto flex max-w-2xl flex-col gap-4 p-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold">{influencer.name}</h1>
                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-black">
                    @{influencer.handle}
                </span>
            </div>
            {influencer.platforms.length > 0 && (
                <p className="text-gray-600">Platforms: {influencer.platforms.join(', ')}</p>
            )}
        </div>
    )
}

export default InfluencerDetailsPage
