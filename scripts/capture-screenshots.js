const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const outDir = path.resolve(__dirname, '..', 'docs', 'screenshots');

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

function capture(url, filename, width = 390, height = 844) {
  const dest = path.join(outDir, filename);
  const cmd = `"${chromePath}" --headless=new --disable-gpu --no-sandbox --hide-scrollbars --window-size=${width},${height} --screenshot="${dest}" "${url}"`;
  console.log(`Capturing ${filename} (${width}x${height})...`);
  try {
    execSync(cmd, { stdio: 'inherit', timeout: 25000 });
    console.log(`Saved: ${filename}`);
  } catch (err) {
    if (fs.existsSync(dest) && fs.statSync(dest).size > 1000) {
      console.log(`Saved (file verified): ${filename}`);
    } else {
      console.error(`Failed to capture ${filename}:`, err.message);
    }
  }
}

// Phase 1 captures
capture('http://localhost:8090/index.html', 'phase1-home-mobile-390.png', 390, 844);
capture('http://localhost:8090/index.html', 'phase1-home-desktop-1440.png', 1440, 900);
capture('http://localhost:8090/products.html', 'phase1-products-mobile-390.png', 390, 844);
capture('http://localhost:8090/contact.html', 'phase1-contact-mobile-390.png', 390, 844);
console.log('Phase 1 screenshots completed.');
