/**
 * Regenerates lib/media/localMedia.json: the list of files under public/media.
 * Run it after adding or removing files there: node scripts/build-local-media-manifest.js
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..', 'public', 'media');
const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.relative(root, path.join(dir, e.name))],
  );

const files = walk(root).filter((f) => !path.basename(f).startsWith('.')).sort();
fs.writeFileSync(
  path.join(__dirname, '..', 'lib', 'media', 'localMedia.json'),
  JSON.stringify(files, null, 2) + '\n',
);
console.log(`${files.length} files listed`);
