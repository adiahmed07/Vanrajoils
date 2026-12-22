const { spawn } = require('child_process');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const chrome = spawn(chromePath, [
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
            const all = Array.from(document.querySelectorAll('*'));
            const fontSizes = {};
            const textColors = {};
            const borderRadii = {};
            const buttonStyles = {};

            all.forEach(el => {
              if (el.offsetParent === null && el.tagName !== 'BODY' && el.tagName !== 'HTML') return; // visible only
              const s = window.getComputedStyle(el);
              
              // font-size on text-bearing elements
              if (el.childNodes.length && Array.from(el.childNodes).some(n => n.nodeType === 3 && n.textContent.trim())) {
                const fs = s.fontSize;
                fontSizes[fs] = (fontSizes[fs] || 0) + 1;
                
                const tc = s.color;
                textColors[tc] = (textColors[tc] || 0) + 1;
              }

              // border-radius
              const br = s.borderRadius;
              if (br && br !== '0px') {
                borderRadii[br] = (borderRadii[br] || 0) + 1;
              }

              // buttons
              if (el.tagName === 'BUTTON' || el.tagName === 'A' && el.classList.contains('btn')) {
                const btnKey = [
                  s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft,
                  s.backgroundColor, s.color, s.borderRadius, s.fontSize, s.fontWeight
                ].join('|');
                buttonStyles[btnKey] = (buttonStyles[btnKey] || []).concat(el.className || el.tagName);
              }
            });

            return {
              fontSizesCount: Object.keys(fontSizes).length,
              fontSizes,
              textColorsCount: Object.keys(textColors).length,
              textColors,
              borderRadiiCount: Object.keys(borderRadii).length,
              borderRadii,
              buttonStylesCount: Object.keys(buttonStyles).length,
              buttonStyles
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
    console.error(err);
    chrome.kill();
    process.exit(1);
  }
}, 1500);
