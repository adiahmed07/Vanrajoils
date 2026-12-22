const { spawn } = require('child_process');

const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
  '--headless=new',
  '--remote-debugging-port=9222',
  '--window-size=1440,900',
  'http://localhost:8090/index.html'
]);

setTimeout(async () => {
  try {
    const tabs = await (await fetch('http://127.0.0.1:9222/json')).json();
    const tab = tabs.find(t => t.type === 'page') || tabs[0];
    const ws = new WebSocket(tab.webSocketDebuggerUrl);
    ws.addEventListener('open', () => {
      ws.send(JSON.stringify({
        id: 1,
        method: 'Runtime.evaluate',
        params: {
          expression: `(() => {
            const item = document.querySelector('.nav-dropdown-item');
            const menu = document.querySelector('.nav-dropdown-menu');
            const initialDisplay = window.getComputedStyle(menu).display;
            
            item.classList.add('is-focused');
            const focusedDisplay = window.getComputedStyle(menu).display;
            
            item.classList.remove('is-focused');
            const afterDisplay = window.getComputedStyle(menu).display;

            return {
              initialDisplay,
              focusedDisplay,
              afterDisplay
            };
          })()`,
          returnByValue: true
        }
      }));
    });
    ws.addEventListener('message', data => {
      console.log(JSON.parse(data.data).result.result.value);
      chrome.kill();
      process.exit(0);
    });
  } catch (e) {
    console.error(e);
    chrome.kill();
    process.exit(1);
  }
}, 1500);
