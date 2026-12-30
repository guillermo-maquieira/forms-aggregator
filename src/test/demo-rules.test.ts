import { describe, expect, it } from "vitest";

import { validateAnswers, type FormField } from "@/lib/form-types";
import { findSampleAccount } from "@/lib/sample-data.server";

describe("sample department accounts", () => {
  it("lets hr@lovable.com and it@lovable.com in as their own departments", () => {
    expect(findSampleAccount("hr@lovable.com")?.id).toBe("hr");
    expect(findSampleAccount(" IT@Lovable.com ")?.id).toBe("it");
  });

  it("turns away an address that is not a sample account", () => {
    expect(findSampleAccount("someone@gmail.com")).toBeNull();
  });
});

describe("form answers", () => {
  const fields: FormField[] = [
    { id: "name", label: "Name", type: "short", required: true, options: [], help: "" },
    { id: "mail", label: "Email", type: "email", required: false, options: [], help: "" },
  ];

  it("asks for required questions and rejects a malformed email", () => {
    expect(Object.keys(validateAnswers(fields, { name: " ", mail: "nope" }))).toEqual(["name", "mail"]);
    expect(validateAnswers(fields, { name: "Ada" })).toEqual({});
  });
});
