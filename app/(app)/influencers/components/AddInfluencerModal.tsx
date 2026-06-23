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
import { api } from '@/convex/_generated/api'
import { useMutation } from 'convex/react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

type AddInfluencerModalProps = {
    open: boolean
    onOpenChange: (open: boolean) => void
}

export const AddInfluencerModal = ({ open, onOpenChange }: AddInfluencerModalProps) => {
    const router = useRouter()

    const [name, setName] = useState<string>('')
    const [email, setEmail] = useState<string>('')

    const createInfluencer = useMutation(api.influencers.createInfluencer)

    const handleCreate = async () => {
        if (!name.trim() || !email.trim()) return

        const { id } = await createInfluencer({
            name: name.trim(),
            email: email.trim(),
        })

        onOpenChange(false)
        router.push(`/influencers/${id}`)
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="gap-0 p-0 sm:max-w-[496px]">
                <DialogHeader className="gap-1 border-b border-border bg-card p-6">
                    <DialogTitle className="text-lg font-bold tracking-tight">
                        Add influencer
                    </DialogTitle>
                    <DialogDescription>
                        We&apos;ll email an invite so they can set up their profile.
                    </DialogDescription>
                </DialogHeader>

                <div className="flex flex-col gap-4 p-6">
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="influencer-name">Full name</Label>
                        <Input
                            id="influencer-name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Full name"
                        />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="influencer-email">Email</Label>
                        <Input
                            id="influencer-email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Email address"
                        />
                    </div>
                </div>

                <DialogFooter className="mx-0 mb-0 rounded-b-xl">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                    <Button
                        disabled={!name.trim() || !email.trim()}
                        onClick={handleCreate}
                    >
                        Add influencer
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
