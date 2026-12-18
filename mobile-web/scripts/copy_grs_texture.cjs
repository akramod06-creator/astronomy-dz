const fs = require('fs');
const path = require('path');

const src = 'C:\\Users\\DATA NET\\.gemini\\antigravity-ide\\brain\\da54b4f5-c35e-4349-8d28-734a719f4e21\\.user_uploaded\\media_1793126445370.jpg';
const dest1 = path.join(__dirname, '..', 'assets', 'textures', 'jupiter_grs.jpg');
const dest2 = path.join(__dirname, '..', 'mobile-web', 'assets', 'textures', 'jupiter_grs.jpg');

fs.copyFileSync(src, dest1);
console.log('Copied to:', dest1);
if (fs.existsSync(path.dirname(dest2))) {
  fs.copyFileSync(src, dest2);
  console.log('Copied to:', dest2);
}
