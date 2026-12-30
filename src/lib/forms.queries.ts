import { queryOptions } from "@tanstack/react-query";

import { getPublicForm, getWorkspace, listDepartments } from "./forms.functions";

export const departmentsQuery = queryOptions({
  queryKey: ["departments"],
  queryFn: () => listDepartments(),
  staleTime: Infinity,
});

export const workspaceQuery = (departmentId: string) =>
  queryOptions({
    queryKey: ["workspace", departmentId],
    queryFn: () => getWorkspace({ data: { departmentId } }),
    staleTime: Infinity,
  });

export const publicFormQuery = (formId: string) =>
  queryOptions({
    queryKey: ["public-form", formId],
    queryFn: () => getPublicForm({ data: { formId } }),
    staleTime: Infinity,
  });
