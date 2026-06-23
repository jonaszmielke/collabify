import { preloadDeliverable } from './actions/preloadDeliverable'
import { DeliverablePageClient } from './components/DeliverablePageClient'
import { preloadedQueryResult } from 'convex/nextjs'
import { Metadata } from 'next'

export const generateMetadata = async ({
    params,
}: {
    params: Promise<{ id: string }>
}): Promise<Metadata> => {
    const { id } = await params

    const preloadedDeliverable = await preloadDeliverable(id)
    const deliverable = preloadedQueryResult(preloadedDeliverable)

    if (!deliverable) return { title: `Deliverable not found · Collabify` }

    return { title: `${deliverable.name} · Collabify` }
}

const DeliverablePage = async ({ params }: { params: Promise<{ id: string }> }) => {
    const { id } = await params

    const preloadedDeliverable = await preloadDeliverable(id)

    return <DeliverablePageClient preloaded={preloadedDeliverable} />
}

export default DeliverablePage
