import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, ArrowUpRight, Database, PencilRuler, ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Brand, DemoStrip, deptStyle } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDemo } from "@/lib/demo-session";
import { demoSignIn } from "@/lib/forms.functions";
import { departmentsQuery } from "@/lib/forms.queries";

const TITLE = "Lovable Forms Aggregator — department forms that stay in-house";
const DESCRIPTION =
  "A demo of forms each department creates and owns. Sign in with a sample account such as hr@lovable.com and build one.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(departmentsQuery),
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const POINTS = [
  { icon: PencilRuler, title: "Each team builds its own", text: "HR, IT, Finance and the rest create and edit their forms without asking anyone." },
  { icon: Database, title: "Answers stay with the owner", text: "Responses belong to the department that asked, not to an outside form service." },
  { icon: ShieldCheck, title: "Safe to play with", text: "Everything here is sample data. Submitting a form sends nothing." },
];

function Index() {
  const { data: departments } = useSuspenseQuery(departmentsQuery);
  const { department: current, signIn } = useDemo();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);

  const signInFn = useServerFn(demoSignIn);
  const mutation = useMutation({
    mutationFn: (address: string) => signInFn({ data: { email: address } }),
    onSuccess: (result) => {
      if (!result.ok) {
        setError(result.error);
        return;
      }
      signIn(result.department);
      void navigate({ to: "/d/$deptId", params: { deptId: result.department.id } });
    },
    onError: () => setError("Sign-in didn't work. Please try again."),
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (email.trim() === "") {
      setError("Pick a sample account or type its address.");
      return;
    }
    mutation.mutate(email);
  };

  return (
    <div className="min-h-screen paper-grid">
      <DemoStrip />
      <header className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-5 sm:px-6">
        <Brand />
        <Link
          to="/f/$formId"
          params={{ formId: "classroom-credits" }}
          className="inline-flex items-center gap-1 text-sm font-medium whitespace-nowrap underline-offset-4 hover:underline"
        >
          <span className="hidden sm:inline">See a sample form</span>
          <span className="sm:hidden">Sample</span>
          <ArrowUpRight className="size-4" />
        </Link>
      </header>

      <main className="mx-auto grid max-w-6xl gap-10 px-4 pt-6 pb-20 sm:px-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16 lg:pt-14">
        <section>
          <p className="text-sm font-medium tracking-wide text-brand uppercase">Forms, kept in-house</p>
          <h1 className="mt-4 font-display text-5xl leading-[0.98] text-balance sm:text-7xl">
            Every department owns its forms — <em className="text-brand">and its answers.</em>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
            A small demo of what request forms look like when each team runs them on its own platform
            instead of an outside form service.
          </p>
          <ul className="mt-10 grid gap-5 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {POINTS.map((point) => (
              <li key={point.title} className="border-t pt-4">
                <point.icon className="size-5 text-brand" />
                <h2 className="mt-3 font-medium">{point.title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{point.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="sign-in-title" className="rounded-3xl border bg-card p-6 shadow-paper sm:p-8">
          <h2 id="sign-in-title" className="font-display text-4xl leading-tight">
            Sign in to a department
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Sample accounts only — no password, because nothing here is real.
          </p>

          {current ? (
            <Button asChild variant="secondary" className="mt-5 w-full justify-between">
              <Link to="/d/$deptId" params={{ deptId: current.id }}>
                Continue as {current.email}
                <ArrowRight />
              </Link>
            </Button>
          ) : null}

          <form onSubmit={submit} noValidate className="mt-6 space-y-3">
            <Label htmlFor="email">Department email</Label>
            <div className="flex gap-2">
              <Input
                id="email"
                type="email"
                autoComplete="off"
                placeholder="hr@lovable.com"
                value={email}
                maxLength={255}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "email-error" : undefined}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError(null);
                }}
              />
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? "Signing in…" : "Sign in"}
              </Button>
            </div>
            {error ? (
              <p id="email-error" role="alert" className="text-sm text-destructive">
                {error}
              </p>
            ) : null}
          </form>

          <p className="mt-7 text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Or pick a sample account
          </p>
          <ul className="mt-3 grid gap-2">
            {departments.map((dept) => (
              <li key={dept.id} style={deptStyle(dept.hue)}>
                <button
                  type="button"
                  disabled={mutation.isPending}
                  onClick={() => {
                    setEmail(dept.email);
                    setError(null);
                    mutation.mutate(dept.email);
                  }}
                  className="group grid w-full cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border bg-background px-3 py-2.5 text-left transition-colors hover:border-foreground/30 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden disabled:opacity-60"
                >
                  <span className="dept-tint grid size-9 place-items-center rounded-lg text-sm font-semibold">
                    {dept.name.slice(0, 1)}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{dept.email}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {dept.name} · {dept.blurb}
                    </span>
                  </span>
                  <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
