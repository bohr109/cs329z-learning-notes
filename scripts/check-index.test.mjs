import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const script = fileURLToPath(new URL('./check-index.mjs', import.meta.url));

test('new notes need an INDEX.md link', () => {
  const dir = mkdtempSync(join(tmpdir(), 'check-index-'));
  const git = (...args) => execFileSync('git', args, { cwd: dir, encoding: 'utf8' }).trim();

  try {
    git('init', '-q');
    git('config', 'user.name', 'Index Check');
    git('config', 'user.email', 'index-check@example.invalid');
    writeFileSync(join(dir, 'INDEX.md'), '# Index\n');
    git('add', 'INDEX.md');
    git('commit', '-qm', 'Initial index');
    const base = git('rev-parse', 'HEAD');

    mkdirSync(join(dir, 'concepts'));
    writeFileSync(join(dir, 'concepts', 'new-note.md'), '# New note\n');
    git('add', 'concepts/new-note.md');
    git('commit', '-qm', 'Add note');

    const check = () => spawnSync(process.execPath, [script, base], {
      cwd: dir,
      encoding: 'utf8',
    });
    const missing = check();
    assert.equal(missing.status, 1);
    assert.match(missing.stderr, /concepts\/new-note\.md/);

    writeFileSync(join(dir, 'INDEX.md'), '[New note](concepts/new-note.md)\n');
    const linked = check();
    assert.equal(linked.status, 0, linked.stderr);
    assert.match(linked.stdout, /All 1 new note/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
