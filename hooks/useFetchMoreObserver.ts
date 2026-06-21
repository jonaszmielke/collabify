'use client'

import type { PaginationStatus } from 'convex/react'
import { useCallback, useRef } from 'react'

type UseFetchMoreObserverProps = {
    status: PaginationStatus
    loadMore: (numItems: number) => void
    numItems: number
}

const useFetchMoreObserver = ({ status, loadMore, numItems }: UseFetchMoreObserverProps) => {
    const observer = useRef<IntersectionObserver>(null)
    const lastElementRef = useCallback(
        (node: HTMLElement | null) => {
            if (status === 'LoadingMore') return
            if (observer.current) observer.current.disconnect()
            observer.current = new IntersectionObserver((entries) => {
                if (entries[0].isIntersecting && status === 'CanLoadMore') {
                    loadMore(numItems)
                }
            })
            if (node) observer.current.observe(node)
        },
        [status, loadMore, numItems]
    )

    return { lastElementRef }
}

export default useFetchMoreObserver
