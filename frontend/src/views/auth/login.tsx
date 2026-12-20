import { ArchBackdrop } from "@/components/ArchBackdrop";
import { IslamicPattern } from "@/components/IslamicPattern";
import { Logo } from "@/components/Logo";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { z } from "zod";

const signInSchema = z.object({
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
  password: z.string().min(1, "Password is required"),
});

const inputBase =
  "w-full rounded-2xl border bg-white px-5 py-3.5 text-ink placeholder:text-ink-soft/80 outline-none transition-colors focus:border-ink focus:ring-2 focus:ring-ink/15";

export default function Login() {
  const [formData, setFormData] = useState({ phone: "", password: "" });
  const [errors, setErrors] = useState<{
    phone?: string;
    password?: string;
    submit?: string;
  }>({});
  const [isSubmitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.currentTarget;
    setFormData((current) =>
      name === "phone"
        ? { ...current, phone: value }
        : { ...current, password: value },
    );
    setErrors((current) => ({ ...current, [name]: undefined, submit: undefined }));
    setSuccessMessage("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrors({});
    setSuccessMessage("");

    const parsed = signInSchema.safeParse(formData);
    if (!parsed.success) {
      setErrors({
        phone: parsed.error.issues.find((issue) => issue.path[0] === "phone")
          ?.message,
        password: parsed.error.issues.find(
          (issue) => issue.path[0] === "password",
        )?.message,
      });
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("http://localhost:3002/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          role: "beneficiary",
          identifier: parsed.data.phone,
          password: parsed.data.password,
        }),
      });
      const result: { error?: string } = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to log in. Please try again.");
      }

      setSuccessMessage("Login successful.");
    } catch (error) {
      setErrors({
        submit:
          error instanceof Error
            ? error.message
            : "Unable to connect. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative isolate min-h-screen overflow-hidden bg-[#faf8fc] font-sans text-ink">
      <IslamicPattern className="-z-20 mask-[linear-gradient(to_bottom,transparent_60px,black_420px)] text-[#e7e2ec]" />
      <ArchBackdrop className="top-24 bottom-0 left-1/2 -z-10 w-[max(96vw,32rem)] -translate-x-1/2 text-lavender sm:top-10 sm:w-[46rem]" />
      <div className="bg-grain pointer-events-none absolute inset-0 -z-10" />

      <header className="px-5 py-6 sm:absolute sm:px-10">
        <Logo />
      </header>

      <main className="mx-auto w-full max-w-sm px-5 pt-32 pb-16 sm:px-0 sm:pt-48">
        <h1 className="text-center font-heading text-5xl leading-none font-semibold uppercase">
          Welcome back
        </h1>
        <p className="mt-3 text-center text-lg text-ink-soft">
          Log in to confirm today’s meals.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label htmlFor="phone" className="font-semibold">
              Mobile number
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              autoComplete="tel-national"
              value={formData.phone}
              onChange={handleChange}
              required
              placeholder="10-digit mobile number"
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? "phone-error" : undefined}
              className={`${inputBase} ${
                errors.phone ? "border-red-700" : "border-ink/20"
              }`}
            />
            {errors.phone && (
              <p id="phone-error" className="font-medium text-red-800">
                {errors.phone}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="password" className="font-semibold">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "password-error" : undefined}
              className={`${inputBase} ${
                errors.password ? "border-red-700" : "border-ink/20"
              }`}
            />
            {errors.password && (
              <p id="password-error" className="font-medium text-red-800">
                {errors.password}
              </p>
            )}
          </div>

          {errors.submit && (
            <p
              role="alert"
              className="rounded-2xl bg-peach px-5 py-3.5 font-medium text-red-800"
            >
              {errors.submit}
            </p>
          )}
          {successMessage && (
            <p
              role="status"
              className="rounded-2xl bg-mint px-5 py-3.5 font-medium"
            >
              {successMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 w-full cursor-pointer rounded-full bg-brand py-3.5 font-semibold text-white transition-colors hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Logging in..." : "Log in"}
          </button>
        </form>

        <p className="mt-7 text-center text-ink-soft">
          New to Bismillah Meals?{" "}
          <Link
            to="/register-beneficiary"
            className="font-semibold text-ink underline underline-offset-4 hover:decoration-2"
          >
            Register for meals
          </Link>
        </p>
      </main>
    </div>
  );
}
