import sharp from 'sharp'

const logo = 'C:/marketplace-sqlite/public/logo-pekyshop.png'

async function generate(size, output, padding = 0.15) {
  const pad = Math.round(size * padding)
  const inner = size - pad * 2

  await sharp(logo)
    .resize(inner, inner, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 255, g: 255, b: 255, alpha: 1 } })
    .flatten({ background: { r: 255, g: 255, b: 255 } })
    .png()
    .toFile(output)

  console.log(`✓ ${output} (${size}x${size})`)
}

await generate(192, 'C:/marketplace-sqlite/public/icons/icon-192x192.png')
await generate(512, 'C:/marketplace-sqlite/public/icons/icon-512x512.png')
await generate(32, 'C:/marketplace-sqlite/public/favicon.png', 0.02)
await generate(180, 'C:/marketplace-sqlite/public/apple-touch-icon.png')

console.log('Done!')
