import { copyFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const src = join(__dirname, '..', 'frontend', 'dist', 'assets', 'kanapis-configurator.js');
const dest = join(__dirname, 'public', 'assets', 'kanapis-configurator.js');

try {
  if (existsSync(src)) {
    copyFileSync(src, dest);
    console.log('Copied configurator bundle to public/assets/');
  } else {
    console.warn('Configurator bundle not found at', src);
  }
} catch (error) {
  console.error('Failed to copy configurator bundle:', error);
  process.exit(1);
}
