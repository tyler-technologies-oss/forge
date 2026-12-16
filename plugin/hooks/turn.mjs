// Shared transcript helpers for the Forge hooks. Dependency-free.
import { readFileSync } from 'node:fs';

export const STOP_BLOCK_MARKER = 'forge-stop-hook-block-marker';

/**
 * A prompt the user typed. Tool results and hook feedback are also recorded
 * as user entries, so they don't start a turn.
 */
export function isPromptEntry(entry, line) {
  const role = entry.message?.role || entry.role || entry.type;
  if (role !== 'user' || entry.isMeta || line.includes(STOP_BLOCK_MARKER)) {
    return false;
  }
  const content = entry.message?.content ?? entry.content;
  return !Array.isArray(content) || !content.some(part => part?.type === 'tool_result');
}

/** Transcript JSONL lines since the last user prompt (all lines when there is none). */
export function loadTurnLines(transcriptPath) {
  if (!transcriptPath) {
    return [];
  }
  let lines;
  try {
    lines = readFileSync(transcriptPath, 'utf8').split('\n');
  } catch {
    return [];
  }

  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i].trim();
    if (!line) {
      continue;
    }
    try {
      if (isPromptEntry(JSON.parse(line), line)) {
        return lines.slice(i);
      }
    } catch {
      continue;
    }
  }
  return lines;
}
