import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

function readStdinJson() {
  try {
    const raw = fs.readFileSync(0, 'utf8').trim();
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function respond(obj) {
  process.stdout.write(`${JSON.stringify(obj)}\n`);
}

const CODE_FILE_RE =
  /^(?:src\/|tests\/|package\.json$|eslint\.config\.js$|tsconfig(?:\.[a-z]+)?\.json$|vite\.config\.ts$|vitest\.config\.ts$)/;

const payload = readStdinJson();

// Only gate normal turn completions, and never loop if already in a Stop continuation
if (payload.terminationReason !== 'NO_TOOL_CALL' || payload.continuationActive === true) {
  respond({});
  process.exit(0);
}

const cwd = typeof payload.cwd === 'string' && payload.cwd ? payload.cwd : process.cwd();

const status = spawnSync('git', ['status', '--porcelain'], {
  cwd,
  encoding: 'utf8',
  timeout: 10_000,
});

if (status.status !== 0 || !status.stdout) {
  respond({});
  process.exit(0);
}

const dirtyFiles = status.stdout
  .split(/\r?\n/)
  .map((line) => line.slice(3).trim().replace(/^"|"$/g, ''))
  .map((entry) => (entry.includes(' -> ') ? entry.split(' -> ').pop() : entry))
  .filter(Boolean);

const hasDirtyCode = dirtyFiles.some((file) => CODE_FILE_RE.test(file.replace(/\\/g, '/')));

if (!hasDirtyCode) {
  respond({});
  process.exit(0);
}

const verify = spawnSync('npm', ['run', 'verify:fast'], {
  cwd,
  shell: true,
  encoding: 'utf8',
  timeout: 55_000,
});

if (verify.status === 0) {
  respond({});
  process.exit(0);
}

const combined = `${verify.stdout ?? ''}\n${verify.stderr ?? ''}`.trim();
const tail = combined.slice(-1500);

respond({
  decision: 'continue',
  reason: `Automated Stop check failed (npm run verify:fast). Fix the errors below before finishing:\n\n${tail}`,
});
