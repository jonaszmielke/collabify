import { preloadInfluencer } from './actions/preloadInfluencer'
import { InfluencerPageClient } from './components/InfluencerPageClient'
import { preloadedQueryResult } from 'convex/nextjs'
import { Metadata } from 'next'

export const generateMetadata = async ({
    params,
}: {
    params: Promise<{ id: string }>
}): Promise<Metadata> => {
    const { id } = await params

    const preloadedInfluencer = await preloadInfluencer(id)
    const influencer = preloadedQueryResult(preloadedInfluencer)

    if (!influencer)
        return {
            title: `Influencer not found · Collabify`,
        }

    return {
        title: `${influencer.name} · Collabify`,
    }
}

const InfluencerPage = async ({ params }: { params: Promise<{ id: string }> }) => {
    const { id } = await params

    const preloadedInfluencer = await preloadInfluencer(id)

    return <InfluencerPageClient preloaded={preloadedInfluencer} />
}

export default InfluencerPage
