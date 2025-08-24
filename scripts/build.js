#!/usr/bin/env node
/**
 * Minimal build script.
 * - Copies public/ -> dist/
 * - Copies data/ -> dist/data/ (raw JSON assets)
 *
 * Future extension hooks (not implemented yet):
 *  - processMarkdown(): convert markdown in ./content to HTML pages
 *  - applyTemplates(): inject data into template files (e.g., handlebars, nunjucks)
 *  - asset fingerprinting for non-data assets
 *
 * Keep it dependency-free for now; we can add 'marked' or similar later on request.
 */
const fs = require('fs');
const path = require('path');

const root = process.cwd();
const distDir = path.join(root, 'dist');
const publicDir = path.join(root, 'public');
const dataDir = path.join(root, 'data');

function ensureDir(p){ fs.mkdirSync(p, { recursive: true }); }
function copyDir(src, dest){
  if(!fs.existsSync(src)) return;
  for(const entry of fs.readdirSync(src)){
    const s = path.join(src, entry);
    const d = path.join(dest, entry);
    const stat = fs.statSync(s);
    if(stat.isDirectory()) { ensureDir(d); copyDir(s,d); }
    else fs.copyFileSync(s,d);
  }
}

ensureDir(distDir);
// public assets (may include index.html, .htaccess, etc.)
copyDir(publicDir, distDir);

// data json files copied into dist/data
ensureDir(path.join(distDir,'data'));
copyDir(dataDir, path.join(distDir,'data'));

console.log('[build] copied public/ and data/ into dist/');