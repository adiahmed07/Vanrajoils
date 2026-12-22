const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const outDir = path.resolve(__dirname, '..', 'docs', 'screenshots');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

async function captureWithCDP(url, filename, width = 390, height = 844, isMobile = true) {
  return new Promise((resolve, reject) => {
    const chrome = spawn(chromePath, [
      '--headless=new',
      '--remote-debugging-port=9222',
      '--disable-gpu',
      '--no-sandbox',
      '--hide-scrollbars',
      url
    ]);

    setTimeout(async () => {
      try {
        const listRes = await fetch('http://127.0.0.1:9222/json');
        const tabs = await listRes.json();
        const tab = tabs.find(t => t.type === 'page') || tabs[0];
        const ws = new WebSocket(tab.webSocketDebuggerUrl);

        ws.addEventListener('open', () => {
          ws.send(JSON.stringify({
            id: 1,
            method: 'Emulation.setDeviceMetricsOverride',
            params: {
              width,
              height,
              deviceScaleFactor: isMobile ? 2 : 1,
              mobile: isMobile
            }
          }));

          setTimeout(() => {
            ws.send(JSON.stringify({
              id: 2,
              method: 'Page.captureScreenshot',
              params: { format: 'png' }
            }));
          }, 400);
        });

        ws.addEventListener('message', event => {
          const msg = JSON.parse(event.data);
          if (msg.id === 2) {
            const buf = Buffer.from(msg.result.data, 'base64');
            const dest = path.join(outDir, filename);
            fs.writeFileSync(dest, buf);
            console.log(`Saved: ${filename} (${width}x${height}, ${buf.length} bytes)`);
            ws.close();
            chrome.kill();
            resolve();
          }
        });
      } catch (err) {
        chrome.kill();
        reject(err);
      }
    }, 1500);
  });
}

async function runAll() {
  console.log('Capturing Phase 1 screenshots...');
  await captureWithCDP('http://localhost:8090/index.html', 'phase1-home-mobile-390.png', 390, 844, true);
  await new Promise(r => setTimeout(r, 1000));

  await captureWithCDP('http://localhost:8090/index.html', 'phase1-home-desktop-1440.png', 1440, 900, false);
  await new Promise(r => setTimeout(r, 1000));

  await captureWithCDP('http://localhost:8090/products.html', 'phase1-products-mobile-390.png', 390, 844, true);
  await new Promise(r => setTimeout(r, 1000));

  await captureWithCDP('http://localhost:8090/contact.html', 'phase1-contact-mobile-390.png', 390, 844, true);
  console.log('All Phase 1 screenshots successfully saved!');
  process.exit(0);
}

runAll().catch(err => {
  console.error('Capture error:', err);
  process.exit(1);
});
