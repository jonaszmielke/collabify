'use client'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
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
import { api } from '@/convex/_generated/api'
import { useMutation, useQuery } from 'convex/react'
import { useRef, useState } from 'react'

const initialsOf = (name?: string | null) => {
    if (!name) return '?'
    return name
        .split(' ')
        .map((part) => part[0])
        .filter(Boolean)
        .slice(0, 2)
        .join('')
        .toUpperCase()
}

const ProfilePage = () => {
    const user = useQuery(api.users.getCurrentUser)
    const generateUploadUrl = useMutation(api.users.generateProfilePictureUploadUrl)
    const setProfilePicture = useMutation(api.users.setProfilePicture)

    const inputRef = useRef<HTMLInputElement>(null)
    const [uploading, setUploading] = useState(false)

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        event.target.value = ''
        if (!file) return

        setUploading(true)
        try {
            const uploadUrl = await generateUploadUrl()
            const result = await fetch(uploadUrl, {
                method: 'POST',
                headers: { 'Content-Type': file.type },
                body: file,
            })
            const { storageId } = await result.json()
            await setProfilePicture({ storageId })
        } finally {
            setUploading(false)
        }
    }

    return (
        <div className="mx-auto flex w-full max-w-xl flex-col gap-6 p-6">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Profile</h1>

            {/* Profile picture — fully wired */}
            <Card>
                <CardHeader>
                    <CardTitle>Profile picture</CardTitle>
                    <CardDescription>PNG or JPG, shown across Collabify.</CardDescription>
                </CardHeader>
                <CardContent className="flex items-center gap-4">
                    <Avatar size="lg">
                        {user?.imageUrl && (
                            <AvatarImage src={user.imageUrl} alt={user.name ?? ''} />
                        )}
                        <AvatarFallback>{initialsOf(user?.name)}</AvatarFallback>
                    </Avatar>
                    <input
                        ref={inputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleFileChange}
                    />
                    <Button
                        variant="outline"
                        onClick={() => inputRef.current?.click()}
                        disabled={uploading}
                    >
                        {uploading ? 'Uploading…' : 'Change photo'}
                    </Button>
                </CardContent>
            </Card>

            {/* Name — not implemented yet (inert) */}
            <Card>
                <CardHeader>
                    <CardTitle>Name</CardTitle>
                    <CardDescription>Coming soon.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="name">Display name</Label>
                        <Input id="name" value={user?.name ?? ''} disabled readOnly />
                    </div>
                    <Button className="self-start" disabled>
                        Save
                    </Button>
                </CardContent>
            </Card>

            {/* Email — not implemented yet (inert) */}
            <Card>
                <CardHeader>
                    <CardTitle>Email</CardTitle>
                    <CardDescription>Coming soon.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="email">Email address</Label>
                        <Input
                            id="email"
                            type="email"
                            value={user?.email ?? ''}
                            disabled
                            readOnly
                        />
                    </div>
                    <Button className="self-start" disabled>
                        Save
                    </Button>
                </CardContent>
            </Card>

            {/* Password — not implemented yet (inert) */}
            <Card>
                <CardHeader>
                    <CardTitle>Password</CardTitle>
                    <CardDescription>Coming soon.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="current-password">Current password</Label>
                        <Input id="current-password" type="password" disabled />
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="new-password">New password</Label>
                        <Input id="new-password" type="password" disabled />
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="confirm-password">Confirm new password</Label>
                        <Input id="confirm-password" type="password" disabled />
                    </div>
                    <Button className="self-start" disabled>
                        Update password
                    </Button>
                </CardContent>
            </Card>
        </div>
    )
}

export default ProfilePage
