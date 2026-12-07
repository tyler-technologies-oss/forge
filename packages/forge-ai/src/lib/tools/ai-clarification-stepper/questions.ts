import type { AiClarificationAnswer, AiClarificationOption, AiClarificationQuestion } from '../../ai-clarification-stepper/index.js';

/**
 * What the agent sends. Every field is optional because the arguments are untrusted.
 */
export interface ClarificationStepperData {
  questions?: (Partial<Omit<AiClarificationQuestion, 'options'>> & {
    options?: Partial<AiClarificationOption>[];
  })[];
}

/**
 * Keeps only what the stepper can show: questions with text and a labeled option, unique ids, and one recommended
 * option per question.
 */
export function sanitizeQuestions(raw: unknown): AiClarificationQuestion[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  const usedIds = new Set<string>();
  const questions: AiClarificationQuestion[] = [];

  for (const [index, entry] of raw.entries()) {
    const text = typeof entry?.question === 'string' ? entry.question.trim() : '';
    const options = sanitizeOptions(entry?.options);
    if (!text || options.length === 0) {
      continue;
    }

    const id = uniqueId(typeof entry.id === 'string' && entry.id.trim() ? entry.id.trim() : `question-${index + 1}`, index, usedIds);
    usedIds.add(id);

    questions.push({ id, question: text, options, allowCustom: entry.allowCustom !== false });
  }

  return questions;
}

// Suffixes from the question's position, counting up past any id already taken, including an earlier suffixed one.
function uniqueId(base: string, index: number, usedIds: Set<string>): string {
  let id = base;
  for (let suffix = index + 1; usedIds.has(id); suffix++) {
    id = `${base}-${suffix}`;
  }
  return id;
}

/**
 * Keeps only answers the stepper can show, such as those restored from history: entries with a question id and label.
 */
export function sanitizeAnswers(raw: unknown): AiClarificationAnswer[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  return raw.flatMap(entry => {
    if (typeof entry?.questionId !== 'string' || typeof entry.label !== 'string') {
      return [];
    }

    const { questionId, label, value, custom } = entry;
    return [{ questionId, label, value: typeof value === 'string' ? value : label, custom: custom === true }];
  });
}

function sanitizeOptions(raw: unknown): AiClarificationOption[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  let hasRecommended = false;
  const options: AiClarificationOption[] = [];

  for (const entry of raw) {
    const label = typeof entry?.label === 'string' ? entry.label.trim() : '';
    if (!label) {
      continue;
    }

    const recommended: boolean = entry.recommended === true && !hasRecommended;
    hasRecommended ||= recommended;
    options.push({
      label,
      value: typeof entry.value === 'string' && entry.value ? entry.value : label,
      recommended
    });
  }

  return options;
}
