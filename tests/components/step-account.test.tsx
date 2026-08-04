import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { StepAccount } from "@/components/wizard/steps/step-account";
import { formationSchema, defaultValues, type FormationValues } from "@/lib/schema";

function Harness() {
  const methods = useForm<FormationValues>({
    resolver: zodResolver(formationSchema),
    defaultValues,
    mode: "onChange",
  });
  return (
    <FormProvider {...methods}>
      <StepAccount />
    </FormProvider>
  );
}

describe("StepAccount", () => {
  it("does not show a password strength meter before anything is typed", () => {
    render(<Harness />);
    expect(screen.queryByText(/password strength/i)).not.toBeInTheDocument();
  });

  it("labels the strength meter as the password gets stronger", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    const password = screen.getByLabelText(/^password$/i);

    await user.type(password, "weak");
    expect(screen.getByText(/password strength: weak/i)).toBeInTheDocument();

    await user.clear(password);
    await user.type(password, "Str0ngPass!");
    expect(screen.getByText(/password strength: strong/i)).toBeInTheDocument();
  });

  it("associates the password field with the strength meter via aria-describedby", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    const password = screen.getByLabelText(/^password$/i);
    await user.type(password, "abc");

    expect(password).toHaveAttribute(
      "aria-describedby",
      expect.stringContaining("password-strength")
    );
  });

  it("flags invalid fields with aria-invalid after a failed validation trigger", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    const email = screen.getByLabelText(/email/i);
    await user.type(email, "not-an-email");
    await user.tab(); // blur to trigger onChange/onBlur validation

    expect(await screen.findByText(/enter a valid email/i)).toBeInTheDocument();
    expect(email).toHaveAttribute("aria-invalid", "true");
    expect(email).toHaveAttribute("aria-describedby", "email-error");
  });
});
