const http = require('http');

http.get('http://localhost:8090/index.html', res => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('index.html loaded, length:', data.length);
    console.log('Has #searchToggleBtn:', data.includes('id="searchToggleBtn"'));
    console.log('Has #mobileMenuToggle:', data.includes('id="mobileMenuToggle"'));
    console.log('Has #mobileBottomNav:', data.includes('id="mobileBottomNav"'));
    console.log('Number of top-bars:', (data.match(/class="top-bar"/g) || []).length);
    console.log('Number of site-headers:', (data.match(/class="site-header"/g) || []).length);
    console.log('Number of mobile-bottom-navs:', (data.match(/class="mobile-bottom-nav"/g) || []).length);
  });
});
