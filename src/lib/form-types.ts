export const APP_NAME = "Lovable Forms Aggregator";

export type FieldType = "short" | "long" | "email" | "number" | "choice" | "multi" | "date";

export const FIELD_TYPE_LABELS: Record<FieldType, string> = {
  short: "Short answer",
  long: "Paragraph",
  email: "Email",
  number: "Number",
  choice: "Pick one",
  multi: "Pick several",
  date: "Date",
};

export interface FormField {
  id: string;
  label: string;
  type: FieldType;
  required: boolean;
  options: string[];
  help: string;
}

export interface FormDef {
  id: string;
  departmentId: string;
  title: string;
  description: string;
  status: "live" | "draft";
  /** Date only, yyyy-MM-dd */
  updatedAt: string;
  fields: FormField[];
}

export interface FormResponse {
  id: string;
  formId: string;
  /** Date only, yyyy-MM-dd */
  submittedAt: string;
  answers: Record<string, string>;
}

export interface Department {
  id: string;
  name: string;
  email: string;
  blurb: string;
  /** Hue (0-360) that colours this department across the app. */
  hue: number;
}

export interface Workspace {
  department: Department;
  forms: FormDef[];
  responses: FormResponse[];
}

/** Several picked options are kept in one string, one per line. */
export const MULTI_SEPARATOR = "\n";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Returns one message per question that cannot be accepted; empty when the form is fine. */
export function validateAnswers(
  fields: FormField[],
  answers: Record<string, string>,
): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const field of fields) {
    const value = (answers[field.id] ?? "").trim();
    if (value === "") {
      if (field.required) errors[field.id] = "This question needs an answer.";
      continue;
    }
    if (field.type === "email" && !EMAIL_PATTERN.test(value)) {
      errors[field.id] = "Enter a valid email address.";
    }
    if (field.type === "number" && Number.isNaN(Number(value))) {
      errors[field.id] = "Enter a number.";
    }
  }
  return errors;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}
