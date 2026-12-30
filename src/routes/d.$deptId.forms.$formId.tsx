import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { format, parseISO } from "date-fns";
import { ArrowDown, ArrowLeft, ArrowUp, ArrowUpRight, Plus, Save, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { deptStyle } from "@/components/brand";
import { FormView } from "@/components/form-view";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { WorkspaceGuard } from "@/components/workspace-guard";
import { mergeForms, newId, today, useDemo } from "@/lib/demo-session";
import {
  FIELD_TYPE_LABELS,
  MULTI_SEPARATOR,
  type Department,
  type FieldType,
  type FormDef,
  type FormField,
  type FormResponse,
} from "@/lib/form-types";
import { workspaceQuery } from "@/lib/forms.queries";

export const Route = createFileRoute("/d/$deptId/forms/$formId")({
  loader: async ({ context, params }) => {
    const workspace = await context.queryClient.ensureQueryData(workspaceQuery(params.deptId));
    if (!workspace) throw notFound();
    return null;
  },
  head: () => {
    const title = "Edit form — Lovable Forms Aggregator";
    const description = "Build a department form: questions, preview and responses. Demo with sample data.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        { name: "robots", content: "noindex" },
      ],
    };
  },
  errorComponent: () => <p className="p-10 text-center">This form didn't load. Please try again.</p>,
  notFoundComponent: () => <p className="p-10 text-center">There is no department with that name.</p>,
  component: EditorPage,
});

function EditorPage() {
  const { deptId, formId } = Route.useParams();
  return (
    <WorkspaceGuard departmentId={deptId}>
      <EditorLoader deptId={deptId} formId={formId} />
    </WorkspaceGuard>
  );
}

function EditorLoader({ deptId, formId }: { deptId: string; formId: string }) {
  const { data: workspace } = useSuspenseQuery(workspaceQuery(deptId));
  const demo = useDemo();
  if (!workspace) return null;

  const saved = mergeForms(workspace.forms, demo, deptId).find((form) => form.id === formId);
  if (!saved) {
    return (
      <main className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="font-display text-4xl">Form not found</h1>
        <p className="mt-2 text-muted-foreground">It may have been deleted in this demo session.</p>
        <Button asChild className="mt-6">
          <Link to="/d/$deptId" params={{ deptId }}>
            Back to forms
          </Link>
        </Button>
      </main>
    );
  }

  return (
    <Editor
      key={saved.id}
      saved={saved}
      department={workspace.department}
      responses={workspace.responses.filter((res) => res.formId === formId)}
    />
  );
}

interface EditorProps {
  saved: FormDef;
  department: Department;
  responses: FormResponse[];
}

function Editor({ saved, department, responses }: EditorProps) {
  const demo = useDemo();
  const [draft, setDraft] = useState<FormDef>(saved);
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);

  // Warn before a reload or tab close throws away unsaved edits.
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const patch = (changes: Partial<FormDef>) => setDraft((prev) => ({ ...prev, ...changes }));
  const patchField = (id: string, changes: Partial<FormField>) =>
    setDraft((prev) => ({
      ...prev,
      fields: prev.fields.map((field) => (field.id === id ? { ...field, ...changes } : field)),
    }));
  const moveField = (index: number, by: -1 | 1) =>
    setDraft((prev) => {
      const fields = [...prev.fields];
      const from = fields[index];
      const to = fields[index + by];
      if (!from || !to) return prev;
      fields[index] = to;
      fields[index + by] = from;
      return { ...prev, fields };
    });
  const addField = () =>
    setDraft((prev) => ({
      ...prev,
      fields: [...prev.fields, { id: newId(), label: "", type: "short", required: false, options: [], help: "" }],
    }));

  const save = () => {
    const cleaned: FormDef = {
      ...draft,
      title: draft.title.trim() || "Untitled form",
      description: draft.description.trim(),
      updatedAt: today(),
      fields: draft.fields.map((field) => ({
        ...field,
        label: field.label.trim() || "Untitled question",
        options: [...new Set(field.options.map((option) => option.trim()).filter(Boolean))],
      })),
    };
    demo.saveForm(cleaned);
    setDraft(cleaned);
    toast.success("Saved for this demo session");
  };

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6" style={deptStyle(department.hue)}>
      <Link
        to="/d/$deptId"
        params={{ deptId: department.id }}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        {department.name} forms
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <h1 className="min-w-0 font-display text-4xl leading-tight text-balance sm:text-5xl">
          {draft.title || "Untitled form"}
        </h1>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Switch
              id="live"
              checked={draft.status === "live"}
              onCheckedChange={(checked) => patch({ status: checked ? "live" : "draft" })}
            />
            <Label htmlFor="live">{draft.status === "live" ? "Live" : "Draft"}</Label>
          </div>
          <Button asChild variant="outline">
            <Link to="/f/$formId" params={{ formId: draft.id }}>
              Open form
              <ArrowUpRight />
            </Link>
          </Button>
          <Button onClick={save} disabled={!dirty}>
            <Save />
            {dirty ? "Save" : "Saved"}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="questions" className="mt-8">
        <TabsList>
          <TabsTrigger value="questions">Questions</TabsTrigger>
          <TabsTrigger value="preview">Preview</TabsTrigger>
          <TabsTrigger value="responses">Responses ({responses.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="questions" className="mt-6 space-y-4">
          <section className="overflow-hidden rounded-2xl border bg-card shadow-paper">
            <div className="dept-band h-2" />
            <div className="space-y-4 p-5 sm:p-6">
              <div className="space-y-2">
                <Label htmlFor="form-title">Form title</Label>
                <Input
                  id="form-title"
                  value={draft.title}
                  maxLength={120}
                  onChange={(e) => patch({ title: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="form-description">Description</Label>
                <Textarea
                  id="form-description"
                  rows={3}
                  value={draft.description}
                  maxLength={600}
                  placeholder="Tell people what this form is for."
                  onChange={(e) => patch({ description: e.target.value })}
                />
              </div>
            </div>
          </section>

          {draft.fields.map((field, index) => (
            <QuestionEditor
              key={field.id}
              field={field}
              index={index}
              count={draft.fields.length}
              onChange={(changes) => patchField(field.id, changes)}
              onMove={(by) => moveField(index, by)}
              onRemove={() => patch({ fields: draft.fields.filter((other) => other.id !== field.id) })}
            />
          ))}

          <Button variant="outline" className="w-full border-dashed" size="lg" onClick={addField}>
            <Plus />
            Add question
          </Button>
        </TabsContent>

        <TabsContent value="preview" className="mt-6">
          <FormView key={JSON.stringify(draft)} form={draft} department={department} />
        </TabsContent>

        <TabsContent value="responses" className="mt-6">
          <ResponsesTable form={saved} responses={responses} />
        </TabsContent>
      </Tabs>
    </main>
  );
}

interface QuestionEditorProps {
  field: FormField;
  index: number;
  count: number;
  onChange: (changes: Partial<FormField>) => void;
  onMove: (by: -1 | 1) => void;
  onRemove: () => void;
}

function QuestionEditor({ field, index, count, onChange, onMove, onRemove }: QuestionEditorProps) {
  const hasOptions = field.type === "choice" || field.type === "multi";
  const base = `field-${field.id}`;
  const name = field.label || `question ${index + 1}`;

  return (
    <section className="rounded-2xl border bg-card p-5 sm:p-6" aria-label={`Question ${index + 1}`}>
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_12rem]">
        <div className="space-y-2">
          <Label htmlFor={`${base}-label`}>Question {index + 1}</Label>
          <Input
            id={`${base}-label`}
            value={field.label}
            maxLength={200}
            placeholder="What do you want to ask?"
            onChange={(e) => onChange({ label: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor={`${base}-type`}>Answer type</Label>
          <Select value={field.type} onValueChange={(value) => onChange({ type: value as FieldType })}>
            <SelectTrigger id={`${base}-type`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(FIELD_TYPE_LABELS) as FieldType[]).map((type) => (
                <SelectItem key={type} value={type}>
                  {FIELD_TYPE_LABELS[type]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {hasOptions ? (
        <div className="mt-4 space-y-2">
          <Label htmlFor={`${base}-options`}>Options, one per line</Label>
          <Textarea
            id={`${base}-options`}
            rows={Math.max(3, field.options.length + 1)}
            value={field.options.join("\n")}
            placeholder={"Option A\nOption B"}
            onChange={(e) => onChange({ options: e.target.value.split("\n").slice(0, 30) })}
          />
        </div>
      ) : null}

      <div className="mt-4 space-y-2">
        <Label htmlFor={`${base}-help`}>Hint (optional)</Label>
        <Input
          id={`${base}-help`}
          value={field.help}
          maxLength={200}
          onChange={(e) => onChange({ help: e.target.value })}
        />
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <div className="flex items-center gap-2">
          <Switch
            id={`${base}-required`}
            checked={field.required}
            onCheckedChange={(checked) => onChange({ required: checked })}
          />
          <Label htmlFor={`${base}-required`}>Required</Label>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" disabled={index === 0} aria-label={`Move ${name} up`} onClick={() => onMove(-1)}>
            <ArrowUp />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            disabled={index === count - 1}
            aria-label={`Move ${name} down`}
            onClick={() => onMove(1)}
          >
            <ArrowDown />
          </Button>
          <Button variant="ghost" size="icon" aria-label={`Delete ${name}`} onClick={onRemove}>
            <Trash2 />
          </Button>
        </div>
      </div>
    </section>
  );
}

function ResponsesTable({ form, responses }: { form: FormDef; responses: FormResponse[] }) {
  if (responses.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed bg-card px-6 py-14 text-center">
        <h2 className="font-display text-3xl">No responses to show</h2>
        <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
          This is a demo: submissions are never sent or stored, so only the built-in sample forms have
          sample responses.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        Invented sample responses, to show what {form.title} would collect.
      </p>
      <div className="overflow-x-auto rounded-2xl border bg-card">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b bg-muted/60 text-xs text-muted-foreground">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium whitespace-nowrap">
                Received
              </th>
              {form.fields.map((field) => (
                <th key={field.id} scope="col" className="max-w-56 px-4 py-3 font-medium">
                  {field.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y">
            {responses.map((response) => (
              <tr key={response.id} className="align-top">
                <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                  {format(parseISO(response.submittedAt), "MMM d, yyyy")}
                </td>
                {form.fields.map((field) => (
                  <td key={field.id} className="max-w-56 px-4 py-3">
                    {(response.answers[field.id] ?? "").split(MULTI_SEPARATOR).filter(Boolean).join(", ") || "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
