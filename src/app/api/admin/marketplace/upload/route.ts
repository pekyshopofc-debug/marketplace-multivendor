import { NextResponse } from 'next/server'
import path from 'path'
import { writeFile, mkdir } from 'fs/promises'
import { existsSync } from 'fs'

// Suporte a S3 opcional
const S3_BUCKET = process.env.S3_BUCKET
const S3_REGION = process.env.S3_REGION
const S3_PUBLIC_URL = process.env.S3_PUBLIC_URL // opcional

async function uploadToS3(key: string, buffer: Buffer, contentType: string) {
  try {
    // Import dinamico para evitar quebra se dependencia não estiver instalada
    const { S3Client, PutObjectCommand } = await import('@aws-sdk/client-s3')

    const client = new S3Client({ region: S3_REGION })

    await client.send(
      new PutObjectCommand({
        Bucket: S3_BUCKET,
        Key: key,
        Body: buffer,
        ContentType: contentType,
        ACL: 'public-read',
      })
    )

    if (S3_PUBLIC_URL) return `${S3_PUBLIC_URL.replace(/\/$/, '')}/${key}`
    return `https://${S3_BUCKET}.s3.${S3_REGION}.amazonaws.com/${key}`
  } catch (error) {
    console.error('Erro upload S3:', error)
    throw error
  }
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
    }

    if (!file.type.startsWith('image/')) {
      return NextResponse.json({ error: 'Invalid file type' }, { status: 400 })
    }

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // Se S3 configurado, envie para S3
    const timestamp = Date.now()
    const extension = file.name.split('.').pop() || 'png'
    const filename = `banner-${timestamp}.${extension}`

    if (S3_BUCKET && S3_REGION) {
      const key = `banners/${filename}`
      const publicUrl = await uploadToS3(key, buffer, file.type)
      return NextResponse.json({ url: publicUrl })
    }

    // Fallback: salvar em public/uploads/banners
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'banners')
    if (!existsSync(uploadsDir)) {
      await mkdir(uploadsDir, { recursive: true })
    }

    const filepath = path.join(uploadsDir, filename)
    await writeFile(filepath, buffer)

    const publicUrl = `/uploads/banners/${filename}`
    return NextResponse.json({ url: publicUrl })
  } catch (error: any) {
    console.error('Upload error:', error)
    return NextResponse.json({ error: 'Upload failed', details: error.message }, { status: 500 })
  }
}
import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'
import { existsSync } from 'fs'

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

        const bytes = await file.arrayBuffer()
        const buffer = Buffer.from(bytes)

        // Create uploads directory if it doesn't exist
        const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'banners')
        if (!existsSync(uploadsDir)) {
            await mkdir(uploadsDir, { recursive: true })
        }

        // Generate unique filename
        const timestamp = Date.now()
        const extension = file.name.split('.').pop()
        const filename = `banner-${timestamp}.${extension}`
        const filepath = path.join(uploadsDir, filename)

        await writeFile(filepath, buffer)

        // Return public URL
        const publicUrl = `/uploads/banners/${filename}`

        return NextResponse.json({ url: publicUrl })
    } catch (error: any) {
        console.error('Upload error:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
