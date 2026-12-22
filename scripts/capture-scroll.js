const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const outDir = path.resolve(__dirname, '..', 'docs', 'screenshots');

async function captureScroll(scrollSelector, filename) {
  return new Promise((resolve, reject) => {
    const chrome = spawn(chromePath, [
      '--headless=new',
      '--remote-debugging-port=9222',
      '--disable-gpu',
      '--no-sandbox',
      '--hide-scrollbars',
      'http://localhost:8090/index.html'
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
            params: { width: 390, height: 844, deviceScaleFactor: 2, mobile: true }
          }));

          setTimeout(() => {
            ws.send(JSON.stringify({
              id: 2,
              method: 'Runtime.evaluate',
              params: {
                expression: `(() => {
                  const el = document.querySelector('${scrollSelector}');
                  if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' });
                  return el ? true : false;
                })()`
              }
            }));
          }, 350);
        });

        ws.addEventListener('message', event => {
          const msg = JSON.parse(event.data);
          if (msg.id === 2) {
            setTimeout(() => {
              ws.send(JSON.stringify({
                id: 3,
                method: 'Page.captureScreenshot',
                params: { format: 'png' }
              }));
            }, 300);
          } else if (msg.id === 3) {
            const buf = Buffer.from(msg.result.data, 'base64');
            fs.writeFileSync(path.join(outDir, filename), buf);
            console.log(`Saved scrolled screenshot: ${filename} (${buf.length} bytes)`);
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

async function run() {
  await captureScroll('.products-section', 'phase1-home-products-section-mobile-390.png');
  await new Promise(r => setTimeout(r, 800));
  await captureScroll('.about-section', 'phase1-home-heritage-timeline-mobile-390.png');
  console.log('Scroll captures completed.');
  process.exit(0);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
