const { execSync } = require('child_process');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const html = `<!DOCTYPE html><html><body><script>
fetch('http://localhost:8090/index.html')
  .then(r => r.text())
  .then(html => {
    document.open();
    document.write(html);
    document.close();
    setTimeout(() => {
      const header = document.querySelector('.site-header .container');
      const search = document.querySelector('#searchToggleBtn');
      const bnav = document.querySelector('.mobile-bottom-nav');
      const items = Array.from(document.querySelectorAll('.bottom-nav-item')).map(i => ({
        text: i.innerText.trim(),
        r: i.getBoundingClientRect().right,
        w: i.getBoundingClientRect().width
      }));
      console.log(JSON.stringify({
        innerWidth: window.innerWidth,
        headerWidth: header?.getBoundingClientRect().width,
        searchRight: search?.getBoundingClientRect().right,
        bnavWidth: bnav?.getBoundingClientRect().width,
        items
      }));
    }, 500);
  });
</script></body></html>`;

require('fs').writeFileSync('scripts/diag.html', html);
const cmd = `"${chromePath}" --headless=new --disable-gpu --no-sandbox --window-size=390,844 --run-all-compositor-stages-before-draw --dump-dom "http://localhost:8090/index.html"`;
try {
  const out = execSync(cmd, { encoding: 'utf8', timeout: 15000 });
  console.log('DOM dumped, bytes:', out.length);
} catch (e) {
  console.log('Error:', e.message);
}
