import { useNavigate } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import { AppHeader } from "@/components/app-header";
import { useDemo } from "@/lib/demo-session";

/** Shows a department's pages only to the sample account signed in as that department. */
export function WorkspaceGuard({ departmentId, children }: { departmentId: string; children: ReactNode }) {
  const { ready, department } = useDemo();
  const navigate = useNavigate();
  const allowed = department?.id === departmentId;

  useEffect(() => {
    if (ready && !allowed) void navigate({ to: "/", replace: true });
  }, [ready, allowed, navigate]);

  return (
    <div className="min-h-screen">
      <AppHeader />
      {allowed ? (
        children
      ) : (
        <p className="px-4 py-24 text-center text-sm text-muted-foreground">Opening workspace…</p>
      )}
    </div>
  );
}
