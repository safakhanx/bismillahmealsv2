import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { z } from "zod";
import { Logo } from "@/components/Logo";

const indianMobileRegex = /^[6-9]\d{9}$/;

const organiserRegistrationSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name (at least 2 characters)."),
  email: z.string().trim().pipe(z.email("Enter a valid email address.")),
  phone: z
    .string()
    .trim()
    .regex(indianMobileRegex, "Enter a valid 10-digit Indian mobile number."),
  gender: z
    .string()
    .min(1, "Select your gender.")
    .pipe(z.enum(["Male", "Female"])),
  initiativeName: z
    .string()
    .trim()
    .min(2, "Enter your initiative name (at least 2 characters)."),
  localities: z
    .array(z.string().trim().min(1))
    .min(1, "Select at least one locality."),
  noOfMeals: z.coerce
    .number({ error: "Enter the number of meals." })
    .int("Enter a whole number.")
    .min(1, "Enter at least 1 meal."),
  shortDesc: z
    .string()
    .trim()
    .min(10, "Describe your work in a few sentences (at least 10 characters).")
    .max(500, "Keep the description under 500 characters."),
  groupType: z.enum(["NGO", "Mosque", "Community Committee", "Other"], {
    error: "Select a group type.",
  }),
  mealType: z.enum(["Sehri", "Iftar", "Both"], {
    error: "Select a meal type.",
  }),
  deliveryMethods: z
    .array(z.enum(["Collection point", "Doorstep"]))
    .min(1, "Select at least one delivery method."),
  referenceName: z
    .string()
    .trim()
    .min(2, "Enter your reference's name (at least 2 characters)."),
  referencePhone: z
    .string()
    .trim()
    .regex(indianMobileRegex, "Enter a valid 10-digit Indian mobile number."),
  registrationNumber: z.string().trim().optional(),
  website: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || z.url().safeParse(value).success,
      "Enter a valid web address."
    )
    .optional(),
  agreedToCodeOfConduct: z.literal(true, {
    error: "You must agree to the code of conduct.",
  }),
});

type OrganizerRegistrationForm = {
  name: string;
  email: string;
  phone: string;
  gender: string;
  initiativeName: string;
  localities: string[];
  noOfMeals: string;
  shortDesc: string;
  groupType: string;
  mealType: string;
  deliveryMethods: string[];
  referenceName: string;
  referencePhone: string;
  registrationNumber: string;
  website: string;
  agreedToCodeOfConduct: boolean;
};

type FormErrors = Partial<Record<keyof OrganizerRegistrationForm, string>>;

const initialForm: OrganizerRegistrationForm = {
  name: "",
  email: "",
  phone: "",
  gender: "",
  initiativeName: "",
  localities: [],
  noOfMeals: "",
  shortDesc: "",
  groupType: "",
  mealType: "",
  deliveryMethods: [],
  referenceName: "",
  referencePhone: "",
  registrationNumber: "",
  website: "",
  agreedToCodeOfConduct: false,
};

const localities = [
  "Koramangala",
  "BTM Layout",
  "HSR Layout",
  "Jayanagar",
  "Indiranagar",
];
const groupTypes = ["NGO", "Mosque", "Community Committee", "Other"];
const mealTypes = ["Sehri", "Iftar", "Both"];
const deliveryMethodOptions = ["Collection point", "Doorstep"];

const inputClass =
  "w-full rounded-2xl border border-ink/20 bg-white px-5 py-3.5 text-ink outline-none transition-colors focus:border-ink focus:ring-2 focus:ring-ink/15";
const sectionClass =
  "space-y-5 rounded-[2rem] border border-ink/10 bg-white/95 p-5 shadow-sm sm:p-7";

function getFormErrors(error: z.ZodError): FormErrors {
  const nextErrors: FormErrors = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field === "string" && field in initialForm) {
      nextErrors[field as keyof OrganizerRegistrationForm] ??= issue.message;
    }
  }
  return nextErrors;
}

export default function OrganizerRegistration() {
  const [form, setForm] = useState<OrganizerRegistrationForm>(initialForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [formMessage, setFormMessage] = useState("");

  function setField<K extends keyof OrganizerRegistrationForm>(
    key: K,
    value: OrganizerRegistrationForm[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setFormMessage("");
  }

  function toggleSelection(
    key: "localities" | "deliveryMethods",
    value: string,
  ) {
    const selected = form[key];
    setField(
      key,
      selected.includes(value)
        ? selected.filter((item) => item !== value)
        : [...selected, value],
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormMessage("");

    const result = organiserRegistrationSchema.safeParse(form);
    if (!result.success) {
      setErrors(getFormErrors(result.error));
      return;
    }

    setErrors({});
    setFormMessage("All fields are valid. The form has not been submitted yet.");
  }

  return (
    <div className="min-h-screen bg-[#faf8fc] font-sans text-ink">
      <header className="flex items-center justify-between gap-4 px-5 py-6 sm:px-10">
        <Logo compact />
        <Link
          to="/login"
          className="text-right text-sm font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink sm:text-base"
        >
          Already have an account? Log in
        </Link>
      </header>

      <main className="mx-auto w-full max-w-3xl space-y-8 px-5 pb-16 sm:px-8">
        <div className="text-center">
          <h1 className="font-heading text-4xl font-semibold uppercase sm:text-5xl">
            Organizer registration
          </h1>
          <p className="mt-3 text-lg text-ink-soft">
            Tell us about yourself and the meals your group provides.
          </p>
        </div>

        <form noValidate onSubmit={handleSubmit} className="space-y-6">
          <section className={sectionClass}>
            <div>
              <h2 className="font-heading text-2xl font-semibold uppercase">
                Your details
              </h2>
              <p className="mt-1 text-ink-soft">
                How we can contact you about your initiative.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block space-y-2 font-medium">
                <span>Full name</span>
                <input
                  className={inputClass}
                  value={form.name}
                  onChange={(event) =>
                    setField("name", event.currentTarget.value)
                  }
                  autoComplete="name"
                  aria-invalid={Boolean(errors.name)}
                />
                {errors.name && (
                  <span className="block text-sm text-red-800" role="alert">
                    {errors.name}
                  </span>
                )}
              </label>

              <label className="block space-y-2 font-medium">
                <span>Email address</span>
                <input
                  className={inputClass}
                  type="email"
                  value={form.email}
                  onChange={(event) =>
                    setField("email", event.currentTarget.value)
                  }
                  autoComplete="email"
                  aria-invalid={Boolean(errors.email)}
                />
                {errors.email && (
                  <span className="block text-sm text-red-800" role="alert">
                    {errors.email}
                  </span>
                )}
              </label>

              <label className="block space-y-2 font-medium">
                <span>Mobile number</span>
                <input
                  className={inputClass}
                  type="tel"
                  value={form.phone}
                  onChange={(event) =>
                    setField("phone", event.currentTarget.value)
                  }
                  autoComplete="tel-national"
                  aria-invalid={Boolean(errors.phone)}
                />
                {errors.phone && (
                  <span className="block text-sm text-red-800" role="alert">
                    {errors.phone}
                  </span>
                )}
              </label>

              <label className="block space-y-2 font-medium">
                <span>Gender</span>
                <select
                  className={inputClass}
                  value={form.gender}
                  onChange={(event) =>
                    setField("gender", event.currentTarget.value)
                  }
                  aria-invalid={Boolean(errors.gender)}
                >
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
                {errors.gender && (
                  <span className="block text-sm text-red-800" role="alert">
                    {errors.gender}
                  </span>
                )}
              </label>
            </div>
          </section>

          <section className={sectionClass}>
            <div>
              <h2 className="font-heading text-2xl font-semibold uppercase">
                Your organization
              </h2>
              <p className="mt-1 text-ink-soft">
                Share a little about the group behind the meals.
              </p>
            </div>

            <label className="block space-y-2 font-medium">
              <span>Initiative or organization name</span>
              <input
                className={inputClass}
                value={form.initiativeName}
                onChange={(event) =>
                  setField("initiativeName", event.currentTarget.value)
                }
                aria-invalid={Boolean(errors.initiativeName)}
              />
              {errors.initiativeName && (
                <span className="block text-sm text-red-800" role="alert">
                  {errors.initiativeName}
                </span>
              )}
            </label>

            <label className="block space-y-2 font-medium">
              <span>Group type</span>
              <select
                className={inputClass}
                value={form.groupType}
                onChange={(event) =>
                  setField("groupType", event.currentTarget.value)
                }
                aria-invalid={Boolean(errors.groupType)}
              >
                <option value="">Select group type</option>
                {groupTypes.map((groupType) => (
                  <option key={groupType} value={groupType}>
                    {groupType}
                  </option>
                ))}
              </select>
              {errors.groupType && (
                <span className="block text-sm text-red-800" role="alert">
                  {errors.groupType}
                </span>
              )}
            </label>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block space-y-2 font-medium">
                <span>Registration number (optional)</span>
                <input
                  className={inputClass}
                  value={form.registrationNumber}
                  onChange={(event) =>
                    setField("registrationNumber", event.currentTarget.value)
                  }
                />
              </label>

              <label className="block space-y-2 font-medium">
                <span>Website (optional)</span>
                <input
                  className={inputClass}
                  type="url"
                  placeholder="https://example.org"
                  value={form.website}
                  onChange={(event) =>
                    setField("website", event.currentTarget.value)
                  }
                  aria-invalid={Boolean(errors.website)}
                />
                {errors.website && (
                  <span className="block text-sm text-red-800" role="alert">
                    {errors.website}
                  </span>
                )}
              </label>
            </div>
          </section>

          <section className={sectionClass}>
            <div>
              <h2 className="font-heading text-2xl font-semibold uppercase">
                Meal program
              </h2>
              <p className="mt-1 text-ink-soft">
                Tell us where and how many meals your group can provide.
              </p>
            </div>

            <fieldset>
              <legend className="font-medium">Localities served</legend>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {localities.map((locality) => (
                  <label
                    key={locality}
                    className="flex items-center gap-3 rounded-xl border border-ink/10 px-4 py-3"
                  >
                    <input
                      type="checkbox"
                      checked={form.localities.includes(locality)}
                      onChange={() => toggleSelection("localities", locality)}
                      className="size-4 accent-brand"
                    />
                    {locality}
                  </label>
                ))}
              </div>
              {errors.localities && (
                <p className="mt-2 text-sm text-red-800" role="alert">
                  {errors.localities}
                </p>
              )}
            </fieldset>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block space-y-2 font-medium">
                <span>Meals available per day</span>
                <input
                  className={inputClass}
                  type="number"
                  min="1"
                  step="1"
                  value={form.noOfMeals}
                  onChange={(event) =>
                    setField("noOfMeals", event.currentTarget.value)
                  }
                  aria-invalid={Boolean(errors.noOfMeals)}
                />
                {errors.noOfMeals && (
                  <span className="block text-sm text-red-800" role="alert">
                    {errors.noOfMeals}
                  </span>
                )}
              </label>

              <label className="block space-y-2 font-medium">
                <span>Meal type</span>
                <select
                  className={inputClass}
                  value={form.mealType}
                  onChange={(event) =>
                    setField("mealType", event.currentTarget.value)
                  }
                  aria-invalid={Boolean(errors.mealType)}
                >
                  <option value="">Select meal type</option>
                  {mealTypes.map((mealType) => (
                    <option key={mealType} value={mealType}>
                      {mealType}
                    </option>
                  ))}
                </select>
                {errors.mealType && (
                  <span className="block text-sm text-red-800" role="alert">
                    {errors.mealType}
                  </span>
                )}
              </label>
            </div>

            <fieldset>
              <legend className="font-medium">Delivery methods</legend>
              <div className="mt-3 flex flex-wrap gap-3">
                {deliveryMethodOptions.map((method) => (
                  <label
                    key={method}
                    className="flex items-center gap-3 rounded-xl border border-ink/10 px-4 py-3"
                  >
                    <input
                      type="checkbox"
                      checked={form.deliveryMethods.includes(method)}
                      onChange={() =>
                        toggleSelection("deliveryMethods", method)
                      }
                      className="size-4 accent-brand"
                    />
                    {method}
                  </label>
                ))}
              </div>
              {errors.deliveryMethods && (
                <p className="mt-2 text-sm text-red-800" role="alert">
                  {errors.deliveryMethods}
                </p>
              )}
            </fieldset>

            <label className="block space-y-2 font-medium">
              <span>Short description of your work</span>
              <textarea
                className={inputClass}
                rows={4}
                maxLength={500}
                value={form.shortDesc}
                onChange={(event) =>
                  setField("shortDesc", event.currentTarget.value)
                }
                aria-invalid={Boolean(errors.shortDesc)}
              />
              <span className="text-sm font-normal text-ink-soft">
                {form.shortDesc.length}/500 characters
              </span>
              {errors.shortDesc && (
                <span className="block text-sm text-red-800" role="alert">
                  {errors.shortDesc}
                </span>
              )}
            </label>
          </section>

          <section className={sectionClass}>
            <div>
              <h2 className="font-heading text-2xl font-semibold uppercase">
                Reference and agreement
              </h2>
              <p className="mt-1 text-ink-soft">
                Provide someone who can confirm your initiative.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block space-y-2 font-medium">
                <span>Reference name</span>
                <input
                  className={inputClass}
                  value={form.referenceName}
                  onChange={(event) =>
                    setField("referenceName", event.currentTarget.value)
                  }
                  aria-invalid={Boolean(errors.referenceName)}
                />
                {errors.referenceName && (
                  <span className="block text-sm text-red-800" role="alert">
                    {errors.referenceName}
                  </span>
                )}
              </label>

              <label className="block space-y-2 font-medium">
                <span>Reference mobile number</span>
                <input
                  className={inputClass}
                  type="tel"
                  value={form.referencePhone}
                  onChange={(event) =>
                    setField("referencePhone", event.currentTarget.value)
                  }
                  autoComplete="tel-national"
                  aria-invalid={Boolean(errors.referencePhone)}
                />
                {errors.referencePhone && (
                  <span className="block text-sm text-red-800" role="alert">
                    {errors.referencePhone}
                  </span>
                )}
              </label>
            </div>

            <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-mint/50 p-4">
              <input
                type="checkbox"
                checked={form.agreedToCodeOfConduct}
                onChange={(event) =>
                  setField(
                    "agreedToCodeOfConduct",
                    event.currentTarget.checked,
                  )
                }
                className="mt-1 size-4 accent-brand"
                aria-invalid={Boolean(errors.agreedToCodeOfConduct)}
              />
              <span>I agree to follow the code of conduct.</span>
            </label>
            {errors.agreedToCodeOfConduct && (
              <p className="text-sm text-red-800" role="alert">
                {errors.agreedToCodeOfConduct}
              </p>
            )}
          </section>

          {formMessage && (
            <p className="rounded-2xl bg-mint px-5 py-3.5" role="status">
              {formMessage}
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-full bg-brand px-6 py-3.5 font-semibold text-white transition-colors hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand sm:w-auto"
          >
            Check form
          </button>
        </form>
      </main>
    </div>
  );
}
