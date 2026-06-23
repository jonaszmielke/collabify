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
import { useAuthActions } from '@convex-dev/auth/react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

type AuthFlow = 'signIn' | 'signUp'

const SignInPage = () => {
    const { signIn } = useAuthActions()
    const router = useRouter()

    const [flow, setFlow] = useState<AuthFlow>('signIn')
    const [error, setError] = useState<string | null>(null)
    const [submitting, setSubmitting] = useState(false)

    const isSignUp = flow === 'signUp'

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError(null)
        setSubmitting(true)

        const formData = new FormData(event.currentTarget)
        formData.set('flow', flow)

        try {
            await signIn('password', formData)
            router.push('/home')
        } catch {
            setError(
                isSignUp
                    ? 'Could not create account. The email may already be in use.'
                    : 'Invalid email or password.'
            )
            setSubmitting(false)
        }
    }

    return (
        <div className="flex flex-1 items-center justify-center p-6">
            <Card className="w-full max-w-sm">
                <CardHeader>
                    <CardTitle>{isSignUp ? 'Create your agent account' : 'Welcome back'}</CardTitle>
                    <CardDescription>
                        {isSignUp
                            ? 'Sign up to manage campaigns and influencers.'
                            : 'Sign in to your Collabify account.'}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        {isSignUp && (
                            <div className="flex flex-col gap-1.5">
                                <Label htmlFor="name">Name</Label>
                                <Input id="name" name="name" type="text" autoComplete="name" required />
                            </div>
                        )}

                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                required
                            />
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="password">Password</Label>
                            <Input
                                id="password"
                                name="password"
                                type="password"
                                autoComplete={isSignUp ? 'new-password' : 'current-password'}
                                required
                            />
                        </div>

                        {error && <p className="text-sm text-destructive">{error}</p>}

                        <Button type="submit" size="lg" disabled={submitting}>
                            {submitting
                                ? 'Please wait…'
                                : isSignUp
                                  ? 'Create account'
                                  : 'Sign in'}
                        </Button>
                    </form>

                    <button
                        type="button"
                        className="mt-4 w-full text-center text-sm text-muted-foreground hover:text-foreground"
                        onClick={() => {
                            setError(null)
                            setFlow(isSignUp ? 'signIn' : 'signUp')
                        }}
                    >
                        {isSignUp
                            ? 'Already have an account? Sign in'
                            : "Don't have an account? Sign up"}
                    </button>
                </CardContent>
            </Card>
        </div>
    )
}

export default SignInPage
