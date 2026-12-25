import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('./testdelta.js', import.meta.url));

test('CLI reads tracked changes and untracked files from a Git repository', t => {
  const root = mkdtempSync(path.join(os.tmpdir(), 'testdelta-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', args, { cwd: root, stdio: 'pipe' });
  const write = (file, text) => {
    const target = path.join(root, file);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, text);
  };
  git('init', '-q');
  write('src/cart.js', 'export const cart = 1;\n');
  write('test/cart.test.js', '// test\n');
  git('add', '.');
  git('-c', 'user.name=Test Fixture', '-c', 'user.email=fixture@example.invalid', '-c', 'commit.gpgsign=false', 'commit', '-qm', 'fixture');
  write('src/cart.js', 'export const cart = 2;\n');
  write('src/new file.ts', 'export {};\n');
  const result = spawnSync(process.execPath, [cli, '--json'], { cwd: root, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout), { tests: ['test/cart.test.js'], unmatched: ['src/new file.ts'] });
  const badBase = spawnSync(process.execPath, [cli, '--base', 'no-such-ref'], { cwd: root, encoding: 'utf8' });
  assert.equal(badBase.status, 1);
  assert.match(badBase.stderr, /testdelta:/);
});

test('help works outside a repository and unknown flags fail', () => {
  const help = spawnSync(process.execPath, [cli, '--help'], { encoding: 'utf8' });
  assert.equal(help.status, 0);
  assert.match(help.stdout, /Usage: testdelta/);
  const invalid = spawnSync(process.execPath, [cli, '--wat'], { encoding: 'utf8' });
  assert.equal(invalid.status, 1);
  assert.match(invalid.stderr, /Unknown argument/);
});
