import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const IGNORE_DIRS = new Set(['node_modules', '.git', '.data', 'dist', 'playwright-report', 'test-results']);

const SECRET_PATTERNS = [
  { name: 'Private Key Header', regex: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  { name: 'AWS Access Key', regex: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'GitHub Token', regex: /\bgh[pousr]_[A-Za-z0-9]{20,}\b/ },
  { name: 'Live Stripe/OpenAI Key', regex: /\bsk_live_[A-Za-z0-9]{16,}\b/ },
];

const BANNED_UI_PATTERNS = [
  { name: 'dangerouslySetInnerHTML', regex: /dangerouslySetInnerHTML/ },
  { name: 'eval() call', regex: /\beval\s*\(/ },
  { name: 'new Function() call', regex: /new\s+Function\s*\(/ },
];

const findings = [];

function scanDir(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      scanDir(fullPath);
    } else if (/\.(ts|tsx|js|mjs|json|sql|yml|yaml|env|md)$/i.test(entry.name)) {
      if (entry.name === 'security-scan.mjs' || entry.name === 'package-lock.json') continue;
      const content = fs.readFileSync(fullPath, 'utf8');
      for (const pat of SECRET_PATTERNS) {
        if (pat.regex.test(content)) {
          findings.push({ file: path.relative(ROOT, fullPath), rule: pat.name });
        }
      }
      if (/\.(ts|tsx|js|mjs)$/i.test(entry.name) && !fullPath.includes(`${path.sep}tests${path.sep}`)) {
        for (const pat of BANNED_UI_PATTERNS) {
          if (pat.regex.test(content)) {
            findings.push({ file: path.relative(ROOT, fullPath), rule: pat.name });
          }
        }
      }
    }
  }
}

scanDir(ROOT);

if (findings.length > 0) {
  console.error('Security scan found issues:', findings);
  process.exit(1);
}

console.log('Security scan passed: 0 secret leaks or unsafe dynamic execution patterns found.');
