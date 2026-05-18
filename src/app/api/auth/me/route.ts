import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { getSession } from '@/lib/auth'
import { supabase } from '@/lib/db'

// Disable static caching for this route
export const dynamic = 'force-dynamic'

export async function GET() {
    try {
        const cookieStore = cookies()
        const sessionCookie = cookieStore.get('session')

        // Debug log (será visível nos logs do Vercel)
        console.log('[/api/auth/me] Session cookie present:', !!sessionCookie?.value)

        const session = await getSession()

        if (!session) {
            console.log('[/api/auth/me] No valid session found')
            const response = NextResponse.json({ user: null }, { status: 200 })
            response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate')
            return response
        }

        console.log('[/api/auth/me] Session found for:', session.email)

        // Fetch fresh user data from DB to ensure profile fields are up to date
        const { data: user, error } = await supabase
            .from('users')
            .select('*')
            .eq('id', session.id)
            .single();

        if (user) {
            const response = NextResponse.json({ user: { ...session, ...user } }, { status: 200 })
            response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate')
            return response
        }

        // Fallback to session if DB fetch fails
        const response = NextResponse.json({ user: session }, { status: 200 })
        response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate')
        return response
    } catch (error) {
        console.error('[/api/auth/me] Error:', error)
        const response = NextResponse.json({ user: null }, { status: 200 })
        response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate')
        return response
    }
}
