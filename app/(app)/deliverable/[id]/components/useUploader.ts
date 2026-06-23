import { api } from '@/convex/_generated/api'
import { Id } from '@/convex/_generated/dataModel'
import { useMutation } from 'convex/react'
import { useState } from 'react'

/** Uploads a file to Convex storage and returns its id (profile-picture flow). */
export const useUploader = () => {
    const generateUploadUrl = useMutation(api.deliverables.generateMediaUploadUrl)
    const [uploading, setUploading] = useState(false)

    const upload = async (file: File): Promise<Id<'_storage'>> => {
        setUploading(true)
        try {
            const uploadUrl = await generateUploadUrl()
            const result = await fetch(uploadUrl, {
                method: 'POST',
                headers: { 'Content-Type': file.type },
                body: file,
            })
            const { storageId } = await result.json()
            return storageId as Id<'_storage'>
        } finally {
            setUploading(false)
        }
    }

    return { upload, uploading }
}
