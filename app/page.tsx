import Link from 'next/link'

const LandingPage = () => {
    return (
        <div className="flex flex-col gap-2 justify-center items-center">
            <h1>Collabify</h1>
            <Link href="/home">Go to home page</Link>
        </div>
    )
}

export default LandingPage
