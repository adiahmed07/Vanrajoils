const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const outDir = path.resolve(__dirname, '..', 'docs', 'screenshots');

async function captureInteractions(actionScript, filename) {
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
              params: { expression: actionScript }
            }));
          }, 400);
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
            }, 350);
          } else if (msg.id === 3) {
            const buf = Buffer.from(msg.result.data, 'base64');
            fs.writeFileSync(path.join(outDir, filename), buf);
            console.log(`Saved interaction screenshot: ${filename} (${buf.length} bytes)`);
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
  // 1. Open mobile drawer & expand Oil Categories
  await captureInteractions(`
    document.querySelector('#mobileMenuToggle').click();
    setTimeout(() => {
      document.querySelector('#drawerOilAccordionTrigger').click();
    }, 150);
  `, 'phase1-drawer-open-mobile-390.png');

  await new Promise(r => setTimeout(r, 1000));

  // 2. Open search sheet & type 'mustard'
  await captureInteractions(`
    document.querySelector('#searchToggleBtn').click();
    const input = document.querySelector('#liveSearchInput');
    input.value = 'mustard';
    input.dispatchEvent(new Event('input', { bubbles: true }));
  `, 'phase1-search-active-mobile-390.png');

  console.log('Interaction screenshots completed.');
  process.exit(0);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
