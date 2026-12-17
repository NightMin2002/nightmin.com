// Keep the site's tiny CSS and JS in the same cache entry as their markup.
// This only runs on deployment. The editable source still opens directly.
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const template = readFileSync('index.html', 'utf8');
const css = readFileSync('css/style.css', 'utf8').replaceAll('../assets/', 'assets/');
const js = readFileSync('js/main.js', 'utf8');
const styleTag = '<link rel="stylesheet" href="css/style.css">';
const scriptTag = '<script src="js/main.js"></script>';

if (!template.includes(styleTag) || !template.includes(scriptTag)) {
  throw new Error('Update the stylesheet and script references in build.mjs to match index.html.');
}
if (/<\/style\b/i.test(css) || /<\/script\b/i.test(js)) {
  throw new Error('Escape closing HTML tags before embedding styles or scripts.');
}

const page = template
  .replace(styleTag, () => '<style>\n' + css + '\n</style>')
  .replace(scriptTag, () => '<script>\n' + js + '\n</script>')
  .replace(/assets\/[\w.-]+\.(png|svg)(?=["'])/g, path => {
    const hash = createHash('sha256').update(readFileSync(path)).digest('hex');
    return path + '?v=' + hash.slice(0, 12);
  });

mkdirSync('dist', { recursive: true });
writeFileSync('dist/index.html', page);
cpSync('assets', 'dist/assets', { recursive: true });
