import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('.', import.meta.url));
const dist = join(root, 'dist');
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist);
for (const file of ['index.html', 'styles.css', 'app.js', 'assets']) {
  cpSync(join(root, file), join(dist, file), { recursive: true });
}
