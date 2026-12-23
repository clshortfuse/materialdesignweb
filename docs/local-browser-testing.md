# Local browser testing with Docker

This is a **local fallback** for hosts (including Ubuntu 26.04 WSL) that cannot
run the repository's pinned Playwright browsers natively. GitHub Actions runs
Playwright directly on its Ubuntu runners; do not move CI to Docker for this.

The repository pins `playwright` to `1.56.1`. Use the matching browser image
`mcr.microsoft.com/playwright:v1.56.1-noble` and the existing project
dependencies (`npm ci` on the host if needed). Do not upgrade Playwright or
replace the accessibility-tree assertions with DOM approximations to work
around host library errors: `test/plugins/axTreePlugin.js` needs real browser
accessibility snapshots.

From the repository root, run a focused test in a single browser:

```sh
docker run --rm --init --ipc=host \
  --user "$(id -u):$(id -g)" \
  -v "$PWD:/work" -w /work \
  mcr.microsoft.com/playwright:v1.56.1-noble \
  ./node_modules/.bin/web-test-runner test/spec/Badge.test.js \
  --node-resolve --playwright --browsers chromium --concurrency 1
```

Replace the test path and browser (`chromium`, `firefox`, or `webkit`) as
needed. Run engines **sequentially**, rather than launching three containers
at once. For a broader pass, replace the test path with a quoted test glob,
for example `"test/spec/**/*.test.js"`; split large suites into batches if
necessary. `npm run test:custom -- --playwright --browsers chromium` is also
available inside the container for the whole `test/**/*.test.js` suite.

The bind mount preserves the current working tree and any test outputs on the
host; Docker's `--rm` removes the container afterward, **not** files written
under `/work`. If capturing logs, redirect them to a host path outside any
disposable container. Tests may write screenshots or other files: inspect
`git status` afterward and do not delete or overwrite unrelated changes. To
test a committed revision without exposing the dirty working tree to writes,
use a separate clean Git worktree with its own dependencies, and mount that
worktree at `/work` instead.

If native Playwright runs successfully on your host, use the normal npm test
scripts instead. This Docker workaround does not alter CI or test semantics.