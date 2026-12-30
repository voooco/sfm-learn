const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

function copyRecursive(src, dest) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.copyFileSync(src, dest);
  }
}

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

// Copy index.html, all chapter HTML files, and shared/ assets
for (const entry of fs.readdirSync(ROOT)) {
  if (entry === 'index.html' || /^ch\d+.*\.html$/i.test(entry)) {
    fs.copyFileSync(path.join(ROOT, entry), path.join(DIST, entry));
  }
}

const sharedDir = path.join(ROOT, 'shared');
if (fs.existsSync(sharedDir)) {
  copyRecursive(sharedDir, path.join(DIST, 'shared'));
}

console.log('Built static site into dist/ successfully.');
