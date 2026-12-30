import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import type { Department } from "./form-types";
import {
  findSampleAccount,
  getSampleForm,
  getSampleWorkspace,
  listSampleDepartments,
} from "./sample-data.server";

// Demo backend: read-only sample data. There is deliberately no function that accepts a
// form submission.

export const listDepartments = createServerFn({ method: "GET" }).handler(async () =>
  listSampleDepartments(),
);

export type DemoSignInResult = { ok: true; department: Department } | { ok: false; error: string };

export const demoSignIn = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ email: z.string().trim().max(255) }).parse(d))
  .handler(async ({ data }): Promise<DemoSignInResult> => {
    const department = findSampleAccount(data.email);
    if (!department) {
      return { ok: false, error: "That isn't one of the sample department accounts." };
    }
    return { ok: true, department };
  });

export const getWorkspace = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ departmentId: z.string().max(64) }).parse(d))
  .handler(async ({ data }) => getSampleWorkspace(data.departmentId));

export const getPublicForm = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ formId: z.string().max(64) }).parse(d))
  .handler(async ({ data }) => getSampleForm(data.formId));
