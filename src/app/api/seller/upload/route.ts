import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { supabase } from '@/lib/db'

export async function POST(request: NextRequest) {
    try {
        const session = await getSession()
        if (!session || !['seller', 'admin'].includes(session.role)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        // Get Store ID for the seller
        const { data: store } = await supabase
            .from('stores')
            .select('id')
            .eq('owner_id', session.id)
            .single()

        if (!store) {
            return NextResponse.json({ error: 'Store not found' }, { status: 404 })
        }

        const formData = await request.formData()
        const file = formData.get('file') as File
        const type = formData.get('type') as string // 'logo' or 'banner' or 'marketplace_logo'

        if (!file) {
            return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
        }

        // Validate file type
        if (!file.type.startsWith('image/')) {
            return NextResponse.json({ error: 'Only images allowed' }, { status: 400 })
        }

        const buffer = await file.arrayBuffer()
        const fileBody = Buffer.from(buffer)

        const timestamp = Date.now()
        const extension = file.name.split('.').pop() || 'jpg'
        // Create a unique filename: stores/{store_id}/{type}-{timestamp}.{ext}
        const filename = `${type || 'image'}-${timestamp}.${extension}`
        const filePath = `stores/${store.id}/${filename}`

        // Upload to Supabase Storage
        const { error: uploadError } = await supabase.storage
            .from('marketplace')
            .upload(filePath, fileBody, {
                contentType: file.type,
                upsert: true
            })

        if (uploadError) throw uploadError

        // Get Public URL
        const { data: { publicUrl } } = supabase.storage
            .from('marketplace')
            .getPublicUrl(filePath)

        return NextResponse.json({ url: publicUrl })
    } catch (error: any) {
        console.error('Upload error:', error)
        return NextResponse.json({ error: error.message || 'Upload failed' }, { status: 500 })
    }
}
