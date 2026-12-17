import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const sourceRoot = path.join(root, 'SOURCE_ASSETS');
const outDir = path.join(root, 'qa', 'visual-audit');
const chunkSize = 8;

fs.mkdirSync(outDir, { recursive: true });

function pngSize(file) {
  const buffer = fs.readFileSync(file);
  return `${buffer.readUInt32BE(16)}×${buffer.readUInt32BE(20)}`;
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);
}

const batches = fs.readdirSync(sourceRoot, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

let totalImages = 0;
const sheets = [];

for (const batch of batches) {
  const files = fs.readdirSync(path.join(sourceRoot, batch), { withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.(png|jpe?g|webp|gif)$/i.test(entry.name))
    .map((entry) => entry.name)
    .sort();

  for (let offset = 0; offset < files.length; offset += chunkSize) {
    const chunk = files.slice(offset, offset + chunkSize);
    const sheetName = `${batch.toLowerCase().replace(/\s+/g, '-')}-${String(offset / chunkSize + 1).padStart(2, '0')}.html`;
    const cards = chunk.map((name, index) => {
      const file = path.join(sourceRoot, batch, name);
      const href = `thumbs/${batch}/${encodeURIComponent(path.parse(name).name)}.jpg`;
      return `
        <figure class="card">
          <div class="frame"><img src="${href}" alt="${escapeHtml(name)}" loading="eager"></div>
          <figcaption>
            <strong>${String(offset + index + 1).padStart(2, '0')}. ${escapeHtml(name)}</strong>
            <span>${pngSize(file)} · ${batch}</span>
          </figcaption>
        </figure>`;
    }).join('');

    const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Visual audit · ${escapeHtml(batch)} · ${offset / chunkSize + 1}</title>
<style>
  :root { color-scheme: dark; font-family: ui-monospace, Consolas, monospace; }
  body { margin: 0; padding: 24px; background: #10151c; color: #e6eef8; }
  h1 { font-size: 20px; margin: 0 0 4px; }
  p { margin: 0 0 20px; color: #93a4b8; font-size: 13px; }
  .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; }
  .card { margin: 0; padding: 12px; background: #18212b; border: 1px solid #34465a; border-radius: 8px; }
  .frame { height: 330px; display: flex; align-items: center; justify-content: center; background: #05080c; overflow: hidden; }
  img { max-width: 100%; max-height: 100%; object-fit: contain; }
  figcaption { display: flex; flex-direction: column; gap: 4px; padding-top: 10px; font-size: 12px; }
  figcaption strong { overflow-wrap: anywhere; }
  figcaption span { color: #8ca0b7; }
</style>
</head>
<body>
  <h1>Visual audit · ${escapeHtml(batch)} · sheet ${offset / chunkSize + 1}</h1>
  <p>Images ${offset + 1}–${offset + chunk.length} of ${files.length}. Originals are read-only.</p>
  <main class="grid">${cards}</main>
</body>
</html>`;

    fs.writeFileSync(path.join(outDir, sheetName), html);
    sheets.push(sheetName);
    totalImages += chunk.length;
  }
}

console.log(JSON.stringify({ totalImages, sheets }, null, 2));
