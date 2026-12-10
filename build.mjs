// Amplify Gen3 build script: copies the static site into dist/.
// This is intentionally dependency-free and cross-platform.
import { mkdirSync, copyFileSync, cpSync } from 'node:fs';

const files = ['index.html', 'error.html'];
const dirs = ['css', 'js'];

mkdirSync('dist', { recursive: true });

for (const f of files) {
  copyFileSync(f, `dist/${f}`);
}

for (const d of dirs) {
  cpSync(d, `dist/${d}`, { recursive: true });
}

console.log('Build complete: static site copied to dist/');
