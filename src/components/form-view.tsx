import { useState, type FormEvent } from "react";
import { MailX, RotateCcw } from "lucide-react";

import { deptStyle } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import {
  APP_NAME,
  MULTI_SEPARATOR,
  validateAnswers,
  type Department,
  type FormDef,
  type FormField,
} from "@/lib/form-types";

interface FormViewProps {
  form: FormDef;
  department: Department;
}

/**
 * The form as a respondent sees it. Submitting is simulated: answers stay in this
 * component's memory and are shown back, no request is made.
 */
export function FormView({ form, department }: FormViewProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [receipt, setReceipt] = useState<Record<string, string> | null>(null);

  const setAnswer = (id: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [id]: value }));
    setErrors((prev) => {
      if (!(id in prev)) return prev;
      const { [id]: _removed, ...rest } = prev;
      return rest;
    });
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const found = validateAnswers(form.fields, answers);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    // Demo: nothing leaves the browser. We only show what would have been delivered.
    setReceipt(answers);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const reset = () => {
    setAnswers({});
    setErrors({});
    setReceipt(null);
  };

  return (
    <div className="mx-auto w-full max-w-2xl" style={deptStyle(department.hue)}>
      <div className="overflow-hidden rounded-2xl border bg-card shadow-paper">
        <div className="dept-band h-3" />
        <div className="px-6 py-7 sm:px-9">
          <p className="dept-tint inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium">
            <span className="dept-dot size-1.5 rounded-full" />
            {department.name}
          </p>
          <h1 className="mt-4 font-display text-4xl leading-[1.05] text-balance sm:text-5xl">
            {form.title || "Untitled form"}
          </h1>
          {form.description ? (
            <p className="mt-4 leading-relaxed text-muted-foreground">{form.description}</p>
          ) : null}
        </div>
      </div>

      {receipt ? (
        <div className="mt-4 rounded-2xl border bg-card px-6 py-7 shadow-paper sm:px-9" role="status">
          <div className="flex items-start gap-3">
            <span className="dept-tint grid size-10 shrink-0 place-items-center rounded-full">
              <MailX className="size-5" />
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-3xl leading-tight">Nothing was sent</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                This is a demo, so your answers stayed on this page. In the real tool they would go to{" "}
                {department.name} ({department.email}) and nowhere else.
              </p>
            </div>
          </div>
          <dl className="mt-6 divide-y rounded-xl border">
            {form.fields.map((field) => (
              <div key={field.id} className="grid gap-1 px-4 py-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-4">
                <dt className="text-sm text-muted-foreground">{field.label}</dt>
                <dd className="text-sm font-medium break-words">
                  {(receipt[field.id] ?? "").split(MULTI_SEPARATOR).filter(Boolean).join(", ") || "—"}
                </dd>
              </div>
            ))}
          </dl>
          <Button variant="outline" className="mt-6" onClick={reset}>
            <RotateCcw />
            Fill it in again
          </Button>
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="mt-4 space-y-4">
          {form.fields.length === 0 ? (
            <p className="rounded-2xl border border-dashed bg-card px-6 py-8 text-center text-sm text-muted-foreground">
              This form has no questions yet.
            </p>
          ) : null}
          {form.fields.map((field) => (
            <FieldCard
              key={field.id}
              field={field}
              value={answers[field.id] ?? ""}
              error={errors[field.id]}
              onChange={(value) => setAnswer(field.id, value)}
            />
          ))}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <Button type="submit" size="lg" disabled={form.fields.length === 0}>
              Submit
            </Button>
            <Button type="button" variant="ghost" onClick={reset}>
              Clear form
            </Button>
          </div>
        </form>
      )}

      <p className="mt-8 text-center text-xs text-muted-foreground">
        Made with {APP_NAME} · owned by {department.email}
      </p>
    </div>
  );
}

interface FieldCardProps {
  field: FormField;
  value: string;
  error: string | undefined;
  onChange: (value: string) => void;
}

function FieldCard({ field, value, error, onChange }: FieldCardProps) {
  const inputId = `q-${field.id}`;
  const describedBy = error ? `${inputId}-error` : undefined;
  const picked = value.split(MULTI_SEPARATOR).filter(Boolean);
  const isGroup = field.type === "choice" || field.type === "multi";

  const title = (
    <>
      {field.label || "Untitled question"}
      {field.required ? (
        <span className="ml-1 text-destructive" aria-hidden>
          *
        </span>
      ) : null}
    </>
  );

  return (
    <div
      className={`rounded-2xl border bg-card px-6 py-5 sm:px-9 ${error ? "border-destructive" : ""}`}
      role={isGroup ? "group" : undefined}
      aria-labelledby={isGroup ? `${inputId}-label` : undefined}
    >
      {isGroup ? (
        <p id={`${inputId}-label`} className="text-base font-medium">
          {title}
        </p>
      ) : (
        <Label htmlFor={inputId} className="text-base font-medium">
          {title}
        </Label>
      )}
      {field.help ? <p className="mt-1 text-sm text-muted-foreground">{field.help}</p> : null}

      <div className="mt-3">
        {field.type === "long" ? (
          <Textarea
            id={inputId}
            value={value}
            maxLength={2000}
            rows={4}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            onChange={(e) => onChange(e.target.value)}
          />
        ) : null}
        {field.type === "short" || field.type === "email" || field.type === "number" || field.type === "date" ? (
          <Input
            id={inputId}
            type={field.type === "short" ? "text" : field.type}
            inputMode={field.type === "number" ? "decimal" : undefined}
            value={value}
            maxLength={255}
            className={field.type === "date" || field.type === "number" ? "max-w-56" : undefined}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            onChange={(e) => onChange(e.target.value)}
          />
        ) : null}
        {field.type === "choice" ? (
          <RadioGroup value={value} onValueChange={onChange} className="gap-3">
            {field.options.map((option, index) => (
              <div key={option} className="flex items-center gap-3">
                <RadioGroupItem value={option} id={`${inputId}-${index}`} />
                <Label htmlFor={`${inputId}-${index}`} className="font-normal">
                  {option}
                </Label>
              </div>
            ))}
          </RadioGroup>
        ) : null}
        {field.type === "multi" ? (
          <div className="grid gap-3">
            {field.options.map((option, index) => (
              <div key={option} className="flex items-center gap-3">
                <Checkbox
                  id={`${inputId}-${index}`}
                  checked={picked.includes(option)}
                  onCheckedChange={(checked) =>
                    onChange(
                      (checked ? [...picked, option] : picked.filter((p) => p !== option)).join(MULTI_SEPARATOR),
                    )
                  }
                />
                <Label htmlFor={`${inputId}-${index}`} className="font-normal">
                  {option}
                </Label>
              </div>
            ))}
          </div>
        ) : null}
        {isGroup && field.options.length === 0 ? (
          <p className="text-sm text-muted-foreground">No options added yet.</p>
        ) : null}
      </div>

      {error ? (
        <p id={`${inputId}-error`} className="mt-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
