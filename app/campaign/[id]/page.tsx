'use client'

import { AddDeliverableModal } from './components/AddDeliverableModal'
import { api } from '@/convex/_generated/api'
import { Id } from '@/convex/_generated/dataModel'
import { useQuery } from 'convex/react'
import { useState } from 'react'
import { useParams } from 'next/navigation'

const CampaignPage = () => {
    const { id } = useParams()

    const [modalOpened, setModalOpened] = useState<boolean>(false)

    const campaign = useQuery(api.campaigns.getCampaignById, {
        id: id as Id<'campaigns'>,
    })

    if (campaign === undefined) {
        return <div className="mx-auto max-w-2xl p-6 text-gray-500">Loading…</div>
    }

    if (campaign === null) {
        return <div className="mx-auto max-w-2xl p-6 text-gray-500">Campaign not found</div>
    }

    return (
        <div className="mx-auto flex max-w-2xl flex-col gap-4 p-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold">{campaign.name}</h1>
                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-black">
                    {campaign.status}
                </span>
                {campaign.description && <p className="text-gray-600">{campaign.description}</p>}
                {campaign.brand && <p className="text-sm text-gray-500">Brand: {campaign.brand}</p>}
                <button onClick={() => setModalOpened(true)}>Add Deliverable</button>
            </div>
            <div className="flex items-center justify-between">
                {campaign.deliverables.map((influencer) => (
                    <div key={influencer.influencer?.handle}>
                        <h2>
                            {influencer.influencer?.name} @{influencer.influencer?.handle}
                        </h2>
                        {influencer.deliverables.map((deliverable) => (
                            <div key={deliverable.id}>{deliverable.name}</div>
                        ))}
                    </div>
                ))}
            </div>
            {modalOpened && (
                <AddDeliverableModal
                    onClose={() => setModalOpened(false)}
                    campaignId={campaign._id}
                />
            )}
        </div>
    )
}

export default CampaignPage
