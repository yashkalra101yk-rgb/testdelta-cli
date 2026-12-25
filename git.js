import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';

function git(args, cwd) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 });
}

function entries(output) {
  return output.split('\0').filter(Boolean);
}

export function collectFiles(cwd, base = 'HEAD') {
  const root = git(['rev-parse', '--show-toplevel'], cwd).trim();
  const commit = git(['rev-parse', '--verify', '--end-of-options', `${base}^{commit}`], root).trim();
  const changed = entries(git(['diff', '--name-only', '--no-renames', '--diff-filter=ACM', '-z', commit, '--'], root));
  const untracked = entries(git(['ls-files', '--others', '--exclude-standard', '-z'], root));
  const files = entries(git(['ls-files', '--cached', '--others', '--exclude-standard', '-z'], root))
    .filter(file => existsSync(path.join(root, file)));
  return { changed: [...new Set([...changed, ...untracked])], files };
}
