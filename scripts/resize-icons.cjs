const sharp = require('sharp');
const path = require('path');

const input = path.join(__dirname, '..', 'public', 'icons', 'logo.png');

const sizes = [
  { name: 'icon-192.png', size: 192 },
  { name: 'icon-512.png', size: 512 },
  { name: 'badge-72.png', size: 72 },
];

async function main() {
  for (const { name, size } of sizes) {
    await sharp(input)
      .resize(size, size, { fit: 'contain', background: { r: 253, g: 246, b: 240, alpha: 0 } })
      .png()
      .toFile(path.join(__dirname, '..', 'public', 'icons', name));
    console.log(`✓ ${name} (${size}x${size})`);
  }
  console.log('Done!');
}

main().catch(console.error);
