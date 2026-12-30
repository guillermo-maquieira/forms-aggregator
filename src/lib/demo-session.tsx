import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import type { Department, FormDef } from "./form-types";

// The demo keeps who is "signed in" and the forms they create in this browser tab only.
// Nothing here is sent anywhere, and it is not real access control.

interface DemoState {
  department: Department | null;
  forms: FormDef[];
  removed: string[];
}

interface DemoContextValue extends DemoState {
  /** False until the browser's saved demo session has been read. */
  ready: boolean;
  signIn: (department: Department) => void;
  signOut: () => void;
  saveForm: (form: FormDef) => void;
  removeForm: (formId: string) => void;
}

const STORAGE_KEY = "forms-aggregator-demo-v1";
const EMPTY: DemoState = { department: null, forms: [], removed: [] };

const DemoContext = createContext<DemoContextValue | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(EMPTY);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(STORAGE_KEY);
      if (raw) setState({ ...EMPTY, ...(JSON.parse(raw) as Partial<DemoState>) });
    } catch {
      // A broken saved session just starts the demo fresh.
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage can be unavailable (private mode); the demo still works for this page.
    }
  }, [state, ready]);

  const signIn = useCallback((department: Department) => {
    setState((prev) => ({ ...prev, department }));
  }, []);
  const signOut = useCallback(() => {
    setState((prev) => ({ ...prev, department: null }));
  }, []);
  const saveForm = useCallback((form: FormDef) => {
    setState((prev) => ({
      ...prev,
      forms: [form, ...prev.forms.filter((existing) => existing.id !== form.id)],
      removed: prev.removed.filter((id) => id !== form.id),
    }));
  }, []);
  const removeForm = useCallback((formId: string) => {
    setState((prev) => ({
      ...prev,
      forms: prev.forms.filter((existing) => existing.id !== formId),
      removed: prev.removed.includes(formId) ? prev.removed : [...prev.removed, formId],
    }));
  }, []);

  const value = useMemo(
    () => ({ ...state, ready, signIn, signOut, saveForm, removeForm }),
    [state, ready, signIn, signOut, saveForm, removeForm],
  );

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo(): DemoContextValue {
  const value = useContext(DemoContext);
  if (!value) throw new Error("useDemo must be used inside DemoProvider");
  return value;
}

/** Sample forms for a department with this session's edits, additions and deletions applied. */
export function mergeForms(
  sample: FormDef[],
  session: Pick<DemoState, "forms" | "removed">,
  departmentId: string,
): FormDef[] {
  const own = session.forms.filter((form) => form.departmentId === departmentId);
  const ownIds = new Set(own.map((form) => form.id));
  return [...own, ...sample.filter((form) => !ownIds.has(form.id))]
    .filter((form) => !session.removed.includes(form.id))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function newId(): string {
  return crypto.randomUUID().slice(0, 8);
}

export function today(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
