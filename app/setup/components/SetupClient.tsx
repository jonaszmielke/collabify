'use client'

import { Button } from '@/components/ui/button'
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { api } from '@/convex/_generated/api'
import { cn } from '@/lib/utils'
import { UserRole } from '@/types/user'
import { useAuthActions } from '@convex-dev/auth/react'
import { useMutation, useQuery } from 'convex/react'
import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'

type Platform = 'instagram' | 'tiktok' | 'youtube'

const PLATFORMS: { value: Platform; label: string }[] = [
    { value: 'instagram', label: 'Instagram' },
    { value: 'tiktok', label: 'TikTok' },
    { value: 'youtube', label: 'YouTube' },
]

export const SetupClient = ({ token }: { token: string }) => {
    const router = useRouter()
    const { signIn } = useAuthActions()

    const invite = useQuery(api.invites.getInvite, token ? { token } : 'skip')
    const currentUser = useQuery(api.users.getCurrentUser)
    const generateUploadUrl = useMutation(api.users.generateProfilePictureUploadUrl)
    const setProfilePicture = useMutation(api.users.setProfilePicture)
    const acceptInvite = useMutation(api.invites.acceptInvite)

    const [name, setName] = useState('')
    const [password, setPassword] = useState('')
    const [platforms, setPlatforms] = useState<Platform[]>([])
    const [bio, setBio] = useState('')
    const [picture, setPicture] = useState<File | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [submitting, setSubmitting] = useState(false)
    // Set after signup; the finalize step waits for the auth session to switch
    // to the new influencer before linking the record (see effect below).
    const [pendingFinalize, setPendingFinalize] = useState(false)
    const finalizedRef = useRef(false)

    // Prefill the name from the invite once it loads.
    useEffect(() => {
        if (invite && 'name' in invite) setName(invite.name)
    }, [invite])

    // After signup, `signIn` updates the auth token asynchronously — firing
    // `acceptInvite` immediately can still run under the *previous* identity
    // (e.g. the agent who created the influencer). So we wait until the reactive
    // `getCurrentUser` reflects the newly-created influencer session, then finalize.
    useEffect(() => {
        if (!pendingFinalize || finalizedRef.current) return
        if (!invite || invite.alreadyJoined) return
        // Wait for the session to become the influencer we just signed up as.
        if (!currentUser || currentUser.email !== invite.email) return

        finalizedRef.current = true
        const finalize = async () => {
            try {
                if (picture) {
                    const uploadUrl = await generateUploadUrl()
                    const result = await fetch(uploadUrl, {
                        method: 'POST',
                        headers: { 'Content-Type': picture.type },
                        body: picture,
                    })
                    const { storageId } = await result.json()
                    await setProfilePicture({ storageId })
                }
                await acceptInvite({ token, name: name.trim(), platforms, bio: bio.trim() })
                router.push('/home')
            } catch {
                setError('Could not finish setting up your profile. Please try again.')
                setSubmitting(false)
                setPendingFinalize(false)
                finalizedRef.current = false
            }
        }
        void finalize()
    }, [
        pendingFinalize,
        currentUser,
        invite,
        picture,
        token,
        name,
        platforms,
        bio,
        acceptInvite,
        generateUploadUrl,
        setProfilePicture,
        router,
    ])

    const togglePlatform = (platform: Platform) => {
        setPlatforms((prev) =>
            prev.includes(platform)
                ? prev.filter((p) => p !== platform)
                : [...prev, platform]
        )
    }

    const canSubmit =
        !!name.trim() && !!password.trim() && !!bio.trim() && platforms.length > 0

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        if (!invite || invite.alreadyJoined || !canSubmit) return

        setError(null)
        setSubmitting(true)
        try {
            // Create the account as an INFLUENCER (role honored in auth.ts). The
            // record-linking + profile save happen in the finalize effect, once
            // the auth session reflects this new user.
            const formData = new FormData()
            formData.set('flow', 'signUp')
            formData.set('email', invite.email)
            formData.set('password', password)
            formData.set('role', UserRole.INFLUENCER)
            formData.set('name', name.trim())
            await signIn('password', formData)

            setPendingFinalize(true)
        } catch {
            setError('Could not create your account. The email may already be in use.')
            setSubmitting(false)
        }
    }

    const notFound = (
        <div className="flex flex-1 items-center justify-center p-6">
            <Card className="w-full max-w-sm">
                <CardHeader>
                    <CardTitle>Invite not found</CardTitle>
                    <CardDescription>
                        This invite link is invalid or has expired. Ask your agent to resend it.
                    </CardDescription>
                </CardHeader>
            </Card>
        </div>
    )

    if (invite === undefined) {
        if (!token) return notFound
        return (
            <div className="flex flex-1 items-center justify-center p-6 text-muted-foreground">
                Loading…
            </div>
        )
    }

    if (invite === null) return notFound

    if (invite.alreadyJoined) {
        return (
            <div className="flex flex-1 items-center justify-center p-6">
                <Card className="w-full max-w-sm">
                    <CardHeader>
                        <CardTitle>Already set up</CardTitle>
                        <CardDescription>
                            This account has already been created.{' '}
                            <button
                                type="button"
                                className="underline hover:text-foreground"
                                onClick={() => router.push('/signin')}
                            >
                                Sign in
                            </button>
                            .
                        </CardDescription>
                    </CardHeader>
                </Card>
            </div>
        )
    }

    return (
        <div className="flex flex-1 items-center justify-center p-6">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle>Set up your Collabify profile</CardTitle>
                    <CardDescription>
                        Joining as <span className="font-medium">{invite.email}</span>. Set a
                        password and tell us about yourself.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="setup-name">Name</Label>
                            <Input
                                id="setup-name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Full name"
                            />
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="setup-password">Password</Label>
                            <Input
                                id="setup-password"
                                type="password"
                                autoComplete="new-password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Choose a password"
                            />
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
                            <Label htmlFor="setup-bio">Bio</Label>
                            <Textarea
                                id="setup-bio"
                                value={bio}
                                onChange={(e) => setBio(e.target.value)}
                                placeholder="Short description of you and your content"
                            />
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="setup-picture">Profile picture (optional)</Label>
                            <Input
                                id="setup-picture"
                                type="file"
                                accept="image/*"
                                onChange={(e) => setPicture(e.target.files?.[0] ?? null)}
                            />
                        </div>

                        {error && <p className="text-sm text-destructive">{error}</p>}

                        <Button type="submit" size="lg" disabled={!canSubmit || submitting}>
                            {submitting ? 'Setting up…' : 'Create account'}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}
