import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { format, parseISO } from "date-fns";
import { ArrowUpRight, FilePlus2, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { deptStyle } from "@/components/brand";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { WorkspaceGuard } from "@/components/workspace-guard";
import { mergeForms, newId, today, useDemo } from "@/lib/demo-session";
import type { FormDef } from "@/lib/form-types";
import { workspaceQuery } from "@/lib/forms.queries";

export const Route = createFileRoute("/d/$deptId/")({
  loader: async ({ context, params }) => {
    const workspace = await context.queryClient.ensureQueryData(workspaceQuery(params.deptId));
    if (!workspace) throw notFound();
    return { name: workspace.department.name };
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.name} forms — Lovable Forms Aggregator` : "Workspace — Lovable Forms Aggregator";
    const description = "A department's own forms and responses, in a demo with sample data.";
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
  errorComponent: () => <p className="p-10 text-center">This workspace didn't load. Please try again.</p>,
  notFoundComponent: () => <p className="p-10 text-center">There is no department with that name.</p>,
  component: Dashboard,
});

function Dashboard() {
  const { deptId } = Route.useParams();
  return (
    <WorkspaceGuard departmentId={deptId}>
      <DashboardBody deptId={deptId} />
    </WorkspaceGuard>
  );
}

function DashboardBody({ deptId }: { deptId: string }) {
  const { data: workspace } = useSuspenseQuery(workspaceQuery(deptId));
  const demo = useDemo();
  const navigate = useNavigate();
  if (!workspace) return null;

  const { department, responses } = workspace;
  const forms = mergeForms(workspace.forms, demo, deptId);
  const responseCount = (formId: string) => responses.filter((res) => res.formId === formId).length;
  const totalResponses = forms.reduce((sum, form) => sum + responseCount(form.id), 0);

  const createForm = () => {
    const form: FormDef = {
      id: newId(),
      departmentId: deptId,
      title: "Untitled form",
      description: "",
      status: "draft",
      updatedAt: today(),
      fields: [{ id: newId(), label: "Your name", type: "short", required: true, options: [], help: "" }],
    };
    demo.saveForm(form);
    void navigate({ to: "/d/$deptId/forms/$formId", params: { deptId, formId: form.id } });
  };

  const stats = [
    { label: "Forms", value: forms.length },
    { label: "Live", value: forms.filter((form) => form.status === "live").length },
    { label: "Sample responses", value: totalResponses },
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6" style={deptStyle(department.hue)}>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="min-w-0">
          <p className="dept-tint inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium">
            <span className="dept-dot size-1.5 rounded-full" />
            {department.email}
          </p>
          <h1 className="mt-3 font-display text-5xl leading-none sm:text-6xl">{department.name} forms</h1>
          <p className="mt-3 text-muted-foreground">
            Only this department sees these forms and what people answer.
          </p>
        </div>
        <Button size="lg" onClick={createForm}>
          <FilePlus2 />
          New form
        </Button>
      </div>

      <dl className="mt-8 grid grid-cols-3 divide-x rounded-2xl border bg-card">
        {stats.map((stat) => (
          <div key={stat.label} className="px-4 py-4 sm:px-6">
            <dt className="text-xs text-muted-foreground sm:text-sm">{stat.label}</dt>
            <dd className="mt-1 font-display text-4xl leading-none">{stat.value}</dd>
          </div>
        ))}
      </dl>

      {forms.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed bg-card px-6 py-16 text-center">
          <h2 className="font-display text-3xl">No forms yet</h2>
          <p className="mt-2 text-sm text-muted-foreground">Create the first one for {department.name}.</p>
          <Button className="mt-5" onClick={createForm}>
            <FilePlus2 />
            New form
          </Button>
        </div>
      ) : (
        <ul className="mt-8 grid gap-4 md:grid-cols-2">
          {forms.map((form) => (
            <li key={form.id} className="flex flex-col overflow-hidden rounded-2xl border bg-card shadow-paper">
              <div className="dept-band h-1.5" />
              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                  <h2 className="font-display text-3xl leading-tight text-balance">
                    {form.title || "Untitled form"}
                  </h2>
                  <Badge variant={form.status === "live" ? "default" : "secondary"}>
                    {form.status === "live" ? "Live" : "Draft"}
                  </Badge>
                </div>
                <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                  {form.description || "No description yet."}
                </p>
                <p className="mt-4 text-xs text-muted-foreground">
                  {form.fields.length} {form.fields.length === 1 ? "question" : "questions"} ·{" "}
                  {responseCount(form.id)} sample {responseCount(form.id) === 1 ? "response" : "responses"} ·
                  updated {format(parseISO(form.updatedAt), "MMM d, yyyy")}
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-2 border-t pt-4">
                  <Button asChild size="sm">
                    <Link to="/d/$deptId/forms/$formId" params={{ deptId, formId: form.id }}>
                      <Pencil />
                      Edit
                    </Link>
                  </Button>
                  <Button asChild size="sm" variant="outline">
                    <Link to="/f/$formId" params={{ formId: form.id }}>
                      Open form
                      <ArrowUpRight />
                    </Link>
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="ml-auto text-muted-foreground"
                    aria-label={`Delete ${form.title || "Untitled form"}`}
                    onClick={() => {
                      demo.removeForm(form.id);
                      toast("Form removed for this demo session", {
                        action: { label: "Undo", onClick: () => demo.saveForm(form) },
                      });
                    }}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
