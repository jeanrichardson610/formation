import { describe, expect, it } from "vitest";
import {
  accountSchema,
  formationSchema,
  planSchema,
  preferencesSchema,
  profileSchema,
  reviewSchema,
  stepFieldMap,
  defaultValues,
} from "@/lib/schema";

const validAccount = {
  fullName: "Ada Lovelace",
  email: "ada@formation.co",
  password: "Sup3rSecret",
  confirmPassword: "Sup3rSecret",
};

const validProfile = {
  workspaceName: "Northwind Studio",
  role: "engineering" as const,
  teamSize: "2-10" as const,
  accentColor: "#3a5bf0",
};

const validPreferences = {
  notifyProduct: true,
  notifyBilling: true,
  notifyTips: false,
  features: ["forms"],
};

const validPlan = {
  plan: "pro" as const,
  billingCycle: "monthly" as const,
};

const validReview = {
  confirmTerms: true as const,
};

describe("accountSchema", () => {
  it("accepts a fully valid account", () => {
    expect(accountSchema.safeParse(validAccount).success).toBe(true);
  });

  it("rejects a password under 8 characters", () => {
    const result = accountSchema.safeParse({
      ...validAccount,
      password: "Sh0rt",
      confirmPassword: "Sh0rt",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a password with no uppercase letter", () => {
    const result = accountSchema.safeParse({
      ...validAccount,
      password: "lowercase123",
      confirmPassword: "lowercase123",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a password with no number", () => {
    const result = accountSchema.safeParse({
      ...validAccount,
      password: "NoNumbersHere",
      confirmPassword: "NoNumbersHere",
    });
    expect(result.success).toBe(false);
  });

  it("rejects mismatched password confirmation, attributed to confirmPassword", () => {
    const result = accountSchema.safeParse({
      ...validAccount,
      confirmPassword: "Different123",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].path).toEqual(["confirmPassword"]);
    }
  });

  it("rejects an invalid email", () => {
    const result = accountSchema.safeParse({ ...validAccount, email: "not-an-email" });
    expect(result.success).toBe(false);
  });
});

describe("profileSchema", () => {
  it("accepts a valid profile", () => {
    expect(profileSchema.safeParse(validProfile).success).toBe(true);
  });

  it("rejects a role outside the enum", () => {
    const result = profileSchema.safeParse({ ...validProfile, role: "astronaut" });
    expect(result.success).toBe(false);
  });

  it("rejects a workspace name under 2 characters", () => {
    const result = profileSchema.safeParse({ ...validProfile, workspaceName: "A" });
    expect(result.success).toBe(false);
  });
});

describe("preferencesSchema", () => {
  it("accepts a valid preferences object", () => {
    expect(preferencesSchema.safeParse(validPreferences).success).toBe(true);
  });

  it("requires at least one starting feature", () => {
    const result = preferencesSchema.safeParse({ ...validPreferences, features: [] });
    expect(result.success).toBe(false);
  });
});

describe("planSchema", () => {
  it("accepts a valid plan selection", () => {
    expect(planSchema.safeParse(validPlan).success).toBe(true);
  });

  it("rejects a plan outside the enum", () => {
    const result = planSchema.safeParse({ ...validPlan, plan: "enterprise" });
    expect(result.success).toBe(false);
  });
});

describe("reviewSchema", () => {
  it("rejects confirmTerms: false — must be exactly true", () => {
    const result = reviewSchema.safeParse({ confirmTerms: false });
    expect(result.success).toBe(false);
  });

  it("accepts confirmTerms: true", () => {
    expect(reviewSchema.safeParse(validReview).success).toBe(true);
  });
});

describe("formationSchema (combined)", () => {
  it("accepts a fully valid submission assembled from every step", () => {
    const full = {
      ...validAccount,
      ...validProfile,
      ...validPreferences,
      ...validPlan,
      ...validReview,
    };
    expect(formationSchema.safeParse(full).success).toBe(true);
  });

  it("rejects if any single step's data is invalid", () => {
    const full = {
      ...validAccount,
      ...validProfile,
      ...validPreferences,
      ...validPlan,
      confirmTerms: false,
    };
    expect(formationSchema.safeParse(full).success).toBe(false);
  });
});

describe("stepFieldMap", () => {
  it("covers every key in formationSchema's fields across the five steps, with no gaps or overlaps", () => {
    const allFields = Object.values(stepFieldMap).flat();
    const expectedFields = [
      ...Object.keys(validAccount),
      ...Object.keys(validProfile),
      ...Object.keys(validPreferences),
      ...Object.keys(validPlan),
      ...Object.keys(validReview),
    ];
    expect(allFields.sort()).toEqual(expectedFields.sort());
  });
});

describe("defaultValues", () => {
  it("starts confirmTerms false despite the schema requiring literal true on submit", () => {
    // This is intentional: the form must be renderable/typeable before the
    // person has agreed to anything. The `as unknown as true` cast in
    // schema.ts is what makes that possible without loosening the zod
    // schema itself — validation still fails until it's actually checked.
    expect(defaultValues.confirmTerms).toBe(false);
  });

  it("does not satisfy the full schema on its own (by design)", () => {
    expect(formationSchema.safeParse(defaultValues).success).toBe(false);
  });
});
