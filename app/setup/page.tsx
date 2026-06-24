import { SetupClient } from './components/SetupClient'

const SetupPage = async ({
    searchParams,
}: {
    searchParams: Promise<{ token?: string }>
}) => {
    const { token } = await searchParams
    return <SetupClient token={token ?? ''} />
}

export default SetupPage
