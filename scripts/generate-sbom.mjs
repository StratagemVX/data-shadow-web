import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = process.cwd();
const lockPath = path.join(ROOT, 'package-lock.json');

if (!fs.existsSync(lockPath)) {
  console.error('package-lock.json not found. Run npm install first.');
  process.exit(1);
}

const lock = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
const components = [];

for (const [pkgPath, meta] of Object.entries(lock.packages || {})) {
  if (!pkgPath || !meta || !meta.version) continue;
  const cleanName = pkgPath.replace(/^node_modules\//, '').replace(/.*node_modules\//, '');
  components.push({
    type: 'library',
    name: cleanName,
    version: meta.version,
    purl: `pkg:npm/${cleanName.replace('@', '%40')}@${meta.version}`,
    licenses: meta.license ? [{ license: { id: meta.license } }] : undefined,
  });
}

const sbom = {
  bomFormat: 'CycloneDX',
  specVersion: '1.5',
  serialNumber: `urn:uuid:${crypto.randomUUID()}`,
  version: 1,
  metadata: {
    timestamp: new Date().toISOString(),
    component: {
      type: 'application',
      name: 'datashadow-web',
      version: '1.0.0',
    },
  },
  components,
};

const outDir = path.join(ROOT, 'docs', 'security');
fs.mkdirSync(outDir, { recursive: true });
const outPath = path.join(outDir, 'sbom.cdx.json');
fs.writeFileSync(outPath, JSON.stringify(sbom, null, 2));
console.log(`Generated CycloneDX SBOM with ${components.length} components at ${path.relative(ROOT, outPath)}`);
