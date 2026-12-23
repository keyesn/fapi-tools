import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../..');

function runHook(relativeScriptPath: string, payload: Record<string, unknown>) {
  const scriptPath = path.join(ROOT, relativeScriptPath);
  const stdout = execFileSync(process.execPath, [scriptPath], {
    input: JSON.stringify(payload),
    encoding: 'utf8',
  });
  return JSON.parse(stdout) as Record<string, unknown>;
}

describe('Antigravity lifecycle hooks', () => {
  const safetyHook = '.agents/hooks/pre-tool-safety.mjs';
  const stopHook = '.agents/hooks/stop-verify.mjs';

  it('allows normal commands and edits in pre-tool-safety', () => {
    expect(
      runHook(safetyHook, {
        toolCall: { name: 'run_command', args: { CommandLine: 'npm test' } },
      }),
    ).toEqual({});

    expect(
      runHook(safetyHook, {
        toolCall: { name: 'write_file', args: { Path: 'c:/repo/src/App.tsx' } },
      }),
    ).toEqual({});
  });

  it('denies edits or git staging of personal fapi-save.txt', () => {
    const editRes = runHook(safetyHook, {
      toolCall: { name: 'write_file', args: { Path: 'c:/repo/fapi-save.txt' } },
    });
    expect(editRes.decision).toBe('deny');

    const gitRes = runHook(safetyHook, {
      toolCall: { name: 'run_command', args: { CommandLine: 'git add -f fapi-save.txt' } },
    });
    expect(gitRes.decision).toBe('deny');
  });

  it('requires force_ask for destructive git operations', () => {
    const resetRes = runHook(safetyHook, {
      toolCall: { name: 'run_command', args: { CommandLine: 'git reset --hard HEAD~1' } },
    });
    expect(resetRes.decision).toBe('force_ask');

    const pushRes = runHook(safetyHook, {
      toolCall: { name: 'run_command', args: { CommandLine: 'git push --force origin main' } },
    });
    expect(pushRes.decision).toBe('force_ask');
  });

  it('skips stop-verify when not NO_TOOL_CALL or when continuationActive is true', () => {
    expect(
      runHook(stopHook, {
        terminationReason: 'USER_CANCELED',
        continuationActive: false,
        cwd: ROOT,
      }),
    ).toEqual({});

    expect(
      runHook(stopHook, {
        terminationReason: 'NO_TOOL_CALL',
        continuationActive: true,
        cwd: ROOT,
      }),
    ).toEqual({});
  });
});
