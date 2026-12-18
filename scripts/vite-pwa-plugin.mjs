import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

function collectFiles(dir, rootDir = dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectFiles(fullPath, rootDir));
    } else if (entry.isFile()) {
      const rel = path.relative(rootDir, fullPath).split(path.sep).join('/');
      if (rel === 'sw.js' || rel.endsWith('.map')) continue;
      files.push({ rel, fullPath });
    }
  }
  return files;
}

/**
 * Injects build-time precache URLs and a deterministic content-hash version
 * into dist/sw.js without requiring external PWA build dependencies.
 */
export function pwaPrecachePlugin() {
  let outDir = 'dist';
  let base = '/';

  return {
    name: 'estatehub-pwa-precache',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
      base = config.base.endsWith('/') ? config.base : `${config.base}/`;
    },
    closeBundle() {
      const swPath = path.join(outDir, 'sw.js');
      if (!fs.existsSync(swPath)) return;

      const files = collectFiles(outDir).sort((a, b) => a.rel.localeCompare(b.rel));
      const hash = crypto.createHash('sha256');

      const precacheUrls = new Set([base]);
      for (const file of files) {
        hash.update(file.rel);
        hash.update(fs.readFileSync(file.fullPath));
        precacheUrls.add(`${base}${file.rel}`);
      }

      const version = `v-${hash.digest('hex').slice(0, 10)}`;
      let swSource = fs.readFileSync(swPath, 'utf8');
      swSource = swSource
        .replace("/*__CACHE_VERSION__*/'dev'", JSON.stringify(version))
        .replace('/*__PRECACHE_ASSETS__*/[]', JSON.stringify([...precacheUrls]));

      fs.writeFileSync(swPath, swSource, 'utf8');
    },
  };
}
