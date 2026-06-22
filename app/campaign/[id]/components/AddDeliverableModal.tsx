'use client'

import { api } from '@/convex/_generated/api'
import { Id } from '@/convex/_generated/dataModel'
import { useMutation, usePaginatedQuery } from 'convex/react'
import { useMemo, useState } from 'react'

type AddDeliverableModalProps = {
    onClose: () => void
    campaignId: Id<'campaigns'>
}

export const AddDeliverableModal = ({ onClose, campaignId }: AddDeliverableModalProps) => {
    const [name, setName] = useState<string>('')
    const [influencerId, setInfluencerId] = useState<Id<'influencers'> | null>(null)

    const influencers = usePaginatedQuery(
        api.influencers.getInfluencersList,
        { search: undefined },
        { initialNumItems: 10 }
    )

    const disabled = !influencerId || !name
    const addDeliverable = useMutation(api.deliverables.addDeliverable)
    const handleAddDeliverable = async () => {
        if (!influencerId || !name) return

        await addDeliverable({
            campaignId,
            influencerId,
            name,
        })

        onClose()
    }

    const options = useMemo(() => {
        return influencers.results.map((influencer) => {
            return {
                value: influencer._id,
                label: influencer.name,
            }
        })
    }, [influencers.results])

    return (
        <div>
            <p>Name</p>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} />

            <p>Influencer</p>
            <select onChange={(e) => setInfluencerId(e.target.value as Id<'influencers'>)}>
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>

            <button disabled={disabled} onClick={handleAddDeliverable}>
                Add
            </button>
            <button onClick={onClose}>Cancel</button>
        </div>
    )
}
