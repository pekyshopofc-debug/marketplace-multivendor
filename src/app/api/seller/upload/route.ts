import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import path from 'path'
import { writeFile, mkdir } from 'fs/promises'
import { existsSync } from 'fs'

const S3_BUCKET = process.env.S3_BUCKET
const S3_REGION = process.env.S3_REGION
const S3_PUBLIC_URL = process.env.S3_PUBLIC_URL

export async function POST(request: NextRequest) {
    try {
        const session = await getSession()
        if (!session || !['seller', 'admin'].includes(session.role)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const formData = await request.formData()
        const file = formData.get('file') as File
        if (!file) return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
        if (!file.type.startsWith('image/')) return NextResponse.json({ error: 'Only images allowed' }, { status: 400 })

        const bytes = await file.arrayBuffer()
        const buffer = Buffer.from(bytes)

        // If S3 configured, upload to S3 with public-read ACL
        const timestamp = Date.now()
        const extension = file.name.split('.').pop() || 'png'
        const filename = `product-${timestamp}.${extension}`

        if (S3_BUCKET && S3_REGION) {
            try {
                const { S3Client, PutObjectCommand } = await import('@aws-sdk/client-s3')
                const client = new S3Client({ region: S3_REGION })
                const key = `products/${filename}`

                await client.send(new PutObjectCommand({
                    Bucket: S3_BUCKET,
                    Key: key,
                    Body: buffer,
                    ContentType: file.type,
                    ACL: 'public-read'
                }))

                if (S3_PUBLIC_URL) return NextResponse.json({ url: `${S3_PUBLIC_URL.replace(/\/$/, '')}/${key}` })
                return NextResponse.json({ url: `https://${S3_BUCKET}.s3.${S3_REGION}.amazonaws.com/${key}` })
            } catch (err) {
                console.error('S3 upload failed, falling back to local disk', err)
                // fallthrough to local save
            }
        }

        const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'products')
        if (!existsSync(uploadsDir)) await mkdir(uploadsDir, { recursive: true })

        const filepath = path.join(uploadsDir, filename)
        await writeFile(filepath, buffer)

        const publicUrl = `/uploads/products/${filename}`
        return NextResponse.json({ url: publicUrl })
    } catch (error: any) {
        console.error('Upload error:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
