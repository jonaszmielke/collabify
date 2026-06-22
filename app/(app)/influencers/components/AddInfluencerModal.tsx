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
import { cn } from '@/lib/utils'
import { api } from '@/convex/_generated/api'
import { useMutation } from 'convex/react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

type Platform = 'instagram' | 'tiktok' | 'youtube'

const PLATFORMS: { value: Platform; label: string }[] = [
    { value: 'instagram', label: 'Instagram' },
    { value: 'tiktok', label: 'TikTok' },
    { value: 'youtube', label: 'YouTube' },
]

type AddInfluencerModalProps = {
    open: boolean
    onOpenChange: (open: boolean) => void
}

export const AddInfluencerModal = ({ open, onOpenChange }: AddInfluencerModalProps) => {
    const router = useRouter()

    const [name, setName] = useState<string>('')
    const [handle, setHandle] = useState<string>('')
    const [platforms, setPlatforms] = useState<Platform[]>([])
    // Inert — not yet in the schema, displayed-only for now.
    const [followers, setFollowers] = useState<string>('')
    const [bio, setBio] = useState<string>('')

    const createInfluencer = useMutation(api.influencers.createInfluencer)

    const togglePlatform = (platform: Platform) => {
        setPlatforms((prev) =>
            prev.includes(platform)
                ? prev.filter((p) => p !== platform)
                : [...prev, platform]
        )
    }

    const handleCreate = async () => {
        if (!name.trim() || !handle.trim()) return

        const { id } = await createInfluencer({
            name: name.trim(),
            handle: handle.trim().replace(/^@/, ''),
            platforms,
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
                    <DialogDescription>Add a creator to your roster</DialogDescription>
                </DialogHeader>

                <div className="flex flex-col gap-4 p-6">
                    <div className="flex items-center gap-3.5">
                        <div
                            className="flex size-[58px] flex-none items-center justify-center rounded-full font-mono text-[10px] text-muted-foreground"
                            style={{
                                background:
                                    'repeating-linear-gradient(135deg,#ece6da 0 6px,#e2dccd 6px 12px)',
                            }}
                        >
                            PHOTO
                        </div>
                        <div className="flex flex-1 flex-col gap-2.5">
                            <Input
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Full name"
                            />
                            <Input
                                value={handle}
                                onChange={(e) => setHandle(e.target.value)}
                                placeholder="@handle"
                                className="font-mono"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <Label>Platforms</Label>
                        <div className="flex flex-wrap gap-1.5">
                            {PLATFORMS.map((platform) => {
                                const selected = platforms.includes(platform.value)
                                return (
                                    <button
                                        key={platform.value}
                                        type="button"
                                        onClick={() => togglePlatform(platform.value)}
                                        className={cn(
                                            'flex h-8 items-center rounded-lg px-3 text-[13px] transition-colors',
                                            selected
                                                ? 'bg-accent-soft font-semibold text-accent-text'
                                                : 'border border-input font-medium text-muted-foreground hover:bg-muted'
                                        )}
                                    >
                                        {platform.label} {selected && '✓'}
                                    </button>
                                )
                            })}
                        </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="influencer-followers">Followers</Label>
                        <Input
                            id="influencer-followers"
                            value={followers}
                            onChange={(e) => setFollowers(e.target.value)}
                            placeholder="e.g. 248K"
                        />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="influencer-bio">Bio</Label>
                        <Textarea
                            id="influencer-bio"
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            placeholder="Short description of the creator"
                        />
                    </div>
                </div>

                <DialogFooter className="mx-0 mb-0 rounded-b-xl">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                    <Button
                        disabled={!name.trim() || !handle.trim()}
                        onClick={handleCreate}
                    >
                        Add influencer
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
