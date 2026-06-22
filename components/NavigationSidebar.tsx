import Link from 'next/link'

type Page = {
    name: string
    url: string
}

const pages: Page[] = [
    {
        name: 'Home',
        url: '/home',
    },
    {
        name: 'Influencers',
        url: 'influencers',
    },
]

export const NavigationSidebar = () => {
    return (
        <div className="min-h-full border border-white flex flex-col justify-center">
            {pages.map((page) => (
                <Link key={page.url} href={page.url} className="p-2 text-center hover:bg-zinc-800">
                    {page.name}
                </Link>
            ))}
        </div>
    )
}
