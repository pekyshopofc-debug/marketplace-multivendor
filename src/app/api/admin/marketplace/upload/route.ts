import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { supabase } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      return NextResponse.json({ error: 'Only images are allowed' }, { status: 400 })
    }

    const buffer = await file.arrayBuffer()
    const fileBody = Buffer.from(buffer)

    const timestamp = Date.now()
    const extension = file.name.split('.').pop()
    const filename = `banner-${timestamp}.${extension}`
    const filePath = `banners/${filename}`

    // Upload to Supabase Storage
    // Bucket must be named 'marketplace' and set to Public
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
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
