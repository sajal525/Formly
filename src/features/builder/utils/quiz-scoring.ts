import { BuilderQuestion } from "../schemas/builder-definition-schema";

export interface QuestionScoreResult {
  earned: number;
  possible: number;
  isCorrect: boolean | null;
}

export interface SubmissionScoreResult {
  totalEarned: number;
  totalPossible: number;
  percentage: number;
  breakdown: Record<string, QuestionScoreResult>;
}

/**
 * Sums total possible points across all questions with an answerKey configured.
 */
export function calculateTotalPossiblePoints(questions: BuilderQuestion[]): number {
  return questions.reduce((sum, q) => {
    const pts = q.answerKey?.points ?? 0;
    return sum + (Number.isFinite(pts) && pts > 0 ? pts : 0);
  }, 0);
}

function isNonEmptyAnswer(answer: unknown): boolean {
  if (answer === null || answer === undefined) return false;
  if (typeof answer === "string") return answer.trim().length > 0;
  if (Array.isArray(answer)) return answer.length > 0;
  if (typeof answer === "object") return Object.keys(answer as Record<string, unknown>).length > 0;
  return true;
}

/**
 * Grades a single question response against its answerKey.
 */
export function scoreQuestion(
  question: BuilderQuestion,
  answer: unknown
): QuestionScoreResult {
  const key = question.answerKey;
  if (!key || key.points <= 0) {
    return { earned: 0, possible: 0, isCorrect: null };
  }

  const possible = key.points;

  if (key.mode === "any_accepted") {
    const correct = isNonEmptyAnswer(answer);
    return { earned: correct ? possible : 0, possible, isCorrect: correct };
  }

  // Exact answer mode
  if (
    question.type === "MULTIPLE_CHOICE" ||
    question.type === "DROPDOWN"
  ) {
    const correctIds = key.correctOptionIds || [];
    if (correctIds.length === 0) return { earned: 0, possible, isCorrect: null };
    const matched = typeof answer === "string" && correctIds.includes(answer);
    return { earned: matched ? possible : 0, possible, isCorrect: matched };
  }

  if (question.type === "CHECKBOX") {
    const correctIds = [...new Set(key.correctOptionIds || [])].sort();
    if (correctIds.length === 0) return { earned: 0, possible, isCorrect: null };
    const submitted = Array.isArray(answer)
      ? [...new Set(answer.filter((v): v is string => typeof v === "string"))].sort()
      : [];
    const matched =
      submitted.length === correctIds.length &&
      submitted.every((val, idx) => val === correctIds[idx]);
    return { earned: matched ? possible : 0, possible, isCorrect: matched };
  }

  // Text-based exact match (case-insensitive trimmed)
  const acceptedTexts = (key.correctTextAnswers || [])
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  if (acceptedTexts.length === 0) return { earned: 0, possible, isCorrect: null };

  const submittedText =
    typeof answer === "string"
      ? answer.trim().toLowerCase()
      : typeof answer === "number"
        ? String(answer).trim().toLowerCase()
        : "";
  const matched = Boolean(submittedText) && acceptedTexts.includes(submittedText);
  return { earned: matched ? possible : 0, possible, isCorrect: matched };
}

/**
 * Grades an entire form submission against all question answerKeys.
 */
export function scoreSubmission(
  questions: BuilderQuestion[],
  answers: Record<string, unknown>
): SubmissionScoreResult {
  let totalEarned = 0;
  let totalPossible = 0;
  const breakdown: Record<string, QuestionScoreResult> = {};

  for (const q of questions) {
    const res = scoreQuestion(q, answers[q.id]);
    breakdown[q.id] = res;
    totalEarned += res.earned;
    totalPossible += res.possible;
  }

  const percentage =
    totalPossible > 0 ? Math.round((totalEarned / totalPossible) * 100) : 0;

  return { totalEarned, totalPossible, percentage, breakdown };
}
