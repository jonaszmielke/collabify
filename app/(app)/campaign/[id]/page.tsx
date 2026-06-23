import { preloadCampaign } from './actions/preloadCampaign'
import { CampaignPageClient } from './components/CampaignPageClient'
import { preloadedQueryResult } from 'convex/nextjs'
import { Metadata } from 'next'

export const generateMetadata = async ({
    params,
}: {
    params: Promise<{ id: string }>
}): Promise<Metadata> => {
    const { id } = await params

    const preloadedCampaign = await preloadCampaign(id)
    const campaign = preloadedQueryResult(preloadedCampaign)

    if (!campaign)
        return {
            title: `Campaign not found · Collabify`,
        }

    return {
        title: `${campaign.name} · Collabify`,
    }
}

const CampaignPage = async ({ params }: { params: Promise<{ id: string }> }) => {
    const { id } = await params

    const preloadedCampaign = await preloadCampaign(id)

    return <CampaignPageClient preloaded={preloadedCampaign} />
}

export default CampaignPage
