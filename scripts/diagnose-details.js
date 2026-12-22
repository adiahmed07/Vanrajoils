const { spawn } = require('child_process');

const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
  '--headless=new',
  '--remote-debugging-port=9222',
  '--disable-gpu',
  '--no-sandbox',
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
        method: 'Runtime.evaluate',
        params: {
          expression: `(() => {
            const found = {};
            document.querySelectorAll('*').forEach(el => {
              if (el.offsetParent === null && el.tagName !== 'BODY' && el.tagName !== 'HTML') return;
              const s = window.getComputedStyle(el);
              const br = s.borderRadius;
              if (br === '2px' || br === '50%') {
                found[br] = found[br] || [];
                found[br].push(el.tagName + (el.id ? '#' + el.id : '') + (el.className ? '.' + el.className.split(' ').join('.') : ''));
              }
            });
            return found;
          })()`,
          returnByValue: true
        }
      }));
    });

    ws.addEventListener('message', data => {
      console.log(JSON.stringify(JSON.parse(data.data).result.result.value, null, 2));
      chrome.kill();
      process.exit(0);
    });
  } catch (err) {
    console.error(err);
    chrome.kill();
    process.exit(1);
  }
}, 1500);
