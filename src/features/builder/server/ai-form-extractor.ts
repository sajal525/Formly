import zlib from "zlib";
import {
  AiDraftQuestion,
  aiDraftQuestionSchema,
} from "../schemas/ai-import-schema";
import {
  BuilderQuestionType,
  FormSettings,
  formSettingsSchema,
  QuestionAnswerKey,
  questionAnswerKeySchema,
} from "../schemas/builder-definition-schema";
import { findThemePreset } from "@/features/forms/themes/catalog";
import { ThemeOverrides, themeOverridesSchema } from "@/features/forms/themes/schema";

export interface ExtractionResult {
  questions: AiDraftQuestion[];
  detectedCount: number;
  suggestedTitle?: string;
  suggestedDescription?: string;
  themeKey?: string;
  themeOverrides?: ThemeOverrides;
  settings?: FormSettings;
}

/**
 * Extracts form questions from source text using LLM inference (if configured)
 * or a comprehensive intelligent parser.
 */
export async function extractQuestionsFromText(
  sourceText: string
): Promise<ExtractionResult> {
  const trimmed = sourceText.trim();
  if (!trimmed) {
    return { questions: [], detectedCount: 0 };
  }

  // Attempt external LLM extraction if an API key / gateway is configured
  const llmResult = await tryLlmExtraction(trimmed);
  if (llmResult && llmResult.questions.length > 0) {
    return llmResult;
  }

  // Fallback to intelligent semantic parser
  return parseQuestionsHeuristically(trimmed);
}

/**
 * Attempts extraction using OpenAI-compatible or Neon AI Gateway endpoint if configured.
 */
async function tryLlmExtraction(
  text: string
): Promise<ExtractionResult | null> {
  const apiKey =
    process.env.AI_GATEWAY_TOKEN ||
    process.env.NEON_AI_GATEWAY_KEY ||
    process.env.OPENAI_API_KEY;

  const baseUrl =
    process.env.AI_GATEWAY_URL ||
    process.env.OPENAI_BASE_URL ||
    (process.env.OPENAI_API_KEY ? "https://api.openai.com/v1" : null);

  if (!apiKey || !baseUrl) {
    return null;
  }

  try {
    const prompt = `You are a form analysis assistant. Extract structured form questions from the user's source text into a JSON object.
Supported question types are:
- SHORT_TEXT: Single line text (e.g. name, title, address)
- LONG_TEXT: Multi-line paragraph (e.g. feedback, bio, why, explanation)
- MULTIPLE_CHOICE: Single choice radio list
- CHECKBOX: Multi-select choices (e.g. "select all that apply")
- DROPDOWN: Dropdown select list
- RATING: Numeric rating scale (e.g. 1 to 5)
- EMAIL: Email address
- NUMBER: Numeric input (e.g. age, quantity, count)
- PHONE: Phone number
- DATE: Date picker

Return ONLY valid JSON matching this structure:
{
  "suggestedTitle": "Title if found",
  "suggestedDescription": "Description if found",
  "questions": [
    {
      "label": "Question text",
      "type": "SHORT_TEXT | LONG_TEXT | MULTIPLE_CHOICE | CHECKBOX | DROPDOWN | RATING | EMAIL | NUMBER | PHONE | DATE",
      "description": "Optional instructions or null",
      "required": true or false,
      "options": [{"label": "Choice 1"}, {"label": "Choice 2"}],
      "answerKey": {
        "mode": "exact",
        "points": 1,
        "correctOptionLabels": ["Choice 1"],
        "correctTextAnswers": []
      },
      "settings": {
        "placeholder": "Optional placeholder",
        "minRating": 1,
        "maxRating": 5
      }
    }
  ]
}
If the source marks a correct answer (e.g. "Answer: B", "[x]", "*", "Correct:", or an answer key section), include "answerKey" with the exact matching option label(s) in "correctOptionLabels" (or text answers in "correctTextAnswers") and points if specified. If no answer is indicated, omit "answerKey".

Source text to analyze:
${text.slice(0, 15000)}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    const response = await fetch(`${baseUrl.replace(/\/+$/, "")}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.AI_MODEL || "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content:
              "You are an expert form extractor. Respond with pure JSON only, no markdown backticks.",
          },
          { role: "user", content: prompt },
        ],
        temperature: 0.1,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) return null;

    // Clean markdown code fence if present
    const cleanJson = content
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();

    const parsed = JSON.parse(cleanJson);
    if (!Array.isArray(parsed.questions) || parsed.questions.length === 0) {
      return null;
    }

    const questions: AiDraftQuestion[] = [];
    for (let i = 0; i < parsed.questions.length; i++) {
      const q = parsed.questions[i];
      const validLabel = q.label?.trim() || `Question ${i + 1}`;
      const validOptions = Array.isArray(q.options)
        ? q.options.map((opt: any, optIdx: number) => ({
            id: `opt-${Date.now()}-${i}-${optIdx}`,
            label: typeof opt === "string" ? opt : opt.label || `Option ${optIdx + 1}`,
            value:
              typeof opt === "string"
                ? opt.toLowerCase().replace(/\s+/g, "_")
                : opt.value || opt.label?.toLowerCase().replace(/\s+/g, "_") || `option_${optIdx + 1}`,
          }))
        : undefined;

      // Map LLM answerKey (including correctOptionLabels -> exact option IDs)
      let answerKey: QuestionAnswerKey | undefined = undefined;
      if (q.answerKey && typeof q.answerKey === "object") {
        const ak = q.answerKey;
        const matchedIds: string[] = Array.isArray(ak.correctOptionIds)
          ? [...ak.correctOptionIds]
          : [];
        if (Array.isArray(ak.correctOptionLabels) && Array.isArray(validOptions)) {
          for (const lbl of ak.correctOptionLabels) {
            const cleanLbl = String(lbl).trim().toLowerCase();
            const found = validOptions.find(
              (o: any) =>
                o.label.trim().toLowerCase() === cleanLbl ||
                o.value.trim().toLowerCase() === cleanLbl
            );
            if (found && !matchedIds.includes(found.id)) {
              matchedIds.push(found.id);
            }
          }
        }
        const parsedAk = questionAnswerKeySchema.safeParse({
          mode: ak.mode === "any_accepted" ? "any_accepted" : "exact",
          points: typeof ak.points === "number" && ak.points >= 0 ? Math.round(ak.points) : 1,
          ...(matchedIds.length > 0 ? { correctOptionIds: matchedIds } : {}),
          ...(Array.isArray(ak.correctTextAnswers) && ak.correctTextAnswers.length > 0
            ? { correctTextAnswers: ak.correctTextAnswers.map((s: any) => String(s).trim()).filter(Boolean) }
            : {}),
          ...(ak.feedback ? { feedback: ak.feedback } : {}),
        });
        if (parsedAk.success) answerKey = parsedAk.data;
      }

      const validated = aiDraftQuestionSchema.safeParse({
        id: `draft-${Date.now()}-${i}`,
        label: validLabel,
        type: q.type || "SHORT_TEXT",
        description: q.description || null,
        required: Boolean(q.required),
        options: validOptions,
        settings: q.settings,
        ...(answerKey ? { answerKey } : {}),
      });

      if (validated.success) {
        questions.push(validated.data);
      }
    }

    return {
      questions,
      detectedCount: questions.length,
      suggestedTitle: parsed.suggestedTitle,
      suggestedDescription: parsed.suggestedDescription,
    };
  } catch {
    // If LLM call fails, gracefully fallback
    return null;
  }
}

/**
 * Intelligent semantic and rule-based parser that converts arbitrary questionnaire/survey
 * text into structured, typed Formly questions.
 */
export function parseQuestionsHeuristically(
  text: string
): ExtractionResult {
  const lines = text.split(/\r?\n/).map((l) => l.trimEnd());
  const questions: AiDraftQuestion[] = [];

  let suggestedTitle: string | undefined;
  let suggestedDescription: string | undefined;

  interface RawItem {
    rawHeader: string;
    descriptionLines: string[];
    options: string[];
    correctOptionIndices: number[];
    answerLine?: string;
    points?: number;
    forcedType?: BuilderQuestionType;
  }

  const items: RawItem[] = [];
  let currentItem: RawItem | null = null;

  // Patterns
  const titleHeaderRegex = /^#\s+(.+)$/;
  const sectionHeaderRegex = /^##+\s+(.+)$/;
  const numberedQuestionRegex =
    /^(?:(?:Q(?:uestion)?\s*(\d+)[:.]?)|(?:\[?(\d+)\]?[.)]))\s*(.+)$/i;
  const bulletQuestionRegex = /^[-*•]\s+(.+)$/;
  const optionRegex =
    /^(?:[-*•]|\([xX✓✔ ]?\)|\[[xX✓✔ ]?\]|[a-zA-Z]\)|[a-zA-Z]\.|\d+\))\s+(.+)$/;
  const answerLineRegex =
    /^(?:correct\s+)?(?:answer|ans|key)\s*[:=-]\s*(.+)$/i;
  const checkedMarkerRegex =
    /^(?:\[[xX✓✔]\]|\([xX✓✔]\))\s+/;
  const inlineCorrectSuffixRegex =
    /\s*(?:\(\s*(?:correct|answer|ans)\s*\)|\[\s*(?:correct|answer|ans)\s*\]|[✓✔]|\*)\s*$/i;
  const pointsRegex =
    /[\[(]\s*(\d+)\s*(?:pts?|points?|marks?)\s*[\])]/i;
  const promptIndicatorRegex =
    /\?|:|\b(name|email|phone|date|rate|select|choose|feedback|comments)\b/i;

  for (let idx = 0; idx < lines.length; idx++) {
    const rawLine = lines[idx];
    const line = rawLine.trim();

    if (!line) {
      continue;
    }

    // Check for top-level form title if not yet found
    if (!suggestedTitle && titleHeaderRegex.test(line)) {
      const match = line.match(titleHeaderRegex);
      if (match) {
        suggestedTitle = match[1].trim();
        continue;
      }
    }

    // Check if line is a markdown section header
    if (sectionHeaderRegex.test(line)) {
      const match = line.match(sectionHeaderRegex);
      if (match) {
        const headerText = match[1].trim();
        // If it looks like a question or form field, treat as new item
        if (
          promptIndicatorRegex.test(headerText) ||
          items.length > 0 ||
          suggestedTitle
        ) {
          if (currentItem) items.push(currentItem);
          currentItem = {
            rawHeader: headerText,
            descriptionLines: [],
            options: [],
            correctOptionIndices: [],
          };
          continue;
        } else if (!suggestedTitle) {
          suggestedTitle = headerText;
          continue;
        }
      }
    }

    // Check if line is a numbered question: "1. What is...", "Q2: Rate...", "[3] Enter your name"
    const numberedMatch = line.match(numberedQuestionRegex);
    if (numberedMatch) {
      if (currentItem) items.push(currentItem);
      const questionText = numberedMatch[3].trim();
      currentItem = {
        rawHeader: questionText,
        descriptionLines: [],
        options: [],
        correctOptionIndices: [],
      };
      continue;
    }

    // Check for explicit answer line (e.g. "Answer: B", "Ans: IaaS", "Correct Answer: a, c")
    const answerMatch = line.match(answerLineRegex);
    if (currentItem && answerMatch) {
      currentItem.answerLine = answerMatch[1].trim();
      continue;
    }

    // Check if line is an option for the current question
    // E.g.: "a) Yes", "[x] Option 1", "( ) Strongly Agree", "- Red *", "* Blue (correct)"
    const optionMatch = line.match(optionRegex);
    if (currentItem && optionMatch) {
      let candidateOption = optionMatch[1].trim();
      const isMarkedCorrect =
        checkedMarkerRegex.test(line) || inlineCorrectSuffixRegex.test(candidateOption);
      if (isMarkedCorrect) {
        candidateOption = candidateOption.replace(inlineCorrectSuffixRegex, "").trim();
      }
      // Ensure candidate doesn't end with a question mark (which would indicate a new bullet question)
      if (!candidateOption.endsWith("?") && candidateOption.length < 150) {
        if (isMarkedCorrect) {
          currentItem.correctOptionIndices.push(currentItem.options.length);
        }
        currentItem.options.push(candidateOption);
        continue;
      }
    }

    // Check if line is a bulleted question: "- What is your favorite color?"
    const bulletMatch = line.match(bulletQuestionRegex);
    if (bulletMatch && (line.endsWith("?") || !currentItem)) {
      if (currentItem) items.push(currentItem);
      currentItem = {
        rawHeader: bulletMatch[1].trim(),
        descriptionLines: [],
        options: [],
        correctOptionIndices: [],
      };
      continue;
    }

    // Check if line ends with '?' or ':' (e.g. "How did you hear about us?", "Full Name:")
    if (line.endsWith("?") || (line.endsWith(":") && line.length < 80)) {
      if (currentItem) items.push(currentItem);
      currentItem = {
        rawHeader: line,
        descriptionLines: [],
        options: [],
        correctOptionIndices: [],
      };
      continue;
    }

    // Check if line looks like a known standalone form field (e.g. "Full Name", "Company", "Email")
    if (isCommonFieldLabel(line)) {
      if (currentItem) items.push(currentItem);
      currentItem = {
        rawHeader: line,
        descriptionLines: [],
        options: [],
        correctOptionIndices: [],
      };
      continue;
    }

    // Otherwise, line is part of description or continuation
    if (currentItem) {
      if (line.toLowerCase().startsWith("options:") || line.toLowerCase().startsWith("choices:")) {
        // Parse inline choices e.g. "Options: Yes, No, Maybe"
        const inlineChoices = line
          .replace(/^(?:options|choices):\s*/i, "")
          .split(/[,;/]/)
          .map((c) => c.trim())
          .filter(Boolean);
        if (inlineChoices.length > 0) {
          currentItem.options.push(...inlineChoices);
          continue;
        }
      }
      currentItem.descriptionLines.push(line);
    } else {
      // If we haven't started an item yet, could be form description
      if (!suggestedDescription) {
        suggestedDescription = line;
      }
    }
  }

  if (currentItem) {
    items.push(currentItem);
  }

  // Convert raw items into validated AiDraftQuestion objects
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    let header = item.rawHeader.trim();

    // Check for required flag: e.g. "*", "(required)", "[required]", "mandatory"
    let isRequired = false;
    if (/\*$/.test(header) || /\(\s*required\s*\)/i.test(header) || /\[\s*required\s*\]/i.test(header)) {
      isRequired = true;
      header = header
        .replace(/\*$/, "")
        .replace(/\(\s*required\s*\)/gi, "")
        .replace(/\[\s*required\s*\]/gi, "")
        .trim();
    }

    // Extract optional points hint from header e.g. "(2 pts)", "[5 marks]"
    let detectedPoints: number | undefined = item.points;
    const ptsMatch = header.match(pointsRegex);
    if (ptsMatch) {
      detectedPoints = parseInt(ptsMatch[1], 10);
      header = header.replace(pointsRegex, "").trim();
    }

    // Remove trailing colon or leading numbering if left
    header = header.replace(/:$/, "").replace(/^\d+[.)]\s*/, "").trim();
    if (!header) {
      header = `Question ${i + 1}`;
    }

    // Determine type
    const lowerHeader = header.toLowerCase();
    const descriptionText = item.descriptionLines.join(" ").trim();
    const lowerDesc = descriptionText.toLowerCase();

    let type: BuilderQuestionType = "SHORT_TEXT";
    let needsAttention = false;
    let attentionReason: string | undefined;

    if (item.options.length > 0) {
      // Choice question
      const isMultiSelect =
        lowerHeader.includes("select all") ||
        lowerHeader.includes("choose all") ||
        lowerHeader.includes("check all") ||
        lowerHeader.includes("one or more") ||
        lowerHeader.includes("any of the following") ||
        lowerDesc.includes("select all") ||
        lowerDesc.includes("check all");

      const isDropdown =
        lowerHeader.includes("dropdown") ||
        lowerHeader.includes("select your state") ||
        lowerHeader.includes("country");

      if (isMultiSelect) {
        type = "CHECKBOX";
      } else if (isDropdown) {
        type = "DROPDOWN";
      } else {
        type = "MULTIPLE_CHOICE";
      }

      if (item.options.length < 2) {
        needsAttention = true;
        attentionReason = "Detected fewer than 2 choices. Please verify or add more options.";
      }
    } else {
      // Infer from text keywords
      if (
        lowerHeader.includes("email") ||
        lowerHeader.includes("e-mail")
      ) {
        type = "EMAIL";
      } else if (
        lowerHeader.includes("phone") ||
        lowerHeader.includes("mobile") ||
        lowerHeader.includes("telephone") ||
        lowerHeader.includes("cell")
      ) {
        type = "PHONE";
      } else if (
        lowerHeader.includes("date") ||
        lowerHeader.includes("birthday") ||
        lowerHeader.includes("birth date") ||
        lowerHeader.includes("start date") ||
        lowerHeader.includes("deadline")
      ) {
        type = "DATE";
      } else if (
        lowerHeader.includes("rate") ||
        lowerHeader.includes("rating") ||
        lowerHeader.includes("scale of") ||
        lowerHeader.includes("how satisfied") ||
        lowerHeader.includes("satisfaction") ||
        lowerHeader.includes("stars")
      ) {
        type = "RATING";
      } else if (
        lowerHeader.includes("age") ||
        lowerHeader.includes("how many") ||
        lowerHeader.includes("number of") ||
        lowerHeader.includes("years of experience") ||
        lowerHeader.includes("quantity") ||
        lowerHeader.includes("salary") ||
        lowerHeader.includes("budget")
      ) {
        type = "NUMBER";
      } else if (
        lowerHeader.includes("why") ||
        lowerHeader.includes("describe") ||
        lowerHeader.includes("explain") ||
        lowerHeader.includes("feedback") ||
        lowerHeader.includes("comments") ||
        lowerHeader.includes("tell us") ||
        lowerHeader.includes("in your own words") ||
        lowerHeader.includes("message") ||
        lowerHeader.includes("bio") ||
        lowerHeader.includes("details")
      ) {
        type = "LONG_TEXT";
      } else {
        type = "SHORT_TEXT";
      }
    }

    // Build options
    let formattedOptions = undefined;
    if (["MULTIPLE_CHOICE", "CHECKBOX", "DROPDOWN"].includes(type)) {
      formattedOptions = item.options.map((opt, optIdx) => ({
        id: `opt-${Date.now()}-${i}-${optIdx}`,
        label: opt,
        value: opt.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || `option_${optIdx + 1}`,
      }));
    }

    // Settings
    let settings = undefined;
    if (type === "RATING") {
      let maxRating = 5;
      if (lowerHeader.includes("10") || lowerDesc.includes("10")) {
        maxRating = 10;
      }
      settings = { minRating: 1, maxRating };
    } else if (type === "SHORT_TEXT") {
      settings = { placeholder: "Short answer text" };
    } else if (type === "LONG_TEXT") {
      settings = { placeholder: "Long answer text" };
    }

    // Resolve answerKey from marked options (`[x]`, `(correct)`, `*`) or explicit `Answer:` line
    let answerKey: QuestionAnswerKey | undefined = undefined;
    if (formattedOptions && formattedOptions.length > 0) {
      const matchedOptIds = new Set<string>();
      for (const idxVal of item.correctOptionIndices) {
        if (formattedOptions[idxVal]) {
          matchedOptIds.add(formattedOptions[idxVal].id);
        }
      }
      if (item.answerLine) {
        const parts = item.answerLine
          .split(/[,;]|\band\b/i)
          .map((p) => p.trim())
          .filter(Boolean);
        for (const part of parts) {
          const clean = part.replace(/[.)]$/, "").trim();
          // Match single letter A-Z -> option index
          if (/^[a-zA-Z]$/.test(clean)) {
            const letterIdx = clean.toUpperCase().charCodeAt(0) - 65;
            if (formattedOptions[letterIdx]) {
              matchedOptIds.add(formattedOptions[letterIdx].id);
              continue;
            }
          }
          // Match 1-based number -> option index
          if (/^\d+$/.test(clean)) {
            const numIdx = parseInt(clean, 10) - 1;
            if (formattedOptions[numIdx]) {
              matchedOptIds.add(formattedOptions[numIdx].id);
              continue;
            }
          }
          // Match exact or substring option label
          const lowerPart = part.toLowerCase();
          const byLabel =
            formattedOptions.find((o) => o.label.toLowerCase() === lowerPart) ||
            formattedOptions.find((o) => o.label.toLowerCase().includes(lowerPart));
          if (byLabel) matchedOptIds.add(byLabel.id);
        }
      }
      if (matchedOptIds.size > 0) {
        answerKey = {
          mode: "exact",
          points: detectedPoints && detectedPoints >= 0 ? detectedPoints : 1,
          correctOptionIds: Array.from(matchedOptIds),
        };
      }
    } else if (item.answerLine) {
      const isAny = /^any(?:\s+answer)?(?:\s+accepted)?$/i.test(item.answerLine.trim());
      answerKey = isAny
        ? {
            mode: "any_accepted",
            points: detectedPoints && detectedPoints >= 0 ? detectedPoints : 1,
          }
        : {
            mode: "exact",
            points: detectedPoints && detectedPoints >= 0 ? detectedPoints : 1,
            correctTextAnswers: item.answerLine
              .split(/\s*\|\s*|,\s*(?=[A-Z0-9])/)
              .map((s) => s.trim())
              .filter(Boolean),
          };
    }

    questions.push({
      id: `draft-${Date.now()}-${i}`,
      label: header,
      type,
      description: descriptionText.length > 0 ? descriptionText : null,
      required: isRequired,
      options: formattedOptions,
      settings,
      ...(answerKey ? { answerKey } : {}),
      needsAttention,
      attentionReason,
    });
  }

  return {
    questions,
    detectedCount: questions.length,
    suggestedTitle,
    suggestedDescription,
  };
}

function isCommonFieldLabel(line: string): boolean {
  const common = [
    "full name",
    "first name",
    "last name",
    "name",
    "email",
    "email address",
    "phone",
    "phone number",
    "mobile number",
    "company",
    "organization",
    "job title",
    "department",
    "address",
    "street address",
    "city",
    "state",
    "zip code",
    "postal code",
    "country",
    "date of birth",
    "website",
    "linkedin profile",
    "comments",
    "feedback",
    "additional notes",
  ];
  return common.includes(line.toLowerCase().replace(/[:*]/g, "").trim());
}

/**
 * Parses native Formly JSON structure (from .formly or .json files).
 */
export function parseFormlyJson(jsonString: string): ExtractionResult | null {
  try {
    const raw = JSON.parse(jsonString);
    if (!raw || typeof raw !== "object") return null;

    // Strip _ai_instructions so it is never propagated or validated against BuilderFormDefinition
    const { _ai_instructions: _ignoredInstructions, ...data } = raw as Record<string, any>;

    const rawQuestions = Array.isArray(data.questions)
      ? data.questions
      : Array.isArray(data.blocks)
      ? data.blocks
          .filter((b: any) => b.kind === "question" && b.question)
          .map((b: any) => b.question)
      : null;

    if (!rawQuestions || rawQuestions.length === 0) {
      return null;
    }

    const questions: AiDraftQuestion[] = [];
    for (let i = 0; i < rawQuestions.length; i++) {
      const q = rawQuestions[i];
      const validLabel = q.label?.trim() || `Question ${i + 1}`;
      const validOptions = Array.isArray(q.options)
        ? q.options.map((opt: any, optIdx: number) => ({
            id: opt.id || `opt-${Date.now()}-${i}-${optIdx}`,
            label: typeof opt === "string" ? opt : opt.label || `Option ${optIdx + 1}`,
            value:
              typeof opt === "string"
                ? opt.toLowerCase().replace(/\s+/g, "_")
                : opt.value || opt.label?.toLowerCase().replace(/\s+/g, "_") || `option_${optIdx + 1}`,
          }))
        : undefined;

      // Resolve answerKey from standard q.answerKey OR common AI aliases (correctOptionLabels, correctAnswer, answer, etc.)
      let resolvedAnswerKey: QuestionAnswerKey | undefined = undefined;
      const rawAk = q.answerKey && typeof q.answerKey === "object" ? q.answerKey : null;
      const candidatePoints =
        typeof rawAk?.points === "number" && rawAk.points >= 0
          ? Math.round(rawAk.points)
          : typeof q.points === "number" && q.points >= 0
            ? Math.round(q.points)
            : typeof q.marks === "number" && q.marks >= 0
              ? Math.round(q.marks)
              : 1;

      const candidateMode =
        rawAk?.mode === "any_accepted" ? "any_accepted" : "exact";

      const isChoiceQ = Array.isArray(validOptions) && validOptions.length > 0;
      const resolvedOptIds = new Set<string>();
      const rawIdList = [
        ...(Array.isArray(rawAk?.correctOptionIds) ? rawAk.correctOptionIds : []),
        ...(Array.isArray(q.correctOptionIds) ? q.correctOptionIds : []),
        ...(typeof q.correctOptionId === "string" ? [q.correctOptionId] : []),
      ];
      const rawLabelList = [
        ...(Array.isArray(rawAk?.correctOptionLabels) ? rawAk.correctOptionLabels : []),
        ...(Array.isArray(q.correctOptionLabels) ? q.correctOptionLabels : []),
        ...(Array.isArray(rawAk?.correctAnswers) ? rawAk.correctAnswers : []),
        ...(Array.isArray(q.correctAnswers) ? q.correctAnswers : []),
        ...(typeof rawAk?.correctAnswer === "string" ? [rawAk.correctAnswer] : []),
        ...(typeof q.correctAnswer === "string" ? [q.correctAnswer] : []),
        ...(typeof q.answer === "string" ? [q.answer] : []),
        ...(typeof q.correct === "string" ? [q.correct] : []),
      ];

      if (isChoiceQ) {
        for (const idVal of rawIdList) {
          const s = String(idVal).trim();
          const matchById = validOptions.find((o: any) => o.id === s || o.value === s);
          if (matchById) resolvedOptIds.add(matchById.id);
        }
        for (const lblVal of rawLabelList) {
          const s = String(lblVal).trim();
          const lower = s.toLowerCase();
          // Single letter A-Z -> index
          if (/^[a-zA-Z]$/.test(s)) {
            const idx = s.toUpperCase().charCodeAt(0) - 65;
            if (validOptions[idx]) {
              resolvedOptIds.add(validOptions[idx].id);
              continue;
            }
          }
          // 1-based number -> index
          if (/^\d+$/.test(s)) {
            const idx = parseInt(s, 10) - 1;
            if (validOptions[idx]) {
              resolvedOptIds.add(validOptions[idx].id);
              continue;
            }
          }
          const byMatch =
            validOptions.find((o: any) => o.id === s) ||
            validOptions.find((o: any) => o.value.toLowerCase() === lower) ||
            validOptions.find((o: any) => o.label.toLowerCase() === lower) ||
            validOptions.find((o: any) => o.label.toLowerCase().includes(lower));
          if (byMatch) resolvedOptIds.add(byMatch.id);
        }
      }

      if (rawAk || resolvedOptIds.size > 0 || rawLabelList.length > 0) {
        const textAnswers = [
          ...(Array.isArray(rawAk?.correctTextAnswers) ? rawAk.correctTextAnswers : []),
          ...(!isChoiceQ ? rawLabelList : []),
        ]
          .map((s: any) => String(s).trim())
          .filter(Boolean);

        const parsedAk = questionAnswerKeySchema.safeParse({
          mode: candidateMode,
          points: candidatePoints,
          ...(resolvedOptIds.size > 0 ? { correctOptionIds: Array.from(resolvedOptIds) } : {}),
          ...(textAnswers.length > 0 ? { correctTextAnswers: textAnswers } : {}),
          ...(rawAk?.feedback ? { feedback: rawAk.feedback } : {}),
        });
        if (parsedAk.success) {
          resolvedAnswerKey = parsedAk.data;
        }
      }

      const validated = aiDraftQuestionSchema.safeParse({
        id: q.id || `draft-${Date.now()}-${i}`,
        label: validLabel,
        type: q.type || "SHORT_TEXT",
        description: q.description || null,
        required: Boolean(q.required),
        options: validOptions,
        settings: q.settings,
        ...(resolvedAnswerKey ? { answerKey: resolvedAnswerKey } : {}),
      });

      if (validated.success) {
        questions.push(validated.data);
      }
    }

    if (questions.length === 0) return null;

    // Extract optional themeKey / themeOverrides / settings when valid
    const themeKey =
      typeof data.themeKey === "string" && data.themeKey.trim().length > 0
        ? findThemePreset(data.themeKey).id
        : undefined;

    const parsedOverrides = data.themeOverrides
      ? themeOverridesSchema.safeParse(data.themeOverrides)
      : null;
    const themeOverrides = parsedOverrides?.success ? parsedOverrides.data : undefined;

    const parsedSettings = data.settings
      ? formSettingsSchema.safeParse(data.settings)
      : null;
    const settings = parsedSettings?.success ? parsedSettings.data : undefined;

    return {
      questions,
      detectedCount: questions.length,
      suggestedTitle: data.title,
      suggestedDescription: data.description,
      ...(themeKey ? { themeKey } : {}),
      ...(themeOverrides ? { themeOverrides } : {}),
      ...(settings ? { settings } : {}),
    };
  } catch {
    return null;
  }
}

/**
 * Extracts plain text from a supported file buffer (.docx, .pdf, .txt, .formly, .tex).
 */
export function extractTextFromBuffer(buffer: Buffer, filename: string): string {
  const lower = filename.toLowerCase();

  // If plain text, markdown, tex, formly
  if (
    lower.endsWith(".txt") ||
    lower.endsWith(".formly") ||
    lower.endsWith(".tex") ||
    lower.endsWith(".md") ||
    lower.endsWith(".json") ||
    lower.endsWith(".csv")
  ) {
    return buffer.toString("utf-8");
  }

  // If .docx (OpenXML zip)
  if (lower.endsWith(".docx")) {
    try {
      let offset = 0;
      while (offset < buffer.length - 30) {
        if (
          buffer[offset] === 0x50 &&
          buffer[offset + 1] === 0x4b &&
          buffer[offset + 2] === 0x03 &&
          buffer[offset + 3] === 0x04
        ) {
          const compMethod = buffer.readUInt16LE(offset + 8);
          const compSize = buffer.readUInt32LE(offset + 18);
          const nameLen = buffer.readUInt16LE(offset + 26);
          const extraLen = buffer.readUInt16LE(offset + 28);
          const entryName = buffer
            .subarray(offset + 30, offset + 30 + nameLen)
            .toString("utf-8");

          const dataStart = offset + 30 + nameLen + extraLen;
          if (entryName === "word/document.xml") {
            const fileData = buffer.subarray(dataStart, dataStart + compSize);
            const uncompressed =
              compMethod === 8 ? zlib.inflateRawSync(fileData) : fileData;
            const xml = uncompressed.toString("utf-8");

            const textWithParagraphs = xml
              .replace(/<\/w:p>/gi, "\n")
              .replace(/<w:br[^>]*\/>/gi, "\n")
              .replace(/<[^>]+>/g, " ")
              .replace(/&amp;/g, "&")
              .replace(/&lt;/g, "<")
              .replace(/&gt;/g, ">")
              .replace(/&quot;/g, '"')
              .replace(/&apos;/g, "'")
              .replace(/[ \t]+/g, " ");

            return textWithParagraphs;
          }
          offset = dataStart + compSize;
        } else {
          offset++;
        }
      }
    } catch {
      // Fallback: extract string tokens
    }

    const rawStrings = buffer.toString("latin1");
    const matches = rawStrings.match(/<w:t[^>]*>([^<]+)<\/w:t>/g);
    if (matches && matches.length > 0) {
      return matches.map((m) => m.replace(/<[^>]+>/g, "")).join(" ");
    }
  }

  // If .pdf
  if (lower.endsWith(".pdf")) {
    try {
      const pdfString = buffer.toString("latin1");
      const textPieces: string[] = [];

      const tjMatches = pdfString.match(/\(([^()]{1,200})\)\s*Tj/gi);
      if (tjMatches) {
        for (const match of tjMatches) {
          const inner = match.replace(/^\(/, "").replace(/\)\s*Tj$/i, "").trim();
          if (inner && inner.length > 1) {
            textPieces.push(inner);
          }
        }
      }

      const bracketMatches = pdfString.match(/\[([^\]]{2,500})\]\s*TJ/gi);
      if (bracketMatches) {
        for (const match of bracketMatches) {
          const strings = match.match(/\(([^()]+)\)/g);
          if (strings) {
            textPieces.push(strings.map((s) => s.slice(1, -1)).join(""));
          }
        }
      }

      if (textPieces.length > 0) {
        return textPieces.join("\n");
      }
    } catch {
      // Fallback to plain string extraction
    }
  }

  return buffer.toString("utf-8");
}

/**
 * High-level extractor that parses any supported file buffer.
 */
export async function extractQuestionsFromFile(
  buffer: Buffer,
  filename: string
): Promise<ExtractionResult> {
  const lower = filename.toLowerCase();

  if (lower.endsWith(".formly") || lower.endsWith(".json")) {
    const rawText = buffer.toString("utf-8");
    const nativeResult = parseFormlyJson(rawText);
    if (nativeResult && nativeResult.questions.length > 0) {
      return nativeResult;
    }
  }

  const text = extractTextFromBuffer(buffer, filename);
  return extractQuestionsFromText(text);
}
