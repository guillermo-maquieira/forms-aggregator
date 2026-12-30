import { Link, useNavigate } from "@tanstack/react-router";
import { LogOut } from "lucide-react";

import { Brand, DemoStrip, deptStyle } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { useDemo } from "@/lib/demo-session";

export function AppHeader() {
  const { department, signOut } = useDemo();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-30">
      <DemoStrip />
      <div className="border-b bg-background/85 backdrop-blur-md">
        <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:px-6">
          {department ? (
            <Link to="/d/$deptId" params={{ deptId: department.id }} className="min-w-0">
              <Brand />
            </Link>
          ) : (
            <Link to="/" className="min-w-0">
              <Brand />
            </Link>
          )}
          {department ? (
            <div className="flex items-center gap-3" style={deptStyle(department.hue)}>
              <span className="dept-tint hidden items-center gap-2 rounded-full px-3 py-1 text-sm font-medium sm:flex">
                <span className="dept-dot size-2 rounded-full" />
                {department.email}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  signOut();
                  void navigate({ to: "/" });
                }}
              >
                <LogOut />
                Sign out
              </Button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
