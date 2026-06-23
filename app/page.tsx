import { Button } from '@/components/ui/button'
import Link from 'next/link'

const LandingPage = () => {
    return (
        <div className="flex flex-1 flex-col items-center justify-center gap-6">
            <div className="flex items-center gap-2.5">
                <div className="flex size-9 items-center justify-center rounded-[9px] bg-primary">
                    <div className="size-3 rotate-45 rounded-[2px] bg-primary-foreground" />
                </div>
                <span className="text-2xl font-bold tracking-tight text-foreground">
                    Collabify
                </span>
            </div>
            <p className="max-w-sm text-center text-muted-foreground">
                Influencer collaboration, automated.
            </p>
            <Button size="lg" nativeButton={false} render={<Link href="/home" />}>
                Go to dashboard →
            </Button>
        </div>
    )
}

export default LandingPage
