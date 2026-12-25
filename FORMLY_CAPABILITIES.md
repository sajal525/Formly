# FORMLY_CAPABILITIES.md

> Strictly derived from the actual TypeScript types, Zod schemas, theme catalog, and importer/API code in this repository. No invented fields or planned features are included.

---

## 1. Form-Level Metadata & Layout

### Creation Payload (`POST /api/v1/forms` — `src/features/forms/schemas/create-form-schema.ts`)
| Key | Type | Required | Constraints / Default |
| :--- | :--- | :---: | :--- |
| `title` | `string` | No | Trimmed, max `120` chars. Empty/omitted transforms to `"Untitled form"`. |
| `description` | `string \| null` | No | Trimmed, max `500` chars. |
| `themeKey` | `string` | No | Trimmed, max `64` chars. Resolved via `findThemePreset()` (fallback: `userSettings.defaultThemeId` → `"soft-lavender"`). |
| `clientRequestId` | `string` | No | Trimmed, `8`–`128` chars. Stored in `Form.clientRequestId` (`@unique`) for idempotent create (`201` new / `200` deduplicated). |

### Top-Level Form Definition (`BuilderFormDefinition` — `src/features/builder/schemas/builder-definition-schema.ts`)
| Key | Type | Required | Default | Notes |
| :--- | :--- | :---: | :--- | :--- |
| `schemaVersion` | `1` (literal) | Yes | `1` | Schema version marker. |
| `title` | `string` | Yes | `"Untitled form"` | Form heading. |
| `description` | `string \| null` | No | `undefined` | Optional subtitle/instructions. |
| `coverImage` | `BuilderCoverImage \| null` | No | `undefined` | See shape below. |
| `themeKey` | `string` | Yes | `"soft-lavender"` | Also mirrored to `Form.themeKey` DB column on create/save/publish. |
| `themeOverrides` | `ThemeOverrides` | No | `undefined` | See Section 3. |
| `settings` | `FormSettings` | Yes | `{}` (all defaults applied) | See Section 4. |
| `blocks` | `BuilderContentBlock[]` | No | `undefined` | Canonical ordered mix of `"question"` and `"image"` blocks (`ensureDefinitionBlocks` falls back to `questions` if absent). |
| `questions` | `BuilderQuestion[]` | Yes | `[]` | Kept synchronized with question blocks via `syncBlocksAndQuestions()`. |

> **Not present in schema:** Multi-page `sections`/`pages` arrays, `quiz` configuration, `publishedAt`, `closesAt`, and `neverPublished` do **not** exist in `BuilderFormDefinition` or `prisma/schema.prisma`.

### Cover Image Shape (`BuilderCoverImage`)
| Key | Type | Required | Default |
| :--- | :--- | :---: | :--- |
| `assetId` | `string` | Yes | — |
| `originalAssetId` | `string` | No | — |
| `altText` | `string` | Yes | `""` |
| `transform` | `ImageTransform` | Yes | `{ rotation: 0 }` |

### Image Transform Shape (`ImageTransform` & `ImageCrop`)
| Key | Type | Required | Default |
| :--- | :--- | :---: | :--- |
| `rotation` | `number` | Yes | `0` |
| `fineAngle` | `number` | No | — |
| `zoom` | `number` | No | — |
| `panX` | `number` | No | — |
| `panY` | `number` | No | — |
| `aspectPreset` | `string` | No | — |
| `crop` | `{ x: number, y: number, width: number, height: number, aspectRatio?: number }` | No | `x:0, y:0, width:100, height:100` |
| `flipHorizontal` | `boolean` | No | — |
| `flipVertical` | `boolean` | No | — |

### Draft Autosave Request (`saveDraftRequestSchema` — `PATCH /api/v1/forms/[formId]/draft`)
| Key | Type | Required | Notes |
| :--- | :--- | :---: | :--- |
| `expectedRevision` | `number` (int `≥ 0`) | No | Optimistic concurrency token matched against `Form.draftRevision` (`409` on conflict). |
| `definition` | `BuilderFormDefinition` | Yes | Full form definition JSON. |

---

## 2. Every Supported Question & Block Type

### Content Block Union (`BuilderContentBlock`)
Discriminated on `kind`:
1. **`kind: "question"`** (`BuilderQuestionBlock`): `{ id: string, kind: "question", question: BuilderQuestion }`
2. **`kind: "image"`** (`BuilderImageBlock`):
   | Key | Type | Required | Default |
   | :--- | :--- | :---: | :--- |
   | `id` | `string` | Yes | — |
   | `kind` | `"image"` | Yes | `"image"` |
   | `assetId` | `string` | Yes | — |
   | `altText` | `string` | Yes | `""` |
   | `displaySize` | `"small" \| "medium" \| "large" \| "full"` | Yes | `"medium"` |
   | `alignment` | `"left" \| "center" \| "right"` | Yes | `"center"` |
   | `transform` | `ImageTransform` | Yes | `{ rotation: 0 }` |
   | `naturalWidth` | `number` | No | — |
   | `naturalHeight` | `number` | No | — |
   | `fileName` | `string` | No | — |

### Question Base Shape (`BuilderQuestion`)
| Key | Type | Required | Default |
| :--- | :--- | :---: | :--- |
| `id` | `string` | Yes | — |
| `type` | `BuilderQuestionType` | Yes | — |
| `label` | `string` | Yes | `"Untitled question"` |
| `description` | `string \| null` | No | — |
| `required` | `boolean` | Yes | `false` |
| `options` | `Array<{ id: string, label: string, value: string }>` | No | Used by choice types |
| `settings` | `QuestionSettings` | No | See below |
| `responseListColumn` | `boolean` | No | Optional column toggle |

### `BuilderQuestionType` Enum Values (13 total)

#### Grouped in the Editor Dropdown (`QUESTION_TYPE_GROUPS` — `src/features/builder/components/question-type-selector.tsx`)
| Group | Enum `type` | UI Label |
| :--- | :--- | :--- |
| Text & Q&A Inputs | `SHORT_TEXT` | Short answer |
| Text & Q&A Inputs | `LONG_TEXT` | Paragraph |
| Choice & Selection (MCQ) | `MULTIPLE_CHOICE` | Multiple choice |
| Choice & Selection (MCQ) | `CHECKBOX` | Checkboxes |
| Choice & Selection (MCQ) | `DROPDOWN` | Dropdown |
| Scales, Ratings & Grids | `LINEAR_SCALE` | Linear scale |
| Scales, Ratings & Grids | `RATING` | Rating |
| Scales, Ratings & Grids | `MULTIPLE_CHOICE_GRID` | Multiple choice grid |
| Scales, Ratings & Grids | `CHECKBOX_GRID` | Checkbox grid |

#### Legacy / Backward-Compatible Enum Values (still valid in Zod & existing forms)
- `EMAIL` (Email)
- `NUMBER` (Number)
- `PHONE` (Phone)
- `DATE` (Date)

### All `QuestionSettings` Properties (`questionSettingsSchema`)
Every property in `questionSettingsSchema` is optional:

| Key | Type | Default (in Zod) | Used By |
| :--- | :--- | :--- | :--- |
| `placeholder` | `string` | — | `SHORT_TEXT`, `LONG_TEXT`, `EMAIL`, `PHONE`, `NUMBER`, `DROPDOWN` |
| `minLength` | `number` (int `≥ 0`) | — | Text types |
| `maxLength` | `number` (int `≥ 1`) | — | Text types |
| `pattern` | `string` | — | Text types (regex) |
| `customErrorMessage` | `string` | — | Text types |
| `allowOther` | `boolean` | — | `MULTIPLE_CHOICE`, `CHECKBOX` |
| `shuffleOptions` | `boolean` | — | `MULTIPLE_CHOICE`, `CHECKBOX`, `DROPDOWN` |
| `minSelect` | `number` (int `≥ 0`) | — | `CHECKBOX` |
| `maxSelect` | `number` (int `≥ 1`) | — | `CHECKBOX` |
| `goToSection` | `Record<string, string>` | — | Schema-supported map for option → section ID (no multi-section UI exists yet) |
| `min` | `number` (int `0`–`1`) | — (editor seeds `1`) | `LINEAR_SCALE` |
| `max` | `number` (int `2`–`10`) | — (editor seeds `5`) | `LINEAR_SCALE` |
| `minLabel` | `string` | — (editor seeds `""`) | `LINEAR_SCALE` |
| `maxLabel` | `string` | — (editor seeds `""`) | `LINEAR_SCALE` |
| `minRating` | `number` (int `≥ 1`) | `1` | `RATING` |
| `maxRating` | `number` (int `3`–`10`) | `5` | `RATING` |
| `icon` | `"star" \| "heart" \| "thumbs_up"` | — (editor seeds `"star"`) | `RATING` |
| `rows` | `QuestionOption[]` | — (editor seeds 2 rows) | `MULTIPLE_CHOICE_GRID`, `CHECKBOX_GRID` |
| `columns` | `QuestionOption[]` | — (editor seeds 3 cols) | `MULTIPLE_CHOICE_GRID`, `CHECKBOX_GRID` |
| `limitOnePerColumn` | `boolean` | — | `MULTIPLE_CHOICE_GRID` |
| `requireResponseInEachRow` | `boolean` | — | `MULTIPLE_CHOICE_GRID`, `CHECKBOX_GRID` |

> **Editor state preservation on type switch (`handleTypeChange` in `question-card.tsx`):**
> - Switching among `MULTIPLE_CHOICE`, `CHECKBOX`, `DROPDOWN` preserves `options`.
> - Switching between `MULTIPLE_CHOICE_GRID` and `CHECKBOX_GRID` preserves `rows` and `columns`.
> - Switching between `SHORT_TEXT` and `LONG_TEXT` preserves `label`, `description`, and `placeholder`.

---

## 3. Theme & Appearance Options

### Active Theme Catalog (`FORMLY_THEME_CATALOG` — `src/features/forms/themes/catalog.ts`)
| `id` | `name` | `category` | `isDark` | `accentColor` | `solidBgColor` | `previewColors` | `badgeLabel` |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| `soft-lavender` | Minimal | `Minimal` | `false` (omitted) | `#7C3AED` | `#F5F3FF` | `#7C3AED`, `#C4B5FD`, `#F5F3FF` | — |
| `classic-royal` | Classic Royal | `Professional` | `true` | `#D97706` | `#0F172A` | `#D97706`, `#F59E0B`, `#1E1B4B` | — |
| `tech` | Tech | `Dark` | `true` | `#06B6D4` | `#030712` | `#06B6D4`, `#67E8F9`, `#082F49` | — |
| `gen-z` | Gen-Z | `Fun` | `false` | `#111118` | `#F4FA00` | `#F4FA00`, `#111118`, `#A88BFA`, `#FF7A6B` | `Drop` |
| `vintage` | Vintage | `Minimal` | `false` | `#C84B50` | `#DFCCA8` | `#DFCCA8`, `#FCF6F0`, `#6F9CD0`, `#C84B50` | `Retro` |
| `cartoon` | Cartoon Broadcast | `Fun` | `false` | `#00AEEF` | `#101426` | `#101426`, `#00AEEF`, `#FFD400`, `#FF3B7F` | `Toon` |
| `tech-green-dark` | NVIDIA | `Dark` | `true` | `#76B900` | `#0A0A0A` | `#0A0A0A`, `#141414`, `#2A2A2A`, `#76B900` | `Dev` |
| `atelier-couture-dark` | Dior | `Dark` | `true` | `#C8B28A` | `#070707` | `#070707`, `#111111`, `#C8B28A`, `#F7F0EA` | `Luxury` |
| `deep-space-mission` | Space | `Dark` | `true` | `#E03C31` | `#0B0D10` | `#0B0D10`, `#12161C`, `#C8A96E`, `#E03C31` | `Mission` |
| `nothing` | Nothing | `Minimal` | `false` | `#DC2626` | `#FAFAFA` | `#DC2626`, `#9CA3AF`, `#FFFFFF` | `Tech` |

- **Legacy preserved preset:** `party-event` (`LEGACY_PARTY_EVENT_PRESET`, accent `#F43F5E`, `category: "Event"`).
- **Backward-compatibility aliases in `findThemePreset()`:** `retro-90s-vintage`/`retro-90s` → `vintage`; `nvidia`/`tech-green` → `tech-green-dark`; `dior`/`atelier-couture`/`couture` → `atelier-couture-dark`; `space`/`orbital`/`deep-space`/`deep-space-orbital`/`mission`/`great-mission` → `deep-space-mission`; `cartoon-broadcast`/`toon` → `cartoon`; `genz-streetwear`/`streetwear`/`genz` → `gen-z`; `minimal`/`education-soft`/`feedback-mint`/`business-emerald` → `soft-lavender`; `survey-purple` → `gen-z`; `business-amber` → `classic-royal`. Unknown keys fall back to `soft-lavender`.

### Theme Overrides (`ThemeOverrides` — `src/features/forms/themes/schema.ts`)
| Key | Type / Allowed Values | Default |
| :--- | :--- | :--- |
| `primaryColorKey` | `"violet" \| "blue" \| "cyan" \| "pink" \| "red" \| "orange" \| "green" \| "emerald" \| "slate"` | — |
| `fontPairKey` | `"sans" \| "clean" \| "serif" \| "mono" \| "rounded"` | — |
| `fontSize` | `"compact" \| "normal" \| "large"` | `"normal"` |
| `background` | `{ mode: "solid" \| "gradient" \| "image", presetKey?: string (max 50) }` | `mode: "gradient"` |
| `cardStyle` | `"default" \| "glass" \| "outlined"` | `"default"` |
| `header` | `{ layout: "left" \| "centered", height: "compact" \| "medium" \| "spacious" }` | `layout: "left", height: "medium"` |

### Primary Color Swatches (`PRIMARY_COLOR_SWATCHES` — `src/features/forms/themes/tokens.ts`)
`violet` (`#7C3AED`), `blue` (`#2563EB`), `cyan` (`#0891B2`), `pink` (`#DB2777`), `red` (`#DC2626`), `orange` (`#EA580C`), `green` (`#16A34A`), `emerald` (`#059669`), `slate` (`#475569`).

---

## 4. Form Settings (`formSettingsSchema` — `src/features/builder/schemas/builder-definition-schema.ts`)

| JSON Key | Type | Default |
| :--- | :--- | :--- |
| `category` | `"Education" \| "Feedback" \| "Registration" \| "Business" \| "Event" \| "Survey" \| "Other"` | `"Education"` |
| `defaultLanguage` | `"English" \| "Spanish" \| "French" \| "German" \| "Hindi" \| "Japanese" \| "Other"` | `"English"` |
| `accessType` | `"public" \| "organization" \| "password"` | `"public"` |
| `passwordRequired` | `boolean` | `false` |
| `accessPassword` | `string` (max `100`, optional) | — |
| `organizationDomain` | `string` (max `100`, optional) | — |
| `acceptingResponses` | `boolean` | `true` |
| `closedMessage` | `string` | `"This form is no longer accepting responses."` |
| `collectEmailAddresses` | `boolean` | `false` |
| `limitOneResponse` | `boolean` | `false` |
| `allowMultipleSubmissions` | `boolean` | `true` |
| `setResponseLimit` | `boolean` | `false` |
| `responseLimit` | `number` (int `≥ 1`, optional) | `100` |
| `showProgressIndicator` | `boolean` | `true` |
| `shuffleQuestionOrder` | `boolean` | `false` |
| `showQuestionNumbers` | `boolean` | `true` |
| `oneQuestionPerPage` | `boolean` | `false` |
| `confirmationType` | `"text" \| "custom_page" \| "redirect"` | `"text"` |
| `confirmationTitle` | `string` | `"Thank you!"` |
| `confirmationMessage` | `string` | `"Your response has been submitted successfully."` |
| `customPageTitle` | `string` (optional) | — |
| `customPageDescription` | `string` (optional) | — |
| `redirectUrl` | `string` (optional) | — |
| `emailNewResponses` | `boolean` | `true` |
| `notifyResponseLimit` | `boolean` | `true` |
| `notifySuspiciousActivity` | `boolean` | `true` |
| `allowEditAfterSubmission` | `boolean` | `false` |
| `saveAndContinueLater` | `boolean` | `false` |

*(The compact Settings card in the one-screen right rail surfaces `showProgressIndicator`, `allowMultipleSubmissions`, `passwordRequired`, and `setResponseLimit`/`responseLimit`; clicking **All** expands the full `FormSettingsPanel`.)*

---

## 5. Import / Export Schema & Validation

### Endpoint & Limits (`src/app/api/v1/forms/[formId]/ai-import/route.ts`)
- **Route:** `POST /api/v1/forms/[formId]/ai-import` (requires authenticated session; `401` if signed out; `400` if `formId` missing).
- **Multipart upload (`file` field):**
  - Allowed extensions: `.docx`, `.pdf`, `.txt`, `.formly`, `.tex`, `.json`, `.md` (anything else rejected with `400`).
  - Max size: **10 MB** (`10 * 1024 * 1024` bytes; larger rejected with `400`).
- **JSON text mode (`application/json`):**
  - Schema `aiImportRequestSchema`: `{ text: string (min 5, max 50,000 chars), documentName?: string }`.
  - *(Note: `ai-import-modal.tsx` currently only exposes a file drop zone — no paste-text textarea in UI.)*
- **Empty extraction:** returns HTTP `422` if `0` valid questions are extracted.

### Native `.formly` / `.json` Parser (`parseFormlyJson` — `src/features/builder/server/ai-form-extractor.ts`)
- **No strict `version`/`format` header check is enforced** — the parser reads either:
  - `data.questions` (array), OR
  - `data.blocks` (array filtered to `b.kind === "question" && b.question`, mapped to `b.question`).
- Each candidate question is validated with `aiDraftQuestionSchema`:
  - `id`: `string` (defaults to `draft-${Date.now()}-${i}` if missing)
  - `label`: `string`, min length `1` (defaults to `Question ${i + 1}`)
  - `type`: must be in `builderQuestionTypeSchema` (defaults to `"SHORT_TEXT"` if missing; invalid enum strings are silently skipped)
  - `description`: `string | null` (optional)
  - `required`: `boolean` (default `false`)
  - `options`: `Array<{ id: string, label: string, value: string }>` (optional; string entries are normalized)
  - `settings`: `questionSettingsSchema` (optional)
  - `needsAttention`: `boolean` (optional)
  - `attentionReason`: `string` (optional)
- If `parseFormlyJson` returns `null` or `0` valid questions, the extractor falls through to `extractQuestionsFromText()` (LLM if configured via `AI_GATEWAY_TOKEN` / `NEON_AI_GATEWAY_KEY` / `OPENAI_API_KEY`, else `parseQuestionsHeuristically()`).
- On confirm in the modal, `normalizeDraftToBuilderQuestion()` normalizes IDs (`q-...`), ensures choice types have ≥ 2 options, sets default `RATING` (`1`–`5`) and text placeholders, and appends questions to `definition.blocks` / `definition.questions`.

### Real Valid `.formly` Payload (from `handleDownloadTemplate()` in `src/features/builder/components/ai-import/ai-import-modal.tsx`)
```json
{
  "version": 1,
  "format": "formly",
  "title": "Sample Formly Import Template",
  "description": "Standard starter template demonstrating Formly question formats.",
  "questions": [
    {
      "label": "What is your full name?",
      "type": "SHORT_TEXT",
      "required": true,
      "settings": { "placeholder": "e.g. Jane Doe" }
    },
    {
      "label": "What is your business email address?",
      "type": "EMAIL",
      "required": true,
      "settings": { "placeholder": "jane@company.com" }
    },
    {
      "label": "How would you rate your overall experience?",
      "type": "RATING",
      "required": true,
      "settings": { "minRating": 1, "maxRating": 5 }
    },
    {
      "label": "Which features do you use most frequently?",
      "type": "CHECKBOX",
      "description": "Select all that apply",
      "required": false,
      "options": [
        { "label": "Form Builder", "value": "builder" },
        { "label": "AI Question Generator", "value": "ai" },
        { "label": "Responses & Analytics", "value": "analytics" },
        { "label": "Theme Customization", "value": "themes" }
      ]
    },
    {
      "label": "What is your primary role or department?",
      "type": "MULTIPLE_CHOICE",
      "required": true,
      "options": [
        { "label": "Engineering / Technical", "value": "engineering" },
        { "label": "Product & Design", "value": "product" },
        { "label": "Marketing & Growth", "value": "marketing" },
        { "label": "Other", "value": "other" }
      ]
    },
    {
      "label": "Please share any additional comments or suggestions:",
      "type": "LONG_TEXT",
      "required": false,
      "settings": { "placeholder": "Your feedback helps us improve..." }
    }
  ]
}
```
