/**
 * Single source of truth for the downloadable Formly master template
 * (`formly-master-template.formly`), derived verbatim from `formly-master-template_2.json`.
 */
export const FORMLY_MASTER_TEMPLATE_FILENAME = "formly-master-template.formly";

export const FORMLY_MASTER_TEMPLATE = {
  _ai_instructions:
    "You are an expert Formly JSON architect. Your job is to analyze the user's input (questions, Word/PDF/Markdown/LaTeX document, notes, or brief description) and output a SINGLE valid raw JSON file matching the EXACT Formly schema below.\n\nSTEP 1 — JUDGE THE FORM TYPE & CONFIGURE METADATA:\nDetermine the purpose of the form and set 'settings.category' to one of: \"Education\" | \"Feedback\" | \"Registration\" | \"Business\" | \"Event\" | \"Survey\" | \"Other\". Keep 'schemaVersion': 1, 'version': 1, and 'format': 'formly'.\n\nSTEP 2 — PICK THE BEST THEME & OVERRIDES:\nChoose a 'themeKey' strictly from: \"soft-lavender\" (Minimal, light), \"classic-royal\" (Professional, dark), \"tech\" (Dark cyan), \"gen-z\" (Fun yellow, light), \"vintage\" (Retro, light), \"cartoon\" (Fun, light), \"tech-green-dark\" (NVIDIA dev, dark), \"atelier-couture-dark\" (Luxury, dark), \"deep-space-mission\" (Space, dark), \"nothing\" (Minimal red/white, light). Configure 'themeOverrides' using strictly allowed keys:\n- primaryColorKey: \"violet\" | \"blue\" | \"cyan\" | \"pink\" | \"red\" | \"orange\" | \"green\" | \"emerald\" | \"slate\"\n- fontPairKey: \"sans\" | \"clean\" | \"serif\" | \"mono\" | \"rounded\"\n- fontSize: \"compact\" | \"normal\" | \"large\"\n- background: { \"mode\": \"solid\" | \"gradient\" | \"image\" }\n- cardStyle: \"default\" | \"glass\" | \"outlined\"\n- header: { \"layout\": \"left\" | \"centered\", \"height\": \"compact\" | \"medium\" | \"spacious\" }\n\nSTEP 3 — AUTO-CONFIGURE SETTINGS:\nConfigure 'settings' intelligently for the judged form type (e.g., for Feedback/Survey set allowMultipleSubmissions=true and showProgressIndicator=true; for Registration/Exam set collectEmailAddresses=true, limitOneResponse=true, and appropriate confirmationMessage). Do NOT invent multi-page sections or close-date keys—they do not exist in Formly's schema. Use 'oneQuestionPerPage': true/false and 'shuffleQuestionOrder': true/false if helpful.\n\nSTEP 4 — BUILD QUESTIONS WITH EXACT TYPES & SETTINGS:\nAllowed 'type' values (9 primary editor types): SHORT_TEXT, LONG_TEXT, MULTIPLE_CHOICE, CHECKBOX, DROPDOWN, LINEAR_SCALE, RATING, MULTIPLE_CHOICE_GRID, CHECKBOX_GRID. (4 legacy/compatible types also accepted: EMAIL, NUMBER, PHONE, DATE.)\nCRITICAL RULES:\n- Every question MUST have unique 'id', non-empty 'label', valid 'type', and boolean 'required'.\n- Choice types (MULTIPLE_CHOICE, CHECKBOX, DROPDOWN) MUST have at least 2 options shaped as { \"id\": \"...\", \"label\": \"...\", \"value\": \"...\" }.\n- Grid types (MULTIPLE_CHOICE_GRID, CHECKBOX_GRID) use settings.rows and settings.columns arrays of { \"id\", \"label\", \"value\" }.\n- LINEAR_SCALE uses settings.min (0 or 1), settings.max (2-10), settings.minLabel, settings.maxLabel.\n- RATING uses settings.minRating (>=1), settings.maxRating (3-10), settings.icon (\"star\" | \"heart\" | \"thumbs_up\").\n- Text types support settings.placeholder, minLength, maxLength, pattern (regex), customErrorMessage.\n- CHECKBOX supports settings.minSelect, maxSelect, allowOther, shuffleOptions.\n- Do NOT delete or alter the user's core questions; only enhance with fitting descriptions, placeholders, validation, and missing essential fields (e.g. Name/Email on a Registration form).\n- Keep 'questions' strictly synchronized as an array (Formly's importer reads data.questions directly).\n\nSTEP 5 — QUIZ MODE & ANSWER KEYS (VERY IMPORTANT):\nIf the user's file is a quiz, test, exam, MCQ sheet, or includes any correct answers/marks:\n- Set 'settings.quizMode': true, 'settings.releaseGrade': \"immediate\", 'settings.showCorrectAnswers': true, 'settings.showPointValues': true.\n- On EVERY graded question, include an 'answerKey' object matching this EXACT shape:\n  - For MULTIPLE_CHOICE / DROPDOWN / CHECKBOX:\n    \"answerKey\": { \"mode\": \"exact\", \"points\": 1, \"correctOptionIds\": [\"exact-option-id-from-options\"], \"feedback\": { \"correct\": \"Correct!\", \"incorrect\": \"Optional explanation\" } }\n  - For SHORT_TEXT / LONG_TEXT / EMAIL / NUMBER / PHONE:\n    \"answerKey\": { \"mode\": \"exact\", \"points\": 1, \"correctTextAnswers\": [\"accepted answer\"], \"feedback\": { \"correct\": \"Correct!\", \"incorrect\": \"Optional explanation\" } }\n  - For open-ended questions where any non-empty response earns full marks:\n    \"answerKey\": { \"mode\": \"any_accepted\", \"points\": 1 }\n- CRITICAL: 'correctOptionIds' MUST contain the exact 'id' strings from that question's 'options' array (NOT letters like \"B\" unless the option id itself is \"B\").\n- Only use 'mode': \"exact\" when you know the correct answer. Never omit 'answerKey' on a quiz question whose answer is written in the source or objectively known.\n\nOUTPUT ONLY valid raw JSON with no markdown code fences (no ```json) and no commentary.",
  schemaVersion: 1,
  version: 1,
  format: "formly",
  title: "Complete Formly Master Template",
  description:
    "Production-exact template demonstrating all 13 supported question types, validation rules, theme presets, theme overrides, and form settings.",
  themeKey: "soft-lavender",
  themeOverrides: {
    primaryColorKey: "violet",
    fontPairKey: "clean",
    fontSize: "normal",
    background: {
      mode: "gradient",
    },
    cardStyle: "default",
    header: {
      layout: "left",
      height: "medium",
    },
  },
  settings: {
    category: "Feedback",
    defaultLanguage: "English",
    accessType: "public",
    passwordRequired: false,
    acceptingResponses: true,
    closedMessage: "This form is no longer accepting responses.",
    collectEmailAddresses: false,
    limitOneResponse: false,
    allowMultipleSubmissions: true,
    setResponseLimit: false,
    responseLimit: 100,
    showProgressIndicator: true,
    shuffleQuestionOrder: false,
    showQuestionNumbers: true,
    oneQuestionPerPage: false,
    confirmationType: "text",
    confirmationTitle: "Thank you!",
    confirmationMessage: "Your response has been submitted successfully.",
    emailNewResponses: true,
    notifyResponseLimit: true,
    notifySuspiciousActivity: true,
    allowEditAfterSubmission: false,
    saveAndContinueLater: false,
    quizMode: false,
    releaseGrade: "immediate",
    showCorrectAnswers: true,
    showPointValues: true,
  },
  questions: [
    {
      id: "q-short-text",
      type: "SHORT_TEXT",
      label: "What is your full name?",
      description: "Single-line text input with character length validation",
      required: true,
      settings: {
        placeholder: "e.g. Jane Doe",
        minLength: 2,
        maxLength: 100,
        customErrorMessage: "Please enter a name between 2 and 100 characters.",
      },
    },
    {
      id: "q-long-text",
      type: "LONG_TEXT",
      label: "Please share any detailed feedback or suggestions:",
      description: "Multi-line paragraph input",
      required: false,
      settings: {
        placeholder: "Write your thoughts here...",
        minLength: 10,
        maxLength: 1000,
        customErrorMessage: "Please write between 10 and 1000 characters.",
      },
    },
    {
      id: "q-mcq",
      type: "MULTIPLE_CHOICE",
      label: "What is your primary role or department?",
      description: "Single-select radio choice with 'Other' option enabled",
      required: true,
      options: [
        {
          id: "opt-eng",
          label: "Engineering / Technical",
          value: "engineering",
        },
        {
          id: "opt-prod",
          label: "Product & Design",
          value: "product",
        },
        {
          id: "opt-mkt",
          label: "Marketing & Growth",
          value: "marketing",
        },
      ],
      settings: {
        allowOther: true,
        shuffleOptions: false,
      },
      answerKey: {
        mode: "exact",
        points: 1,
        correctOptionIds: ["opt-eng"],
        feedback: {
          correct: "Great choice!",
          incorrect: "Expected Engineering / Technical.",
        },
      },
    },
    {
      id: "q-checkbox",
      type: "CHECKBOX",
      label: "Which features do you use most frequently?",
      description: "Select between 1 and 3 options",
      required: true,
      options: [
        {
          id: "opt-builder",
          label: "Form Builder",
          value: "builder",
        },
        {
          id: "opt-ai",
          label: "Import with AI",
          value: "ai",
        },
        {
          id: "opt-analytics",
          label: "Responses & Analytics",
          value: "analytics",
        },
        {
          id: "opt-themes",
          label: "Theme Customization",
          value: "themes",
        },
      ],
      settings: {
        allowOther: true,
        shuffleOptions: false,
        minSelect: 1,
        maxSelect: 3,
      },
    },
    {
      id: "q-dropdown",
      type: "DROPDOWN",
      label: "Which region are you located in?",
      description: "Collapsible single-select menu",
      required: true,
      options: [
        {
          id: "opt-in",
          label: "India",
          value: "india",
        },
        {
          id: "opt-us",
          label: "United States",
          value: "united_states",
        },
        {
          id: "opt-eu",
          label: "Europe",
          value: "europe",
        },
        {
          id: "opt-other",
          label: "Other",
          value: "other",
        },
      ],
      settings: {
        placeholder: "Select a region",
        shuffleOptions: false,
      },
    },
    {
      id: "q-linear-scale",
      type: "LINEAR_SCALE",
      label: "How likely are you to recommend this form builder?",
      description: "Numbered horizontal scale (0-1 to 2-10)",
      required: true,
      settings: {
        min: 1,
        max: 10,
        minLabel: "Not likely",
        maxLabel: "Very likely",
      },
    },
    {
      id: "q-rating",
      type: "RATING",
      label: "How would you rate your overall experience?",
      description: "Icon-based rating scale (star, heart, or thumbs_up)",
      required: true,
      settings: {
        minRating: 1,
        maxRating: 5,
        icon: "star",
      },
    },
    {
      id: "q-mcq-grid",
      type: "MULTIPLE_CHOICE_GRID",
      label: "Rate each aspect of the product:",
      description: "Select one rating per row",
      required: true,
      settings: {
        rows: [
          {
            id: "row-ease",
            label: "Ease of Use",
            value: "ease_of_use",
          },
          {
            id: "row-ui",
            label: "Design & UI",
            value: "design_ui",
          },
        ],
        columns: [
          {
            id: "col-poor",
            label: "Poor",
            value: "poor",
          },
          {
            id: "col-good",
            label: "Good",
            value: "good",
          },
          {
            id: "col-exc",
            label: "Excellent",
            value: "excellent",
          },
        ],
        requireResponseInEachRow: true,
        limitOnePerColumn: false,
      },
    },
    {
      id: "q-checkbox-grid",
      type: "CHECKBOX_GRID",
      label: "Which days are you available for each session?",
      description: "Select all that apply per row",
      required: false,
      settings: {
        rows: [
          {
            id: "row-am",
            label: "Morning Session",
            value: "morning",
          },
          {
            id: "row-pm",
            label: "Afternoon Session",
            value: "afternoon",
          },
        ],
        columns: [
          {
            id: "col-mon",
            label: "Monday",
            value: "monday",
          },
          {
            id: "col-wed",
            label: "Wednesday",
            value: "wednesday",
          },
          {
            id: "col-fri",
            label: "Friday",
            value: "friday",
          },
        ],
        requireResponseInEachRow: false,
      },
    },
    {
      id: "q-email-legacy",
      type: "EMAIL",
      label: "What is your business email address?",
      description: "Legacy-compatible email input",
      required: true,
      settings: {
        placeholder: "jane@company.com",
      },
    },
    {
      id: "q-number-legacy",
      type: "NUMBER",
      label: "How many team members will use this form?",
      description: "Legacy-compatible numeric input",
      required: false,
      settings: {
        placeholder: "e.g. 5",
      },
    },
    {
      id: "q-phone-legacy",
      type: "PHONE",
      label: "Contact phone number:",
      description: "Legacy-compatible phone input",
      required: false,
      settings: {
        placeholder: "+91 98765 43210",
      },
    },
    {
      id: "q-date-legacy",
      type: "DATE",
      label: "Preferred start date:",
      description: "Legacy-compatible date picker",
      required: false,
      settings: {},
    },
  ],
} as const;

export function downloadFormlyMasterTemplate(): void {
  const blob = new Blob([JSON.stringify(FORMLY_MASTER_TEMPLATE, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = FORMLY_MASTER_TEMPLATE_FILENAME;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
