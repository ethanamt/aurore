// Generates minimal placeholder PNG icons for development
// Run: node scripts/generate-icons.cjs
// For production, replace with proper designed icons.

const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname, '..', 'public', 'icons');

// Minimal valid 1x1 pixel PNG (green) — browsers will scale it
// Base64 of a tiny valid PNG
const MINI_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

const sizes = [
  { name: 'icon-192.png', size: 192 },
  { name: 'icon-512.png', size: 512 },
  { name: 'badge-72.png', size: 72 },
];

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

const pngData = Buffer.from(MINI_PNG_BASE64, 'base64');

for (const { name } of sizes) {
  fs.writeFileSync(path.join(outDir, name), pngData);
  console.log(`Created ${name}`);
}

console.log('Done — replace these with real icons before production.');
