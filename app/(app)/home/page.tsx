import { getCurrentUserServer } from '../actions/getCurrentUserServer'
import { preloadMyDeliverables } from './actions/preloadMyDeliverables'
import { AgentHome } from './components/AgentHome'
import { InfluencerHome } from './components/InfluencerHome'
import { UserRole } from '@/types/user'

const HomePage = async () => {
    const me = await getCurrentUserServer()

    if (me?.role === UserRole.INFLUENCER) {
        return <InfluencerHome preloaded={await preloadMyDeliverables()} />
    }

    return <AgentHome />
}

export default HomePage
