import { z } from "zod";

export const accountSchema = z.object({
  fullName: z.string().min(2, "Enter your full name."),
  email: z.string().email("Enter a valid email address."),
  password: z
    .string()
    .min(8, "Use at least 8 characters.")
    .regex(/[A-Z]/, "Include at least one uppercase letter.")
    .regex(/[0-9]/, "Include at least one number."),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match.",
  path: ["confirmPassword"],
});

export const profileSchema = z.object({
  workspaceName: z.string().min(2, "Name your workspace."),
  role: z.enum(["engineering", "design", "product", "founder", "other"], {
    errorMap: () => ({ message: "Choose the role that fits best." }),
  }),
  teamSize: z.enum(["solo", "2-10", "11-50", "50+"], {
    errorMap: () => ({ message: "Choose a team size." }),
  }),
  accentColor: z.string(),
});

export const preferencesSchema = z.object({
  notifyProduct: z.boolean(),
  notifyBilling: z.boolean(),
  notifyTips: z.boolean(),
  features: z.array(z.string()).min(1, "Pick at least one to start with."),
});

export const planSchema = z.object({
  plan: z.enum(["free", "pro", "team"], {
    errorMap: () => ({ message: "Choose a plan to continue." }),
  }),
  billingCycle: z.enum(["monthly", "annual"]),
});

export const reviewSchema = z.object({
  confirmTerms: z.literal(true, {
    errorMap: () => ({ message: "You need to accept the terms to finish." }),
  }),
});

export const formationSchema = accountSchema
  .and(profileSchema)
  .and(preferencesSchema)
  .and(planSchema)
  .and(reviewSchema);

export type FormationValues = z.infer<typeof formationSchema>;

export const stepFieldMap = {
  0: ["fullName", "email", "password", "confirmPassword"],
  1: ["workspaceName", "role", "teamSize", "accentColor"],
  2: ["notifyProduct", "notifyBilling", "notifyTips", "features"],
  3: ["plan", "billingCycle"],
  4: ["confirmTerms"],
} as const;

export const defaultValues: Partial<FormationValues> = {
  fullName: "",
  email: "",
  password: "",
  confirmPassword: "",
  workspaceName: "",
  accentColor: "#3a5bf0",
  notifyProduct: true,
  notifyBilling: true,
  notifyTips: false,
  features: [],
  billingCycle: "monthly",
  confirmTerms: false as unknown as true,
};
