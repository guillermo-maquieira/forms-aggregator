import {
  normalizeEmail,
  type Department,
  type FieldType,
  type FormDef,
  type FormField,
  type FormResponse,
  type Workspace,
} from "./form-types";

// Everything in this file is invented sample data for the demo. Nothing here is real.

const DEPARTMENTS: Department[] = [
  { id: "hr", name: "People & HR", email: "hr@lovable.com", blurb: "Time off, onboarding, feedback", hue: 25 },
  { id: "it", name: "IT", email: "it@lovable.com", blurb: "Hardware, access, incidents", hue: 250 },
  { id: "finance", name: "Finance", email: "finance@lovable.com", blurb: "Expenses and purchase approvals", hue: 155 },
  { id: "education", name: "Education", email: "education@lovable.com", blurb: "Classroom credits and programs", hue: 300 },
  { id: "legal", name: "Legal", email: "legal@lovable.com", blurb: "Contract and vendor reviews", hue: 75 },
  { id: "marketing", name: "Marketing", email: "marketing@lovable.com", blurb: "Events, sponsorships, assets", hue: 350 },
];

function f(
  id: string,
  label: string,
  type: FieldType,
  required = true,
  options: string[] = [],
  help = "",
): FormField {
  return { id, label, type, required, options, help };
}

const FORMS: FormDef[] = [
  {
    id: "classroom-credits",
    departmentId: "education",
    title: "Lovable Classroom Credit Request Form",
    description:
      "Would you like to use Lovable in your classroom? Pending an eligibility review, we may be able to provide free credits to help your students bring their ideas to life. If you're interested in being considered, please complete the following.",
    status: "live",
    updatedAt: "2026-12-18",
    fields: [
      f("educator-name", "Educator Name", "short"),
      f("educator-email", "Educator Email Address", "email"),
      f("university", "University Name", "short"),
      f("student-age", "Student Age", "choice", true, ["Under 18", "Older than 18", "A mix of both"]),
      f("course", "Course Title", "short"),
      f("students", "Number of students you'd like to provide credits for", "number"),
      f("start", "Preferred start date for code", "date"),
      f("end", "Preferred end date for code to expire", "date"),
    ],
  },
  {
    id: "guest-lecture",
    departmentId: "education",
    title: "Guest lecture request",
    description: "Invite someone from the team to speak to your class or student club.",
    status: "draft",
    updatedAt: "2026-12-02",
    fields: [
      f("name", "Your name", "short"),
      f("email", "Your email", "email"),
      f("topic", "What should the talk cover?", "long"),
      f("format", "Format", "choice", true, ["In person", "Remote"]),
      f("date", "Preferred date", "date", false),
    ],
  },
  {
    id: "time-off",
    departmentId: "hr",
    title: "Time-off request",
    description: "Tell People & HR when you'll be away so your team can plan around it.",
    status: "live",
    updatedAt: "2026-12-21",
    fields: [
      f("name", "Your name", "short"),
      f("email", "Work email", "email"),
      f("kind", "Type of leave", "choice", true, ["Vacation", "Sick leave", "Parental leave", "Other"]),
      f("from", "First day away", "date"),
      f("to", "Last day away", "date"),
      f("cover", "Who covers for you?", "short", false),
      f("notes", "Anything we should know?", "long", false),
    ],
  },
  {
    id: "new-hire",
    departmentId: "hr",
    title: "New hire welcome kit",
    description: "A few questions so your first day goes smoothly.",
    status: "live",
    updatedAt: "2026-11-30",
    fields: [
      f("name", "Full name", "short"),
      f("start", "Start date", "date"),
      f("shirt", "T-shirt size", "choice", true, ["XS", "S", "M", "L", "XL"]),
      f("diet", "Dietary needs", "multi", false, ["Vegetarian", "Vegan", "Gluten free", "No restrictions"]),
      f("fun", "One thing the team should know about you", "long", false),
    ],
  },
  {
    id: "hardware",
    departmentId: "it",
    title: "Hardware request",
    description: "Ask IT for a new laptop, monitor or accessory.",
    status: "live",
    updatedAt: "2026-12-27",
    fields: [
      f("name", "Your name", "short"),
      f("email", "Work email", "email"),
      f("item", "What do you need?", "choice", true, ["Laptop", "Monitor", "Keyboard or mouse", "Headset", "Something else"]),
      f("why", "Why do you need it?", "long"),
      f("by", "Needed by", "date", false),
    ],
  },
  {
    id: "access",
    departmentId: "it",
    title: "System access request",
    description: "Request access to an internal tool. Your manager is asked to confirm.",
    status: "live",
    updatedAt: "2026-12-09",
    fields: [
      f("name", "Your name", "short"),
      f("tools", "Which tools?", "multi", true, ["Analytics", "Billing admin", "Source control", "Support desk"]),
      f("manager", "Manager's email", "email"),
      f("reason", "What will you use it for?", "long"),
    ],
  },
  {
    id: "expense",
    departmentId: "finance",
    title: "Expense reimbursement",
    description: "Submit an out-of-pocket expense for reimbursement.",
    status: "live",
    updatedAt: "2026-12-23",
    fields: [
      f("name", "Your name", "short"),
      f("email", "Work email", "email"),
      f("amount", "Amount", "number", true, [], "In your local currency, numbers only."),
      f("category", "Category", "choice", true, ["Travel", "Meals", "Software", "Equipment", "Other"]),
      f("date", "Date of purchase", "date"),
      f("what", "What was it for?", "long"),
    ],
  },
  {
    id: "contract-review",
    departmentId: "legal",
    title: "Vendor contract review",
    description: "Send a contract to Legal before anyone signs it.",
    status: "live",
    updatedAt: "2026-12-11",
    fields: [
      f("name", "Your name", "short"),
      f("vendor", "Vendor name", "short"),
      f("value", "Approximate yearly value", "number", false),
      f("urgency", "How urgent is it?", "choice", true, ["This week", "This month", "No rush"]),
      f("summary", "What does the contract cover?", "long"),
    ],
  },
  {
    id: "sponsorship",
    departmentId: "marketing",
    title: "Event sponsorship request",
    description: "Running a meetup or hackathon? Ask Marketing for support.",
    status: "live",
    updatedAt: "2026-12-15",
    fields: [
      f("name", "Organizer name", "short"),
      f("email", "Organizer email", "email"),
      f("event", "Event name", "short"),
      f("date", "Event date", "date"),
      f("attendees", "Expected attendees", "number"),
      f("support", "What would help?", "multi", true, ["Credits", "Swag", "A speaker", "Funding"]),
    ],
  },
];

function r(id: string, formId: string, submittedAt: string, answers: Record<string, string>): FormResponse {
  return { id, formId, submittedAt, answers };
}

const RESPONSES: FormResponse[] = [
  r("r1", "classroom-credits", "2026-12-28", {
    "educator-name": "Dr. Imani Okafor",
    "educator-email": "imani.okafor@example.edu",
    university: "Northfield University",
    "student-age": "Older than 18",
    course: "Intro to Product Design",
    students: "42",
    start: "2027-02-01",
    end: "2027-06-15",
  }),
  r("r2", "classroom-credits", "2026-12-22", {
    "educator-name": "Tomás Ferreira",
    "educator-email": "t.ferreira@example.edu",
    university: "Rivergate Technical College",
    "student-age": "A mix of both",
    course: "Web Apps for Non-Programmers",
    students: "28",
    start: "2027-01-18",
    end: "2027-04-30",
  }),
  r("r3", "classroom-credits", "2026-12-19", {
    "educator-name": "Prof. Hana Lindqvist",
    "educator-email": "hana.l@example.edu",
    university: "Sable Coast Institute",
    "student-age": "Under 18",
    course: "Summer Makers Camp",
    students: "60",
    start: "2027-06-20",
    end: "2027-08-10",
  }),
  r("r4", "time-off", "2026-12-26", {
    name: "Priya Raman",
    email: "priya@example.com",
    kind: "Vacation",
    from: "2027-01-11",
    to: "2027-01-15",
    cover: "Jonas",
    notes: "",
  }),
  r("r5", "time-off", "2026-12-20", {
    name: "Mateo Silva",
    email: "mateo@example.com",
    kind: "Parental leave",
    from: "2027-02-01",
    to: "2027-04-30",
    cover: "",
    notes: "Happy to do a handover in January.",
  }),
  r("r6", "new-hire", "2026-12-14", {
    name: "Ayaka Mori",
    start: "2027-01-04",
    shirt: "S",
    diet: "Vegetarian",
    fun: "I restore old film cameras.",
  }),
  r("r7", "hardware", "2026-12-29", {
    name: "Leon Baptiste",
    email: "leon@example.com",
    item: "Monitor",
    why: "Second screen for design reviews.",
    by: "2027-01-08",
  }),
  r("r8", "hardware", "2026-12-17", {
    name: "Sofia Engel",
    email: "sofia@example.com",
    item: "Laptop",
    why: "Current one no longer holds a charge.",
    by: "",
  }),
  r("r9", "access", "2026-12-10", {
    name: "Noor Haddad",
    tools: "Analytics\nSupport desk",
    manager: "sam@example.com",
    reason: "Weekly support quality report.",
  }),
  r("r10", "expense", "2026-12-24", {
    name: "Caio Mendes",
    email: "caio@example.com",
    amount: "184.50",
    category: "Travel",
    date: "2026-12-12",
    what: "Train tickets to the customer workshop.",
  }),
  r("r11", "expense", "2026-12-16", {
    name: "Greta Nyberg",
    email: "greta@example.com",
    amount: "39",
    category: "Software",
    date: "2026-12-01",
    what: "Font licence for the launch page.",
  }),
  r("r12", "contract-review", "2026-12-12", {
    name: "Idris Bello",
    vendor: "Brightline Analytics",
    value: "24000",
    urgency: "This month",
    summary: "Yearly subscription for product analytics.",
  }),
  r("r13", "sponsorship", "2026-12-18", {
    name: "Lucía Pereyra",
    email: "lucia@example.org",
    event: "Buenos Aires Builders Night",
    date: "2027-03-12",
    attendees: "150",
    support: "Credits\nSwag",
  }),
];

export function listSampleDepartments(): Department[] {
  return DEPARTMENTS;
}

/** A sample account is one of the department inboxes above; anything else is turned away. */
export function findSampleAccount(email: string): Department | null {
  const wanted = normalizeEmail(email);
  return DEPARTMENTS.find((d) => d.email === wanted) ?? null;
}

export function getSampleWorkspace(departmentId: string): Workspace | null {
  const department = DEPARTMENTS.find((d) => d.id === departmentId);
  if (!department) return null;
  const forms = FORMS.filter((form) => form.departmentId === departmentId);
  const formIds = new Set(forms.map((form) => form.id));
  return { department, forms, responses: RESPONSES.filter((res) => formIds.has(res.formId)) };
}

export function getSampleForm(formId: string): FormDef | null {
  return FORMS.find((form) => form.id === formId) ?? null;
}
