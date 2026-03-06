import type { AnswerInput, FormFull, Question } from "./api";

export type DraftAnswers = Record<string, string | string[]>;
export type ValidationErrors = Record<string, string>;

export function buildInitialDraft(form: FormFull): DraftAnswers {
  const draft: DraftAnswers = {};

  for (const q of form.questions) {
    if (q.type === "CHECKBOX") {
      draft[q.id] = [];
      continue;
    }

    draft[q.id] = "";
  }

  return draft;
}

export function setTextAnswer(
  draft: DraftAnswers,
  questionId: string,
  value: string
): DraftAnswers {
  return { ...draft, [questionId]: value };
}

export function toggleCheckboxValue(
  draft: DraftAnswers,
  questionId: string,
  optionLabel: string
): DraftAnswers {
  const current = draft[questionId];
  const list = Array.isArray(current) ? current : [];

  const exists = list.includes(optionLabel);
  const next = exists
    ? list.filter((v) => v !== optionLabel)
    : [...list, optionLabel];

  return { ...draft, [questionId]: next };
}

export function setRadioValue(
  draft: DraftAnswers,
  questionId: string,
  optionLabel: string
): DraftAnswers {
  return { ...draft, [questionId]: optionLabel };
}

export function toAnswerInputs(
  form: FormFull,
  draft: DraftAnswers
): AnswerInput[] {
  const result: AnswerInput[] = [];

  for (const q of form.questions) {
    const raw = draft[q.id];

    if (q.type === "TEXT") {
      const valueText =
        typeof raw === "string" && raw.trim().length > 0
          ? raw.trim()
          : undefined;

      result.push({ questionId: q.id, valueText });
      continue;
    }

    if (q.type === "DATE") {
      const valueDate =
        typeof raw === "string" && raw.trim().length > 0
          ? raw.trim()
          : undefined;

      result.push({ questionId: q.id, valueDate });
      continue;
    }

    if (q.type === "MULTIPLE_CHOICE") {
      const valueOptions =
        typeof raw === "string" && raw.trim().length > 0 ? [raw.trim()] : [];

      result.push({ questionId: q.id, valueOptions });
      continue;
    }

    const valueOptions = Array.isArray(raw) ? raw : [];
    result.push({ questionId: q.id, valueOptions });
  }

  return result;
}

export function questionHasAnyAnswer(
  question: Question,
  raw: string | string[]
): boolean {
  if (question.type === "CHECKBOX") {
    return Array.isArray(raw) && raw.length > 0;
  }

  if (question.type === "MULTIPLE_CHOICE") {
    return typeof raw === "string" && raw.trim().length > 0;
  }

  return typeof raw === "string" && raw.trim().length > 0;
}

function isValidIsoDate(value: string): boolean {
  const match = /^\d{4}-\d{2}-\d{2}$/.exec(value);
  if (!match) return false;

  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime());
}

export function tomorrowIsoDate(): string {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + 1);

  const year = String(date.getFullYear());
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function validateDraft(
  form: FormFull,
  draft: DraftAnswers
): ValidationErrors {
  const errors: ValidationErrors = {};
  const minDate = tomorrowIsoDate();

  for (const q of form.questions) {
    const raw = draft[q.id];

    if (q.type === "TEXT") {
      const value = typeof raw === "string" ? raw.trim() : "";

      if (value.length === 0) {
        errors[q.id] = "Required";
      }

      continue;
    }

    if (q.type === "MULTIPLE_CHOICE") {
      const value = typeof raw === "string" ? raw.trim() : "";

      if (value.length === 0) {
        errors[q.id] = "Please select one option";
      }

      continue;
    }

    if (q.type === "CHECKBOX") {
      const list = Array.isArray(raw) ? raw : [];

      if (list.length === 0) {
        errors[q.id] = "Please select at least one option";
      }

      continue;
    }

    const value = typeof raw === "string" ? raw.trim() : "";

    if (value.length === 0) {
      errors[q.id] = "Required";
      continue;
    }

    if (!isValidIsoDate(value)) {
      errors[q.id] = "Invalid date format";
      continue;
    }

    if (value < minDate) {
      errors[q.id] = `Date must be ${minDate} or later`;
    }
  }

  return errors;
}
