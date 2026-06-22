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
import { Textarea } from '@/components/ui/textarea'
import { api } from '@/convex/_generated/api'
import { useMutation } from 'convex/react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

type AddCampaignModalProps = {
    open: boolean
    onOpenChange: (open: boolean) => void
}

export const AddCampaignModal = ({ open, onOpenChange }: AddCampaignModalProps) => {
    const router = useRouter()

    const [name, setName] = useState<string>('')
    const [brand, setBrand] = useState<string>('')
    const [description, setDescription] = useState<string>('')

    const createCampaign = useMutation(api.campaigns.createCampaign)

    const handleCreate = async () => {
        if (!name.trim()) return

        const { id } = await createCampaign({
            name: name.trim(),
            brand: brand.trim() || undefined,
            description: description.trim() || undefined,
        })

        onOpenChange(false)
        router.push(`/campaign/${id}`)
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="gap-0 p-0 sm:max-w-[496px]">
                <DialogHeader className="gap-1 border-b border-border bg-card p-6">
                    <DialogTitle className="text-lg font-bold tracking-tight">
                        New campaign
                    </DialogTitle>
                    <DialogDescription>Add a program to your workspace</DialogDescription>
                </DialogHeader>

                <div className="flex flex-col gap-4 p-6">
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="campaign-name">Campaign name</Label>
                        <Input
                            id="campaign-name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Summer Glow Launch"
                        />
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="campaign-brand">Brand</Label>
                        <Input
                            id="campaign-brand"
                            value={brand}
                            onChange={(e) => setBrand(e.target.value)}
                            placeholder="e.g. Luma Skincare"
                        />
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="campaign-description">Description</Label>
                        <Textarea
                            id="campaign-description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="What is this campaign about?"
                        />
                    </div>
                </div>

                <DialogFooter className="mx-0 mb-0 rounded-b-xl">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                    <Button disabled={!name.trim()} onClick={handleCreate}>
                        Create campaign
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
