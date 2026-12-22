const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const template = fs.readFileSync(path.join(root, 'templates', 'footer.html'), 'utf8');

function replaceFooterInFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const normalizedContent = content.replace(
    /<script>\s*[\s\S]*?copyright-year[\s\S]*?<\/script>/gi,
    ''
  );
  // Replace the first <footer>...</footer> block anywhere in the file
  const newContent = normalizedContent.replace(/<footer[\s\S]*?<\/footer>/i, template);
  if (newContent !== content) {
    fs.writeFileSync(filePath, newContent, 'utf8');
    console.log('Updated footer in', filePath);
  } else {
    console.log('No footer found to replace in', filePath);
  }
}

function walkDir(dir) {
  const items = fs.readdirSync(dir);
  items.forEach(item => {
    const full = path.join(dir, item);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      if (item === 'backend' || item === 'js' || item === 'scripts' || item === 'templates') return;
      walkDir(full);
    } else if (stat.isFile() && item.endsWith('.html')) {
      replaceFooterInFile(full);
    }
  });
}

walkDir(root);
console.log('Footer stamping completed.');
