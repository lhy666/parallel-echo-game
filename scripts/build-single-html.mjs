import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const releaseDir = path.join(rootDir, 'release');
const outFile = path.join(releaseDir, '平行回响-华语金曲降维录-单机版.html');

const indexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');

// Collect built JS & CSS from dist/assets
const assetsDir = path.join(distDir, 'assets');
const assetEntries = fs.readdirSync(assetsDir);
const cssFiles = assetEntries.filter((f) => f.endsWith('.css'));
const jsFiles = assetEntries.filter((f) => f.endsWith('.js'));

const cssContent = cssFiles
  .map((f) => fs.readFileSync(path.join(assetsDir, f), 'utf8'))
  .join('\n');

const jsContent = jsFiles
  .map((f) => fs.readFileSync(path.join(assetsDir, f), 'utf8'))
  .join('\n');

// Encode bg and chars JPGs as base64 data URIs
const embeddedAssets = {};
for (const sub of ['bg', 'chars']) {
  const dir = path.join(assetsDir, sub);
  if (!fs.existsSync(dir)) continue;
  for (const file of fs.readdirSync(dir)) {
    if (!/\.(jpg|jpeg|png)$/i.test(file)) continue;
    const ext = file.toLowerCase().endsWith('.png') ? 'png' : 'jpeg';
    const b64 = fs.readFileSync(path.join(dir, file)).toString('base64');
    embeddedAssets[`./assets/${sub}/${file}`] = `data:image/${ext};base64,${b64}`;
  }
}

const escapeScriptEnd = (code) => code.replace(/<\/script/gi, '<\\/script');

let html = indexHtml;
// Strip external stylesheet links and module script tags pointing to ./assets/
html = html.replace(/<link[^>]+rel=["']stylesheet["'][^>]*>/gi, '');
html = html.replace(/<script[^>]+src=["']\.?\/assets\/[^"']+["'][^>]*><\/script>/gi, '');

// Inline CSS in head
html = html.replace(
  /<\/head>/i,
  `<style>\n${cssContent}\n</style>\n</head>`,
);

// Inject embedded assets + bundled JS at end of body
const embeddedScript = `<script>window.__EMBEDDED_ASSETS__ = ${escapeScriptEnd(JSON.stringify(embeddedAssets))};</script>`;
const appScript = `<script type="module">\n${escapeScriptEnd(jsContent)}\n</script>`;

html = html.replace(
  /<\/body>/i,
  `${embeddedScript}\n${appScript}\n</body>`,
);

fs.mkdirSync(releaseDir, { recursive: true });
fs.writeFileSync(outFile, html, 'utf8');

const sizeMB = (fs.statSync(outFile).size / (1024 * 1024)).toFixed(2);
console.log(`Built single-file offline HTML: ${outFile} (${sizeMB} MB, ${Object.keys(embeddedAssets).length} embedded assets)`);
