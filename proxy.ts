import {
    convexAuthNextjsMiddleware,
    createRouteMatcher,
    nextjsMiddlewareRedirect,
} from '@convex-dev/auth/nextjs/server'

const isSignInPage = createRouteMatcher(['/signin'])

// Everything under the (app) route group requires authentication.
const isProtectedRoute = createRouteMatcher([
    '/home',
    '/influencers(.*)',
    '/campaign(.*)',
    '/deliverable(.*)',
])

export default convexAuthNextjsMiddleware(async (request, { convexAuth }) => {
    const authenticated = await convexAuth.isAuthenticated()

    if (isSignInPage(request) && authenticated) {
        return nextjsMiddlewareRedirect(request, '/home')
    }

    if (isProtectedRoute(request) && !authenticated) {
        return nextjsMiddlewareRedirect(request, '/signin')
    }
})

export const config = {
    // Run on all routes except static assets and Next internals.
    matcher: ['/((?!.*\\..*|_next).*)', '/', '/(api|trpc)(.*)'],
}
