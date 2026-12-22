const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const headerTemplate = fs.readFileSync(path.join(root, 'templates', 'header.html'), 'utf8');

function updatePageHeader(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  const basename = path.basename(filePath);

  // Skip cart.html if intentionally keeping legacy cart standalone
  if (basename === 'cart.html') return;

  // Determine active route name
  let activeRoute = 'home';
  if (basename.includes('product')) activeRoute = 'products';
  else if (basename.includes('bulk-order')) activeRoute = 'bulk-order';
  else if (basename.includes('certifications')) activeRoute = 'certifications';
  else if (basename.includes('about')) activeRoute = 'about';
  else if (basename.includes('faq')) activeRoute = 'faq';
  else if (basename.includes('contact')) activeRoute = 'contact';

  // Customize active class on desktop links
  let pageHeader = headerTemplate.replace(
    new RegExp(`data-nav-link="${activeRoute}"(?!\\s+class="active")`, 'g'),
    `data-nav-link="${activeRoute}" class="active"`
  );

  // Highlight active bottom nav item
  pageHeader = pageHeader.replace(
    new RegExp(`class="bottom-nav-item" data-bottom-nav="${activeRoute}"`, 'g'),
    `class="bottom-nav-item is-active" data-bottom-nav="${activeRoute}"`
  );

  // Find <body> and the start of main content
  const bodyMatch = content.match(/<body[^>]*>/i);
  if (!bodyMatch) {
    console.log(`Skipping ${basename}: no <body> tag`);
    return;
  }
  const bodyEnd = bodyMatch.index + bodyMatch[0].length;

  const contentMatch = content.match(/(<main|<section\s+class="[^"]*(hero|bulk|about|faq|certifications|privacy|terms))/i);
  if (!contentMatch) {
    console.log(`Skipping ${basename}: could not find main/hero section start`);
    return;
  }
  const contentStart = contentMatch.index;

  // Replace everything between <body> and main/hero with the clean pageHeader
  content = content.slice(0, bodyEnd) + '\n\n' + pageHeader + '\n\n  ' + content.slice(contentStart);

  // Ensure products.js is present for search suggestions
  if (!content.includes('data/products.js')) {
    content = content.replace('</body>', '  <script src="data/products.js" defer></script>\n</body>');
  }

  // Ensure nav-shell.js is included before </body>
  if (!content.includes('js/modules/nav-shell.js')) {
    content = content.replace('</body>', '  <script src="js/modules/nav-shell.js" defer></script>\n</body>');
  }

  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Updated header and mobile shell cleanly in ${basename}`);
}

function walkDir(dir) {
  const items = fs.readdirSync(dir);
  items.forEach(item => {
    const full = path.join(dir, item);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      if (['backend', 'js', 'scripts', 'templates', 'reports', 'docs', '.venv'].includes(item)) return;
      walkDir(full);
    } else if (stat.isFile() && item.endsWith('.html') && item !== 'cart.html') {
      updatePageHeader(full);
    }
  });
}

walkDir(root);
console.log('Clean header stamping completed.');
