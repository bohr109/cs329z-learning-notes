import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const base = process.argv[2];
if (!/^[0-9a-f]{40}$/.test(base ?? '')) {
  console.error('Usage: node scripts/check-index.mjs <base-commit-sha>');
  process.exit(2);
}

const added = execFileSync('git', [
  'diff', '--name-only', '--diff-filter=A', '-z', base, 'HEAD', '--',
  'lectures', 'concepts', 'field-notes',
], { encoding: 'utf8' })
  .split('\0')
  .filter((path) => path.endsWith('.md'));

const index = readFileSync('INDEX.md', 'utf8');
const indexed = new Set(
  [...index.matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)]
    .map((match) => match[1].split('#', 1)[0]),
);
const missing = added.filter((path) => !indexed.has(path));

if (missing.length) {
  console.error('Add links to these new notes in INDEX.md:');
  for (const path of missing) console.error(`  - ${path}`);
  process.exit(1);
}

console.log(`All ${added.length} new note(s) are linked from INDEX.md.`);
