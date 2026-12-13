
import { cp, mkdir, rm } from 'node:fs/promises';
import { build } from 'esbuild';

await rm('www', { recursive: true, force: true });
await mkdir('www', { recursive: true });

for (const file of ['index.html', 'style.css', 'app.js', 'gps.js']) {
  await cp(file, `www/${file}`);
}

await build({
  entryPoints: ['geo-bridge.js'],
  bundle: true,
  format: 'iife',
  outfile: 'www/geo-bridge.js',
  platform: 'browser'
});

console.log('RUN WITH JERRY web assets prepared in www/');

