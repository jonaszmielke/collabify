import { getCurrentUserServer } from './actions/getCurrentUserServer'
import { Header } from '@/components/Header'

const AppLayout = async ({ children }: { children: React.ReactNode }) => {
    const me = await getCurrentUserServer()

    return (
        <>
            <Header role={me?.role} />
            <main className="flex-1">{children}</main>
        </>
    )
}

export default AppLayout
