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

const payload = readStdinJson();
const toolName = String(payload?.toolCall?.name ?? '');
const args = payload?.toolCall?.args ?? {};

if (toolName === 'write_file' || toolName === 'edit_file') {
  const targetPath = String(args.Path ?? args.path ?? '');
  if (/(?:^|[\\/])fapi-save\.txt$/i.test(targetPath)) {
    respond({
      decision: 'deny',
      reason: 'Blocked: fapi-save.txt is a personal local save file and must not be modified.',
    });
    process.exit(0);
  }
  respond({});
  process.exit(0);
}

if (toolName === 'run_command') {
  const cmd = String(args.CommandLine ?? args.commandLine ?? '');

  // Block force-adding or committing personal save files
  if (
    /\bgit\s+add\b[^\n]*\bfapi-save\.txt\b/i.test(cmd) ||
    /\bgit\s+commit\b[^\n]*\bfapi-save\.txt\b/i.test(cmd)
  ) {
    respond({
      decision: 'deny',
      reason:
        'Blocked: fapi-save.txt is a personal save file and must never be staged or committed.',
    });
    process.exit(0);
  }

  // Require explicit user confirmation for destructive git operations
  if (
    /\bgit\s+reset\s+--hard\b/i.test(cmd) ||
    /\bgit\s+push\b[^\n]*(?:--force(?:-with-lease)?|\s-f(?:\s|$))/i.test(cmd) ||
    /\bgit\s+clean\b[^\n]*-[a-z]*f[a-z]*d|-[a-z]*d[a-z]*f/i.test(cmd)
  ) {
    respond({
      decision: 'force_ask',
      reason: 'Destructive git operation detected; explicit user confirmation is required.',
    });
    process.exit(0);
  }
}

respond({});
