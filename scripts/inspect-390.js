const http = require('http');
const { spawn } = require('child_process');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const chrome = spawn(chromePath, [
  '--headless=new',
  '--remote-debugging-port=9222',
  '--disable-gpu',
  '--no-sandbox',
  '--window-size=390,844',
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
            const getBox = sel => {
              const el = document.querySelector(sel);
              if (!el) return null;
              const r = el.getBoundingClientRect();
              const s = window.getComputedStyle(el);
              return { sel, left: r.left, right: r.right, top: r.top, width: r.width, height: r.height, display: s.display, visibility: s.visibility, opacity: s.opacity, color: s.color, background: s.backgroundColor };
            };
            return {
              window: { innerWidth: window.innerWidth, innerHeight: window.innerHeight, scrollWidth: document.documentElement.scrollWidth },
              container: getBox('.site-header .container'),
              hamburger: getBox('#mobileMenuToggle'),
              brand: getBox('.brand'),
              headerActions: getBox('.header-actions'),
              searchBtn: getBox('#searchToggleBtn'),
              searchSvg: getBox('#searchToggleBtn svg'),
              bottomNav: getBox('.mobile-bottom-nav'),
              bottomNavItems: Array.from(document.querySelectorAll('.bottom-nav-item')).map(el => {
                const r = el.getBoundingClientRect();
                return { label: el.querySelector('.bottom-nav-label')?.innerText, left: r.left, right: r.right, width: r.width };
              })
            };
          })()`,
          returnByValue: true
        }
      }));
    });

    ws.addEventListener('message', event => {
      const msg = JSON.parse(event.data);
      if (msg.id === 1) {
        console.log(JSON.stringify(msg.result.result.value, null, 2));
        ws.close();
        chrome.kill();
        process.exit(0);
      }
    });
  } catch (err) {
    console.error('CDP error:', err.message);
    chrome.kill();
    process.exit(1);
  }
}, 2000);
