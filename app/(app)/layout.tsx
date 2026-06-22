import { Header } from '@/components/Header'

const AppLayout = ({ children }: { children: React.ReactNode }) => {
    return (
        <>
            <Header />
            <main className="flex-1">{children}</main>
        </>
    )
}

export default AppLayout
