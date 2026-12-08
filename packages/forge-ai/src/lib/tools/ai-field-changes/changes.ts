import type { AiFieldChange, AiFieldChangeValue } from '../../ai-field-changes/index.js';

/** What the agent sends. Every field is optional because the arguments are untrusted. */
export interface FieldChangesArgs {
  changes?: Partial<AiFieldChange>[];
}

/**
 * The tool result the renderer expects: the ids of the changes the person applied and rejected. `dismissed` marks a
 * review that ended without the person deciding.
 */
export interface FieldChangesResult extends Record<string, unknown> {
  accepted: string[];
  rejected: string[];
  dismissed?: boolean;
}

/**
 * Keeps only the changes the dialog can show: entries with a label, unique ids, and values that are text, finite
 * numbers or booleans. Any other value is shown as empty, and a missing id gets one from the change's position.
 */
export function sanitizeFieldChanges(raw: unknown): AiFieldChange[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  const usedIds = new Set<string>();
  const changes: AiFieldChange[] = [];

  for (const [index, entry] of raw.entries()) {
    const label = typeof entry?.label === 'string' ? entry.label.trim() : '';
    if (!label) {
      continue;
    }

    const id = uniqueId(typeof entry.id === 'string' && entry.id.trim() ? entry.id.trim() : `change-${index + 1}`, index, usedIds);
    usedIds.add(id);

    const section = typeof entry.section === 'string' ? entry.section.trim() : '';
    changes.push({
      id,
      label,
      ...(section ? { section } : {}),
      before: sanitizeValue(entry.before),
      after: sanitizeValue(entry.after)
    });
  }

  return changes;
}

/** Keeps the text ids from a result, such as one restored from history. */
export function sanitizeChangeIds(raw: unknown): string[] {
  return Array.isArray(raw) ? raw.filter((id): id is string => typeof id === 'string') : [];
}

// Suffixes from the change's position, counting up past any id already taken, including an earlier suffixed one.
function uniqueId(base: string, index: number, usedIds: Set<string>): string {
  let id = base;
  for (let suffix = index + 1; usedIds.has(id); suffix++) {
    id = `${base}-${suffix}`;
  }
  return id;
}

function sanitizeValue(value: unknown): AiFieldChangeValue {
  if (typeof value === 'string' || typeof value === 'boolean') {
    return value;
  }

  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}
