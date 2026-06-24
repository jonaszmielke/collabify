import { UserRole } from '../types/user'
import { Password } from '@convex-dev/auth/providers/Password'
import { convexAuth } from '@convex-dev/auth/server'

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
    providers: [
        Password({
            // Public signup (/signin) creates AGENTs. The influencer invite flow
            // (/setup) passes `role=INFLUENCER` so the account is created as an
            // influencer up front — `acceptInvite` then links it to the influencer
            // record (it never flips the role). INFLUENCER is the less-privileged
            // role and `requireInfluencer` additionally gates on `influencerId`,
            // so honoring this param is not a privilege escalation.
            profile: (params) => ({
                email: params.email as string,
                role:
                    params.role === UserRole.INFLUENCER
                        ? UserRole.INFLUENCER
                        : UserRole.AGENT,
                ...(typeof params.name === 'string' ? { name: params.name } : {}),
            }),
        }),
    ],
})
