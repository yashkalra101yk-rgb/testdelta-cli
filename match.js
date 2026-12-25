import path from 'node:path';

const extension = /\.(?:[cm]?[jt]s|[jt]sx)$/i;
const testSuffix = /\.(?:test|spec)$/i;

export function isCodeFile(file) {
  return extension.test(file) && !/\.d\.[cm]?ts$/i.test(file);
}

export function isTestFile(file) {
  if (!isCodeFile(file)) return false;
  const parts = file.split('/');
  return testSuffix.test(parts.at(-1).replace(extension, '')) || parts.includes('__tests__');
}

function stem(file) {
  return path.posix.basename(file).replace(extension, '').replace(testSuffix, '').toLowerCase();
}

function names(file) {
  const name = stem(file);
  return name === 'index' ? [name, path.posix.basename(path.posix.dirname(file)).toLowerCase()] : [name];
}

function proximity(a, b) {
  const left = a.split('/').slice(0, -1);
  const right = b.split('/').slice(0, -1);
  let count = 0;
  while (count < left.length && count < right.length && left[count] === right[count]) count++;
  return count;
}

// Keep all equally close matches so ambiguous names remain visible to the caller.
export function findTests(changed, files) {
  const available = [...new Set(files.filter(isTestFile))];
  const tests = new Set();
  const unmatched = [];
  for (const file of [...new Set(changed)].sort()) {
    if (!isCodeFile(file)) continue;
    if (isTestFile(file)) { tests.add(file); continue; }
    const sourceNames = names(file);
    const matches = available.filter(test => names(test).some(name => sourceNames.includes(name)));
    if (!matches.length) { unmatched.push(file); continue; }
    const best = Math.max(...matches.map(test => proximity(file, test)));
    for (const test of matches) if (proximity(file, test) === best) tests.add(test);
  }
  return { tests: [...tests].sort(), unmatched };
}
