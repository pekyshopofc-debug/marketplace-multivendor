import sharp from 'sharp'

const logo = 'C:/marketplace-sqlite/public/logo-pekyshop.png'
const GREEN = { r: 45, g: 106, b: 79, alpha: 1 } // verde escuro da logo

async function generate(size, output) {
  await sharp(logo)
    .trim({ background: '#ffffff', threshold: 10 })
    .resize(size, size, { fit: 'cover' })
    .png()
    .toFile(output)

  console.log(`✓ ${output} (${size}x${size})`)
}

await generate(192, 'C:/marketplace-sqlite/public/icons/icon-192x192.png')
await generate(512, 'C:/marketplace-sqlite/public/icons/icon-512x512.png')
await generate(32, 'C:/marketplace-sqlite/public/favicon.png')
await generate(180, 'C:/marketplace-sqlite/public/apple-touch-icon.png')

console.log('Done!')
