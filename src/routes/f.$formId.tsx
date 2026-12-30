import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import { Brand, DemoStrip } from "@/components/brand";
import { FormView } from "@/components/form-view";
import { useDemo } from "@/lib/demo-session";
import { departmentsQuery, publicFormQuery } from "@/lib/forms.queries";

export const Route = createFileRoute("/f/$formId")({
  loader: async ({ context, params }) => {
    const [form] = await Promise.all([
      context.queryClient.ensureQueryData(publicFormQuery(params.formId)),
      context.queryClient.ensureQueryData(departmentsQuery),
    ]);
    return { title: form?.title ?? null, description: form?.description ?? null };
  },
  head: ({ loaderData }) => {
    const title = loaderData?.title ? `${loaderData.title} — Lovable Forms Aggregator` : "Form — Lovable Forms Aggregator";
    const description = loaderData?.description ?? "A demo form. Submitting it sends nothing.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        ...(loaderData?.title ? [] : [{ name: "robots", content: "noindex" }]),
      ],
    };
  },
  errorComponent: () => <FormMessage title="This form didn't load" text="Please try again in a moment." />,
  notFoundComponent: () => <FormMessage title="Form not found" text="This link doesn't match any form." />,
  component: PublicForm,
});

function PublicForm() {
  const { formId } = Route.useParams();
  const { data: sampleForm } = useSuspenseQuery(publicFormQuery(formId));
  const { data: departments } = useSuspenseQuery(departmentsQuery);
  const demo = useDemo();

  // Forms made or edited in this demo session exist only in this browser tab.
  const sessionForm = demo.forms.find((form) => form.id === formId);
  const removed = demo.removed.includes(formId);
  const form = removed ? undefined : (sessionForm ?? sampleForm ?? undefined);
  const department = form ? departments.find((dept) => dept.id === form.departmentId) : undefined;

  if (!form || !department) {
    if (!demo.ready) return <FormMessage title="Opening form…" text="" />;
    return (
      <FormMessage
        title="Form not found"
        text="Forms created in the demo only exist in the browser tab that made them."
      />
    );
  }

  if (form.status === "draft" && demo.department?.id !== form.departmentId) {
    return <FormMessage title="This form isn't open yet" text={`${department.name} is still working on it.`} />;
  }

  return (
    <div className="min-h-screen bg-secondary">
      <DemoStrip />
      <main className="px-4 py-8 sm:py-12">
        {form.status === "draft" ? (
          <p className="mx-auto mb-4 max-w-2xl rounded-xl border bg-card px-4 py-2 text-sm text-muted-foreground">
            Draft — only {department.name} can see this until it is set live.
          </p>
        ) : null}
        <FormView key={form.id + form.updatedAt} form={form} department={department} />
      </main>
    </div>
  );
}

function FormMessage({ title, text }: { title: string; text: string }) {
  return (
    <div className="min-h-screen bg-secondary">
      <DemoStrip />
      <main className="mx-auto max-w-md px-4 py-24 text-center">
        <div className="flex justify-center">
          <Brand />
        </div>
        <h1 className="mt-8 font-display text-4xl">{title}</h1>
        {text ? <p className="mt-2 text-muted-foreground">{text}</p> : null}
        <Link to="/" className="mt-6 inline-block text-sm font-medium underline underline-offset-4">
          Back to the start
        </Link>
      </main>
    </div>
  );
}
