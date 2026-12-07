#!/usr/bin/env node
// PreToolUse hook for Edit/Write/MultiEdit: Forge markup writes require an
// earlier plan_forge_ui (or get_forge_blocks) call this turn, and
// composition-scale writes require plan_forge_ui or a passing
// validate_ui_plan. Content rules are enforced by the validate_markup tool,
// which the stop hook requires before the turn ends.
//
// Exit 2 = block (stderr message surfaces to the model); exit 0 = allow.
// Fail-open on malformed payloads so a future harness change doesn't wedge writes.
import { readFileSync } from 'node:fs';
import { loadTurnLines } from './turn.mjs';

const PLAN_TOOL_NAMES = ['mcp__plugin_forge_forge__plan_forge_ui', 'plan_forge_ui'];
const BLOCKS_TOOL_NAMES = ['mcp__plugin_forge_forge__get_forge_blocks', 'get_forge_blocks', ...PLAN_TOOL_NAMES];
const PLAN_VALIDATE_TOOL_NAMES = ['mcp__plugin_forge_forge__validate_ui_plan', 'validate_ui_plan'];
const FORGE_TAG_RE = /<forge-[a-z0-9-]+\b/gi;
const STRUCTURAL_TAG_RE = /<forge-(scaffold|app-bar|app-layout|drawer|dialog|table|structured-card)\b/i;
const COMPOSITION_TAG_COUNT = 2;
// Transcript lines are JSON, so the result's `"valid": true` appears escaped.
const PASSING_PLAN_MARKERS = ['\\"valid\\": true', '"valid": true', '**Valid:** ✅ true'];

function readStdin() {
  try {
    return readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function extractWriteContent(payload) {
  const tool = payload.tool_name || payload.tool || '';
  const input = payload.tool_input || payload.input || {};
  const parts = [];

  if (typeof input.content === 'string') {
    parts.push(input.content);
  }
  if (typeof input.new_string === 'string') {
    parts.push(input.new_string);
  }
  if (Array.isArray(input.edits)) {
    for (const edit of input.edits) {
      if (edit && typeof edit.new_string === 'string') {
        parts.push(edit.new_string);
      }
    }
  }
  return { tool, text: parts.join('\n') };
}

const scanForTool = (turnLines, needles) => turnLines.some(line => needles.some(needle => line.includes(needle)));

// A validate_ui_plan tool_result that contains {"valid": true} (legacy flow).
function scanForPassingPlan(turnLines) {
  let sawCall = false;
  for (const line of turnLines) {
    if (PLAN_VALIDATE_TOOL_NAMES.some(name => line.includes(name))) {
      sawCall = true;
    }
    if (sawCall && PASSING_PLAN_MARKERS.some(marker => line.includes(marker))) {
      return true;
    }
  }
  return false;
}

function main() {
  const raw = readStdin();
  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    return;
  }

  const { tool, text } = extractWriteContent(payload);
  const forgeTagCount = (text.match(FORGE_TAG_RE) || []).length;
  if (!/^(Edit|Write|MultiEdit)$/.test(tool) || forgeTagCount === 0) {
    return;
  }

  const turnLines = loadTurnLines(payload.transcript_path || payload.transcriptPath);
  const planned = scanForTool(turnLines, PLAN_TOOL_NAMES);
  const isCompositionScale = forgeTagCount >= COMPOSITION_TAG_COUNT || STRUCTURAL_TAG_RE.test(text);
  const blocksMissing = !scanForTool(turnLines, BLOCKS_TOOL_NAMES);
  const planMissing = isCompositionScale && !planned && !scanForPassingPlan(turnLines);

  if (!blocksMissing && !planMissing) {
    return;
  }

  const messages = planMissing
    ? [
        'Forge UI gate: multi-component Forge markup needs a plan_forge_ui call this turn.',
        '',
        'Call plan_forge_ui once with scope, features and icons. It returns the matching blocks with their code, the component rules and verified icons. Adapt those blocks, then call validate_markup once with the whole page.'
      ]
    : [
        'Forge UI gate: you are writing <forge-*> markup without grounding it in a block this turn.',
        '',
        'Call get_forge_blocks for the component (or plan_forge_ui for a page or feature) and adapt the returned markup.'
      ];
  process.stderr.write(`${messages.join('\n')}\n`);
  process.exit(2);
}

main();
