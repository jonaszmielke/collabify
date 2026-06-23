import { UserRole } from '../types/user'
import { Password } from '@convex-dev/auth/providers/Password'
import { convexAuth } from '@convex-dev/auth/server'

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
    providers: [
        Password({
            // Public signup creates AGENTs only. Influencers are onboarded via
            // the agent invite flow, which assigns their role on acceptance.
            profile: (params) => ({
                email: params.email as string,
                role: UserRole.AGENT,
                ...(typeof params.name === 'string' ? { name: params.name } : {}),
            }),
        }),
    ],
})
