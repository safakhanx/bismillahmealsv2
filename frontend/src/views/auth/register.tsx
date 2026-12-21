import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { z, type ZodError } from "zod";
import { ArchBackdrop } from "@/components/ArchBackdrop";
import { IslamicPattern } from "@/components/IslamicPattern";
import { Logo } from "@/components/Logo";

const registrationFieldsSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name (at least 2 characters)."),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .or(z.literal("")),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number."),
  password: z.string().min(6, "Password must be at least 6 characters."),
  gender: z
    .string()
    .min(1, "Select your gender.")
    .pipe(z.enum(["Male", "Female"])),
  accommodation: z
    .string()
    .min(1, "Choose your accommodation type.")
    .pipe(z.enum(["Hostel", "PG", "Flat / room"])),
  stayName: z.string().trim().max(160, "Keep this to 160 characters or fewer."),
  locality: z.string().trim().min(2, "Choose your locality."),
  address: z
    .string()
    .trim()
    .min(10, "Enter your full address including room/building and landmark."),
  meals: z
    .array(z.enum(["iftar", "suhoor"]))
    .min(1, "Choose Iftar, Suhoor, or both."),
  iftarMethod: z.enum(["doorstep", "collection"]),
  suhoorMethod: z.enum(["doorstep", "collection"]),
  collection: z.string().trim().min(1, "Choose a collection point."),
  consent: z
    .boolean()
    .refine((accepted) => accepted, "Please confirm daily meal updates."),
});

const personalDetailsSchema = registrationFieldsSchema.pick({
  name: true,
  email: true,
  phone: true,
  password: true,
  gender: true,
});

const accommodationSchema = registrationFieldsSchema.pick({
  accommodation: true,
  stayName: true,
  locality: true,
  address: true,
});

const mealPreferencesSchema = registrationFieldsSchema.pick({
  meals: true,
  iftarMethod: true,
  suhoorMethod: true,
  collection: true,
});

const consentSchema = registrationFieldsSchema.pick({ consent: true });

const registrationSchema = registrationFieldsSchema;
const apiErrorSchema = z.object({ error: z.string().optional() }).passthrough();

type Registration = Omit<
  z.input<typeof registrationFieldsSchema>,
  "gender" | "accommodation"
> & {
  gender: "" | "Male" | "Female";
  accommodation: "" | "Hostel" | "PG" | "Flat / room";
};

type RegistrationErrors = Partial<Record<keyof Registration, string>>;
type TextFieldKey =
  | "name"
  | "email"
  | "phone"
  | "password"
  | "stayName"
  | "address";
type Meal = Registration["meals"][number];
type MealMethod = Registration["iftarMethod"];

const initialRegistration: Registration = {
  name: "",
  email: "",
  phone: "",
  password: "",
  gender: "",
  accommodation: "",
  stayName: "",
  locality: "Koramangala",
  address: "",
  meals: ["iftar", "suhoor"],
  iftarMethod: "doorstep",
  suhoorMethod: "collection",
  collection: "Al-Noor Community Hall",
  consent: false,
};

const registrationSteps = [
  "Personal details",
  "Where you stay",
  "Meal preferences",
  "Review and submit",
];

const mealOptions: { value: Meal; label: string }[] = [
  { value: "iftar", label: "Iftar" },
  { value: "suhoor", label: "Suhoor" },
];

const methodOptions: { value: MealMethod; label: string }[] = [
  { value: "doorstep", label: "Doorstep Delivery" },
  { value: "collection", label: "Collection Point" },
];

const localities = [
  "Koramangala",
  "BTM Layout",
  "HSR Layout",
  "Jayanagar",
  "Indiranagar",
];

const collectionPoints = [
  "Al-Noor Community Hall",
  "Masjid-e-Khadria",
  "Green Leaf Kitchen",
];

function errorsFromZod(error: ZodError): RegistrationErrors {
  const fieldErrors: RegistrationErrors = {};

  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field === "string" && field in initialRegistration) {
      const key = field as keyof Registration;
      fieldErrors[key] ??= issue.message;
    }
  }

  return fieldErrors;
}

function ReviewRow({
  title,
  body,
  onEdit,
}: {
  title: string;
  body: string;
  onEdit: () => void;
}) {
  return (
    <article className="flex items-start justify-between gap-4 border-t border-ink/10 py-4 first:border-t-0">
      <div>
        <h3 className="font-semibold">{title}</h3>
        <p className="mt-1 whitespace-pre-line text-ink-soft">{body}</p>
      </div>
      <button
        type="button"
        onClick={onEdit}
        className="shrink-0 rounded-full px-3 py-1 font-semibold text-brand underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        Edit
      </button>
    </article>
  );
}

export default function BeneficiaryRegistration() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<Registration>(initialRegistration);
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const setField = <K extends keyof Registration>(
    key: K,
    value: Registration[K],
  ) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setSubmitError("");
  };

  const field = (
    label: string,
    key: TextFieldKey,
    props: { type?: string; placeholder?: string; autoComplete?: string } = {},
  ) => {
    const errorId = `${key}-error`;
    const required = key !== "email" && key !== "stayName";

    return (
      <label className="flex flex-col gap-2 font-semibold" htmlFor={key}>
        {label}
        <input
          id={key}
          name={key}
          type={props.type ?? "text"}
          autoComplete={props.autoComplete}
          placeholder={props.placeholder}
          value={form[key]}
          onChange={(event) => setField(key, event.currentTarget.value)}
          required={required}
          aria-invalid={Boolean(errors[key])}
          aria-describedby={errors[key] ? errorId : undefined}
          className={`w-full rounded-2xl border bg-white px-5 py-3.5 font-normal text-ink placeholder:text-ink-soft/80 outline-none transition-colors focus:border-ink focus:ring-2 focus:ring-ink/15 ${
            errors[key] ? "border-red-700" : "border-ink/20"
          }`}
        />
        {errors[key] && (
          <span id={errorId} className="font-medium text-red-800" role="alert">
            {errors[key]}
          </span>
        )}
      </label>
    );
  };

  const validateStep = (currentStep: number) => {
    const schemas = [
      personalDetailsSchema,
      accommodationSchema,
      mealPreferencesSchema,
      consentSchema,
    ] as const;
    const result = schemas[currentStep].safeParse(form);

    if (!result.success) {
      setErrors(errorsFromZod(result.error));
      return false;
    }

    setErrors({});
    return true;
  };

  async function next(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError("");

    if (!validateStep(step)) {
      return;
    }

    if (step < registrationSteps.length - 1) {
      setStep((current) => current + 1);
      return;
    }

    const parsed = registrationSchema.safeParse(form);
    if (!parsed.success) {
      setErrors(errorsFromZod(parsed.error));
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(
        "http://localhost:3002/api/auth/register-beneficiary",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(parsed.data),
        },
      );
      const responseBody: unknown = await response.json();
      const apiResult = apiErrorSchema.safeParse(responseBody);

      if (!response.ok) {
        const message =
          apiResult.success && apiResult.data.error
            ? apiResult.data.error
            : "Could not submit registration. Please try again.";
        throw new Error(message);
      }

      setSubmitted(true);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Could not submit registration. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  function goBack() {
    setErrors({});
    setSubmitError("");
    setStep((current) => Math.max(0, current - 1));
  }

  function toggleMeal(meal: Meal) {
    setField(
      "meals",
      form.meals.includes(meal)
        ? form.meals.filter((selectedMeal) => selectedMeal !== meal)
        : [...form.meals, meal],
    );
  }

  const toggleButtonClass = (selected: boolean) =>
    `cursor-pointer rounded-full border px-5 py-2.5 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
      selected
        ? "border-brand bg-brand text-white"
        : "border-ink/20 bg-white text-ink hover:border-ink"
    }`;

  const getMethodLabel = (method: MealMethod) =>
    methodOptions.find((option) => option.value === method)?.label ?? method;

  const mealSummary = form.meals
    .map((meal) => {
      const method =
        meal === "iftar" ? form.iftarMethod : form.suhoorMethod;
      const collection =
        method === "collection" ? ` · ${form.collection}` : "";
      return `${mealOptions.find((option) => option.value === meal)?.label}: ${getMethodLabel(method)}${collection}`;
    })
    .join("\n");

  return (
    <div className="relative isolate min-h-screen overflow-hidden bg-[#faf8fc] font-sans text-ink">
      <IslamicPattern className="-z-20 mask-[linear-gradient(to_bottom,transparent_60px,black_420px)] text-[#e7e2ec]" />
      {/* <ArchBackdrop className="top-24 bottom-0 left-1/2 -z-10 w-[max(96vw,32rem)] -translate-x-1/2 text-lavender sm:top-10 sm:w-[46rem]" /> */}
      <ArchBackdrop className="top-24 bottom-0 left-1/2 -z-10 w-[max(130vw,34rem)] -translate-x-1/2 text-lavender sm:top-14 sm:w-[min(94vw,60rem)] sm:opacity-100" />

      <div className="bg-grain pointer-events-none absolute inset-0 -z-10" />

      <header className="flex items-center justify-between gap-4 px-5 py-6 sm:px-10">
        <Logo />
        <Link
          to="/login"
          className="whitespace-nowrap font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
        >
          <span className="hidden sm:inline">Already registered? </span>
          Log in
        </Link>
      </header>

      <main className="mx-auto w-full max-w-3xl px-5 pt-24 pb-20 sm:px-8 sm:pt-28">
        <div className="text-center">
          {/* <p className="font-semibold tracking-wide text-brand">
            A MEAL, A COMMUNITY
          </p> */}
          <h1 className="mt-3 font-heading text-4xl leading-none font-semibold uppercase sm:text-5xl">
            Register for meals
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-ink-soft">
            Free Iftar and Suhoor from volunteers near you. Takes about three
            minutes.
          </p>
        </div>

        {!submitted && (
          <ol
            aria-label="Registration progress"
            className="mt-10 grid grid-cols-4"
          >
            {registrationSteps.map((name, index) => {
              const isActive = index === step;
              const isComplete = index < step;

              return (
                <li
                  key={name}
                  aria-current={isActive ? "step" : undefined}
                  className="relative flex min-w-0 flex-col items-center"
                >
                  {index < registrationSteps.length - 1 && (
                    <span
                      aria-hidden="true"
                      className={`absolute top-[18px] right-[-50%] left-1/2 z-0 h-px sm:top-[22px] ${
                        isComplete ? "bg-brand" : "bg-[#c8bfaf]"
                      }`}
                    />
                  )}
                  <span
                    className={`relative z-10 flex size-9 items-center justify-center rounded-full border text-sm font-semibold transition-colors sm:size-11 sm:text-base ${
                      isActive || isComplete
                        ? "border-brand bg-brand text-white"
                        : "border-[#ded6c8] bg-[#faf8fc] text-ink-soft"
                    }`}
                  >
                    {index + 1}
                  </span>
                  <span
                    className={`mt-3 px-1 text-center text-xs leading-tight font-medium sm:text-sm ${
                      isActive ? "text-brand" : "text-ink-soft"
                    }`}
                  >
                    {name}
                  </span>
                </li>
              );
            })}
          </ol>
        )}

        <form
          noValidate
          onSubmit={next}
          className="mt-10 rounded-[2rem] border border-ink/10 bg-white/95 p-5 shadow-xl shadow-ink/5 sm:p-9"
        >
          {submitted ? (
            <div className="py-8 text-center" role="status">
              <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-mint text-2xl font-bold">
                ✓
              </span>
              <h2 className="mt-5 font-heading text-3xl font-semibold uppercase">
                Registration submitted
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-lg leading-relaxed text-ink-soft">
                JazakAllah khair, {form.name}. The {form.locality} team will
                review your details. You’ll get an SMS once you’re approved.
              </p>
              <Link
                to="/"
                className="mt-7 inline-flex rounded-full bg-brand px-6 py-3.5 font-semibold text-white transition-colors hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
              >
                Back to home
              </Link>
            </div>
          ) : (
            <>
              {step === 0 && (
                <section aria-labelledby="personal-details-heading">
                  <h2
                    id="personal-details-heading"
                    className="font-heading text-2xl font-semibold uppercase"
                  >
                    Personal details
                  </h2>
                  <p className="mt-2 text-ink-soft">
                    We use these details to reach you about your meals.
                  </p>
                  <div className="mt-6 grid gap-5 sm:grid-cols-2">
                    {field("Full name", "name", {
                      placeholder: "Your full name",
                      autoComplete: "name",
                    })}
                    {field("Email (optional)", "email", {
                      type: "email",
                      placeholder: "you@example.com",
                      autoComplete: "email",
                    })}
                    {field("Mobile number", "phone", {
                      type: "tel",
                      placeholder: "10-digit mobile number",
                      autoComplete: "tel-national",
                    })}
                    {field("Password", "password", {
                      type: "password",
                      placeholder: "At least 6 characters",
                      autoComplete: "new-password",
                    })}
                  </div>

                  <fieldset className="mt-6">
                    <legend className="font-semibold">Gender</legend>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {(["Male", "Female"] as const).map((value) => (
                        <button
                          key={value}
                          type="button"
                          aria-pressed={form.gender === value}
                          className={toggleButtonClass(form.gender === value)}
                          onClick={() => setField("gender", value)}
                        >
                          {value}
                        </button>
                      ))}
                    </div>
                    {errors.gender && (
                      <p className="mt-2 font-medium text-red-800" role="alert">
                        {errors.gender}
                      </p>
                    )}
                  </fieldset>
                </section>
              )}

              {step === 1 && (
                <section aria-labelledby="accommodation-heading">
                  <h2
                    id="accommodation-heading"
                    className="font-heading text-2xl font-semibold uppercase"
                  >
                    Where are you staying?
                  </h2>
                  <p className="mt-2 text-ink-soft">
                    Your address is only visible to your organizing team.
                  </p>

                  <fieldset className="mt-6">
                    <legend className="font-semibold">
                      Accommodation type
                    </legend>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {(["Hostel", "PG", "Flat / room"] as const).map(
                        (value) => (
                          <button
                            key={value}
                            type="button"
                            aria-pressed={form.accommodation === value}
                            className={toggleButtonClass(
                              form.accommodation === value,
                            )}
                            onClick={() => setField("accommodation", value)}
                          >
                            {value}
                          </button>
                        ),
                      )}
                    </div>
                    {errors.accommodation && (
                      <p className="mt-2 font-medium text-red-800" role="alert">
                        {errors.accommodation}
                      </p>
                    )}
                  </fieldset>

                  <div className="mt-6 grid gap-5 sm:grid-cols-2">
                    {field("Accommodation name (optional)", "stayName", {
                      placeholder: "e.g. Sunrise PG",
                    })}
                    <label className="flex flex-col gap-2 font-semibold">
                      Locality / area
                      <select
                        value={form.locality}
                        onChange={(event) =>
                          setField("locality", event.currentTarget.value)
                        }
                        aria-invalid={Boolean(errors.locality)}
                        className={`w-full rounded-2xl border bg-white px-5 py-3.5 font-normal text-ink outline-none focus:border-ink focus:ring-2 focus:ring-ink/15 ${
                          errors.locality ? "border-red-700" : "border-ink/20"
                        }`}
                      >
                        {localities.map((locality) => (
                          <option key={locality} value={locality}>
                            {locality}
                          </option>
                        ))}
                      </select>
                      {errors.locality && (
                        <span className="font-medium text-red-800" role="alert">
                          {errors.locality}
                        </span>
                      )}
                    </label>
                  </div>

                  <label
                    htmlFor="address"
                    className="mt-5 flex flex-col gap-2 font-semibold"
                  >
                    Full address
                    <textarea
                      id="address"
                      name="address"
                      value={form.address}
                      onChange={(event) =>
                        setField("address", event.currentTarget.value)
                      }
                      placeholder="Building, street, room number, and a nearby landmark"
                      aria-invalid={Boolean(errors.address)}
                      aria-describedby={
                        errors.address ? "address-error" : undefined
                      }
                      rows={4}
                      className={`w-full resize-y rounded-2xl border bg-white px-5 py-3.5 font-normal text-ink placeholder:text-ink-soft/80 outline-none focus:border-ink focus:ring-2 focus:ring-ink/15 ${
                        errors.address ? "border-red-700" : "border-ink/20"
                      }`}
                    />
                    {errors.address && (
                      <span
                        id="address-error"
                        className="font-medium text-red-800"
                        role="alert"
                      >
                        {errors.address}
                      </span>
                    )}
                  </label>
                </section>
              )}

              {step === 2 && (
                <section aria-labelledby="meal-preferences-heading">
                  <h2
                    id="meal-preferences-heading"
                    className="font-heading text-2xl font-semibold uppercase"
                  >
                    Meal preferences
                  </h2>
                  <p className="mt-2 text-ink-soft">
                    Choose one or both meals. You can set a different delivery
                    method for each.
                  </p>

                  <fieldset className="mt-6">
                    <legend className="font-semibold">
                      Which meals do you need?
                    </legend>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {mealOptions.map(({ value, label }) => (
                        <button
                          key={value}
                          type="button"
                          aria-pressed={form.meals.includes(value)}
                          className={toggleButtonClass(
                            form.meals.includes(value),
                          )}
                          onClick={() => toggleMeal(value)}
                        >
                          {label}
                        </button>
                      ))}
                      <button
                        type="button"
                        aria-pressed={form.meals.length === mealOptions.length}
                        className={toggleButtonClass(
                          form.meals.length === mealOptions.length,
                        )}
                        onClick={() =>
                          setField(
                            "meals",
                            form.meals.length === mealOptions.length
                              ? []
                              : mealOptions.map((option) => option.value),
                          )
                        }
                      >
                        Both
                      </button>
                    </div>
                    {errors.meals && (
                      <p className="mt-2 font-medium text-red-800" role="alert">
                        {errors.meals}
                      </p>
                    )}
                  </fieldset>

                  <div className="mt-6 grid gap-4">
                    {mealOptions
                      .filter(({ value }) => form.meals.includes(value))
                      .map(({ value: meal, label }) => {
                        const methodKey =
                          meal === "iftar" ? "iftarMethod" : "suhoorMethod";
                        const method = form[methodKey];

                        return (
                          <fieldset
                            key={meal}
                            className="rounded-3xl bg-lavender-mist p-5"
                          >
                            <legend className="px-1 font-heading text-xl font-semibold uppercase">
                              {label}
                            </legend>
                            <div className="mt-2 flex flex-wrap gap-2">
                              {methodOptions.map((option) => (
                                <button
                                  key={option.value}
                                  type="button"
                                  aria-pressed={method === option.value}
                                  className={toggleButtonClass(
                                    method === option.value,
                                  )}
                                  onClick={() =>
                                    setField(methodKey, option.value)
                                  }
                                >
                                  {option.label}
                                </button>
                              ))}
                            </div>
                          </fieldset>
                        );
                      })}
                  </div>

                  {(form.iftarMethod === "collection" ||
                    form.suhoorMethod === "collection") && (
                    <label className="mt-5 flex flex-col gap-2 font-semibold">
                      Collection point
                      <select
                        value={form.collection}
                        onChange={(event) =>
                          setField("collection", event.currentTarget.value)
                        }
                        aria-invalid={Boolean(errors.collection)}
                        className={`w-full rounded-2xl border bg-white px-5 py-3.5 font-normal text-ink outline-none focus:border-ink focus:ring-2 focus:ring-ink/15 ${
                          errors.collection
                            ? "border-red-700"
                            : "border-ink/20"
                        }`}
                      >
                        {collectionPoints.map((point) => (
                          <option key={point} value={point}>
                            {point}
                          </option>
                        ))}
                      </select>
                      {errors.collection && (
                        <span className="font-medium text-red-800" role="alert">
                          {errors.collection}
                        </span>
                      )}
                    </label>
                  )}
                </section>
              )}

              {step === 3 && (
                <section aria-labelledby="review-heading">
                  <h2
                    id="review-heading"
                    className="font-heading text-2xl font-semibold uppercase"
                  >
                    Review and submit
                  </h2>
                  <p className="mt-2 text-ink-soft">
                    Check your details. An organizer will review your
                    registration.
                  </p>

                  <div className="mt-5 divide-y divide-ink/10">
                    <ReviewRow
                      title="Personal details"
                      body={`${form.name} · ${form.phone}${form.email ? ` · ${form.email}` : ""} · ${form.gender}`}
                      onEdit={() => {
                        setErrors({});
                        setStep(0);
                      }}
                    />
                    <ReviewRow
                      title="Where you stay"
                      body={`${form.accommodation}${form.stayName ? ` · ${form.stayName}` : ""} · ${form.locality}\n${form.address}`}
                      onEdit={() => {
                        setErrors({});
                        setStep(1);
                      }}
                    />
                    <ReviewRow
                      title="Meal preferences"
                      body={mealSummary || "No meals selected"}
                      onEdit={() => {
                        setErrors({});
                        setStep(2);
                      }}
                    />
                  </div>

                  <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-2xl bg-mint/50 p-4">
                    <input
                      type="checkbox"
                      checked={form.consent}
                      onChange={(event) =>
                        setField("consent", event.currentTarget.checked)
                      }
                      aria-invalid={Boolean(errors.consent)}
                      aria-describedby={
                        errors.consent ? "consent-error" : undefined
                      }
                      className="mt-1 size-4 accent-brand"
                    />
                    <span>
                      I’ll confirm my meals each day so the team cooks the right
                      amount.
                    </span>
                  </label>
                  {errors.consent && (
                    <p
                      id="consent-error"
                      className="mt-2 font-medium text-red-800"
                      role="alert"
                    >
                      {errors.consent}
                    </p>
                  )}

                  {submitError && (
                    <p
                      className="mt-4 rounded-2xl bg-peach px-5 py-3.5 font-medium text-red-800"
                      role="alert"
                    >
                      {submitError}
                    </p>
                  )}
                </section>
              )}

              <div className="mt-8 flex items-center justify-between gap-4 border-t border-ink/10 pt-6">
                {step > 0 ? (
                  <button
                    type="button"
                    onClick={goBack}
                    disabled={submitting}
                    className="rounded-full border border-ink/20 px-6 py-3 font-semibold transition-colors hover:bg-ink/5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Back
                  </button>
                ) : (
                  <span />
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-full bg-brand px-6 py-3 font-semibold text-white transition-colors hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {step === registrationSteps.length - 1
                    ? submitting
                      ? "Submitting..."
                      : "Submit registration"
                    : "Continue"}
                </button>
              </div>
            </>
          )}
        </form>

        {!submitted && (
          <p className="mt-5 text-center text-sm text-ink-soft">
            Your address is only visible to your local organizing team.
          </p>
        )}
      </main>
    </div>
  );
}
