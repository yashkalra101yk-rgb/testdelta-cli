import test from 'node:test';
import assert from 'node:assert/strict';
import { findTests, isCodeFile, isTestFile } from './match.js';

test('recognizes code and test files without matching declarations', () => {
  assert.equal(isCodeFile('src/a.mts'), true);
  assert.equal(isCodeFile('src/types.d.ts'), false);
  assert.equal(isTestFile('src/a.spec.tsx'), true);
  assert.equal(isTestFile('src/__tests__/a.js'), true);
  assert.equal(isTestFile('src/test-helper.js'), false);
});

test('matches nearby tests and reports unmatched sources', () => {
  const result = findTests(['packages/a/src/cart.ts', 'src/missing.js'], [
    'packages/a/test/cart.test.ts', 'packages/b/test/cart.test.ts', 'test/other.spec.js',
  ]);
  assert.deepEqual(result, { tests: ['packages/a/test/cart.test.ts'], unmatched: ['src/missing.js'] });
});

test('matches index files by directory and keeps equally close matches', () => {
  assert.deepEqual(findTests(['src/cart/index.ts'], ['test/cart.test.ts', 'test/cart.spec.ts']), {
    tests: ['test/cart.spec.ts', 'test/cart.test.ts'], unmatched: [],
  });
});

test('includes changed tests directly and deduplicates results', () => {
  assert.deepEqual(findTests(['src/a.js', 'test/a.test.js', 'README.md'], ['test/a.test.js']), {
    tests: ['test/a.test.js'], unmatched: [],
  });
});
