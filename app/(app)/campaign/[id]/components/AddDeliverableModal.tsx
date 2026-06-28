'use client'

import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { api } from '@/convex/_generated/api'
import { Id } from '@/convex/_generated/dataModel'
import { Platform } from '@/types/campaign'
import { DeliverableType } from '@/types/deliverable'
import { useMutation, usePaginatedQuery } from 'convex/react'
import { useMemo, useState } from 'react'

type AddDeliverableModalProps = {
    open: boolean
    onOpenChange: (open: boolean) => void
    campaignId: Id<'campaigns'>
    campaignName: string
    campaignBrand?: string
}

const PLATFORM_OPTIONS: { value: Platform; label: string }[] = [
    { value: Platform.INSTAGRAM, label: 'Instagram' },
    { value: Platform.TIKTOK, label: 'TikTok' },
    { value: Platform.YOUTUBE, label: 'YouTube' },
]
const FORMAT_OPTIONS: { value: DeliverableType; label: string }[] = [
    { value: DeliverableType.POST, label: 'Post' },
    { value: DeliverableType.CAROUSEL, label: 'Carousel' },
    { value: DeliverableType.REEL, label: 'Reel' },
    { value: DeliverableType.STORY, label: 'Story' },
    { value: DeliverableType.VIDEO, label: 'Video' },
]

export const AddDeliverableModal = ({
    open,
    onOpenChange,
    campaignId,
    campaignName,
    campaignBrand,
}: AddDeliverableModalProps) => {
    const [name, setName] = useState<string>('')
    const [influencerId, setInfluencerId] = useState<Id<'influencers'> | null>(null)
    const [platform, setPlatform] = useState<Platform>(Platform.INSTAGRAM)
    const [format, setFormat] = useState<DeliverableType>(DeliverableType.POST)

    const influencers = usePaginatedQuery(
        api.influencers.getInfluencersList,
        { search: undefined },
        { initialNumItems: 50 }
    )

    const options = useMemo(
        () =>
            influencers.results.map((influencer) => ({
                value: influencer._id,
                label: influencer.name,
                handle: influencer.handle,
            })),
        [influencers.results]
    )

    const addDeliverable = useMutation(api.deliverables.addDeliverable)

    const disabled = !influencerId || !name.trim()

    const handleAddDeliverable = async () => {
        if (!influencerId || !name.trim()) return

        await addDeliverable({
            campaignId,
            influencerId,
            name: name.trim(),
            platform,
            format,
        })

        onOpenChange(false)
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="gap-0 p-0 sm:max-w-[496px]">
                <DialogHeader className="gap-1 border-b border-border bg-card p-6">
                    <DialogTitle className="text-lg font-bold tracking-tight">
                        New deliverable
                    </DialogTitle>
                    <DialogDescription>
                        {campaignName}
                        {campaignBrand ? ` · ${campaignBrand}` : ''}
                    </DialogDescription>
                </DialogHeader>

                <div className="flex flex-col gap-4 p-6">
                    <div className="flex flex-col gap-1.5">
                        <Label>Influencer</Label>
                        <Select
                            value={influencerId ?? ''}
                            onValueChange={(value) => setInfluencerId(value as Id<'influencers'>)}
                        >
                            <SelectTrigger className="h-11 w-full">
                                <SelectValue placeholder="Select influencer">
                                    {(value: string) => {
                                        const match = options.find((o) => o.value === value)
                                        return match ? (
                                            <span>
                                                {match.label}
                                                {match.handle && (
                                                    <span className="ml-1 font-mono text-accent-text">
                                                        @{match.handle}
                                                    </span>
                                                )}
                                            </span>
                                        ) : (
                                            'Select influencer'
                                        )
                                    }}
                                </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                {options.map((option) => (
                                    <SelectItem key={option.value} value={option.value}>
                                        {option.label}
                                        {option.handle && ` @${option.handle}`}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="flex gap-3">
                        <div className="flex flex-1 flex-col gap-1.5">
                            <Label>Platform</Label>
                            <Select
                                value={platform}
                                onValueChange={(value) => setPlatform(value as Platform)}
                            >
                                <SelectTrigger className="h-10 w-full">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {PLATFORM_OPTIONS.map((option) => (
                                        <SelectItem key={option.value} value={option.value}>
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="flex flex-1 flex-col gap-1.5">
                            <Label>Format</Label>
                            <Select
                                value={format}
                                onValueChange={(value) => setFormat(value as DeliverableType)}
                            >
                                <SelectTrigger className="h-10 w-full">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {FORMAT_OPTIONS.map((option) => (
                                        <SelectItem key={option.value} value={option.value}>
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="deliverable-name">Deliverable name</Label>
                        <Input
                            id="deliverable-name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. IG Reel — morning SPF routine"
                        />
                    </div>
                </div>

                <DialogFooter className="mx-0 mb-0 rounded-b-xl">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                    <Button disabled={disabled} onClick={handleAddDeliverable}>
                        Add deliverable
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
