#!/usr/bin/env node
import { collectFiles } from './git.js';
import { findTests } from './match.js';

const usage = `Usage: testdelta [--base <ref>] [--json] [--help]

Find likely tests for changed JavaScript and TypeScript files.
The default base is HEAD. Untracked files are included.
`;

function parse(args) {
  const options = { base: 'HEAD', json: false, help: false };
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg === '--json') options.json = true;
    else if (arg === '--base') {
      if (!args[i + 1] || args[i + 1].startsWith('-')) throw new Error('--base requires a Git ref');
      options.base = args[++i];
    } else throw new Error(`Unknown argument: ${arg}`);
  }
  return options;
}

try {
  const options = parse(process.argv.slice(2));
  if (options.help) process.stdout.write(usage);
  else {
    const { changed, files } = collectFiles(process.cwd(), options.base);
    const result = findTests(changed, files);
    if (options.json) process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    else if (result.tests.length) process.stdout.write(`${result.tests.join('\n')}\n`);
  }
} catch (error) {
  const detail = error.stderr?.toString().trim() || error.message;
  process.stderr.write(`testdelta: ${detail}\n`);
  process.exitCode = 1;
}
