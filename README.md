# TestDelta

Find the tests most likely to match the JavaScript and TypeScript files you changed.
TestDelta is a dependency-free CLI for the common moment when you want a quick test shortlist before running a whole suite.
It reads your Git working tree and matches changed files to nearby tests by name.

## Example

If you changed `src/cart.ts` and the project has `test/cart.test.ts`:

```sh
testdelta
# test/cart.test.ts
```

Use `--json` to see sources that did not match a test.
This is a quick shortlist for your existing test runner, so still run the full suite when appropriate.

## Install

Requires Node.js 20 or newer and Git.

```sh
npm install -g github:yashkalra101yk-rgb/testdelta-cli#v0.1.0
```

You can also install the [release tarball](https://github.com/yashkalra101yk-rgb/testdelta-cli/releases/download/v0.1.0/testdelta-cli-0.1.0.tgz) directly:

```sh
npm install -g https://github.com/yashkalra101yk-rgb/testdelta-cli/releases/download/v0.1.0/testdelta-cli-0.1.0.tgz
```

For a local checkout, run `npm install -g .` from this directory.

## Use

Run from anywhere inside a Git working tree.

```sh
testdelta                     # paths, one per line
testdelta --base main         # compare tracked files with main
testdelta --json              # include unmatched source files
testdelta --help
```

The default comparison is against `HEAD` and includes untracked files.
Deleted files are ignored.
Changed test files are included directly.
Other code files are matched to `.test` or `.spec` files and files under `__tests__` by name.
For `index` files, the containing directory name is also considered.
When names collide, the closest directory prefix wins and ties are retained.

This is a naming heuristic and does not analyze imports or guarantee coverage.
Review the shortlist and run your normal test runner.
For example, in a shell with `xargs`, `testdelta | xargs -r npx vitest run` can run the selected files.
For filenames containing spaces, pass paths directly to your test runner or use the JSON output with a script.

## Develop

```sh
npm test
npm pack --dry-run
```

See [CONTRIBUTING.md](CONTRIBUTING.md), [CHANGELOG.md](CHANGELOG.md), and the [MIT license](LICENSE).
