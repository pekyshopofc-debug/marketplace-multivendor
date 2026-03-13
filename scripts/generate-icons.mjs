import sharp from 'sharp'

const logo = 'C:/marketplace-sqlite/public/logo-pekyshop.png'
const GREEN = { r: 45, g: 106, b: 79, alpha: 1 } // verde escuro da logo

async function generate(size, output, padding = 0.15) {
  const pad = Math.round(size * padding)
  const inner = size - pad * 2

  const resized = await sharp(logo)
    .resize(inner, inner, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer()

  await sharp({
    create: { width: size, height: size, channels: 4, background: GREEN }
  })
    .composite([{ input: resized, top: pad, left: pad }])
    .png()
    .toFile(output)

  console.log(`✓ ${output} (${size}x${size})`)
}

await generate(192, 'C:/marketplace-sqlite/public/icons/icon-192x192.png')
await generate(512, 'C:/marketplace-sqlite/public/icons/icon-512x512.png')
await generate(32, 'C:/marketplace-sqlite/public/favicon.png', 0.02)
await generate(180, 'C:/marketplace-sqlite/public/apple-touch-icon.png')

console.log('Done!')
