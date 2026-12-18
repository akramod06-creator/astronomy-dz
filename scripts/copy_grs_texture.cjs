const fs = require('fs');
const path = require('path');

const src = process.argv[2];
if (!src) {
  console.error('Usage: node scripts/copy_grs_texture.cjs <source-image-path>');
  process.exit(1);
}
const dest1 = path.join(__dirname, '..', 'assets', 'textures', 'jupiter_grs.jpg');
const dest2 = path.join(__dirname, '..', 'mobile-web', 'assets', 'textures', 'jupiter_grs.jpg');

fs.copyFileSync(src, dest1);
console.log('Copied to:', dest1);
if (fs.existsSync(path.dirname(dest2))) {
  fs.copyFileSync(src, dest2);
  console.log('Copied to:', dest2);
}
