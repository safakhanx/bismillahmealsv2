import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Bike,
  LockKeyhole,
  MapPin,
  Store,
  Sunrise,
  type LucideIcon,
} from "lucide-react";
import { ArchBackdrop } from "@/components/ArchBackdrop";
import { IslamicPattern } from "@/components/IslamicPattern";
import { Logo } from "@/components/Logo";
import { StarBadge } from "@/components/StarBadge";

type Step = { title: string; text: string; starClass: string };

const steps: Step[] = [
  {
    title: "Register once",
    text: "Share your contact details, where you stay and which meals you need. It takes about three minutes.",
    starClass: "text-lilac",
  },
  {
    title: "Get approved",
    text: "A volunteer from your local organizing team reviews your registration and confirms your area.",
    starClass: "text-[#b8e4ff]",
  },
  {
    title: "Confirm each day",
    text: "Tap to confirm Iftar and Suhoor for the day, so volunteers cook the right amount and nothing goes to waste.",
    starClass: "text-[#ffb8f9]",
  },
];

type Feature = {
  icon: LucideIcon;
  title: string;
  text: string;
  cardClass: string;
};

const features: Feature[] = [
  {
    icon: Bike,
    title: "Doorstep delivery",
    text: "A volunteer brings your meal to your hostel, PG or building gate before Iftar or Suhoor time.",
    cardClass: "bg-lavender",
  },
  {
    icon: Store,
    title: "Collection points",
    text: "Pick up from a nearby masjid, community hall or partner restaurant during a set collection window.",
    cardClass: "bg-sky",
  },
  {
    icon: Sunrise,
    title: "Each meal, your choice",
    text: "Pick one method for Iftar and a different one for Suhoor if that suits your day. Change it any time.",
    cardClass: "bg-pink",
  },
  {
    icon: LockKeyhole,
    title: "Private to your team",
    text: "Only your local organizing team can see your address. Your details are never shown publicly.",
    cardClass: "bg-mint",
  },
];

// Add a new place here and it shows up on the page.
const places = [
  { name: "Koramangala", city: "Bengaluru", cardClass: "bg-lavender-mist" },
  { name: "BTM Layout", city: "Bengaluru", cardClass: "bg-pink/65" },
  { name: "HSR Layout", city: "Bengaluru", cardClass: "bg-mint/60" },
  { name: "Jayanagar", city: "Bengaluru", cardClass: "bg-peach" },
  { name: "Indiranagar", city: "Bengaluru", cardClass: "bg-sky" },
];

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink";

type RegisterButtonProps = {
  label?: string;
  onDark?: boolean; // plum is hard to see on black, so use lavender there
};

function RegisterButton({
  label = "Register for meals",
  onDark = false,
}: RegisterButtonProps) {
  return (
    <Link
      to="/register-beneficiary"
      className={`inline-flex items-center justify-center gap-3 rounded-full px-6 py-3.5 font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 ${
        onDark
          ? "bg-lavender text-ink hover:bg-lilac focus-visible:outline-lavender"
          : "bg-brand text-white hover:bg-brand-dark focus-visible:outline-brand"
      }`}
    >
      {label}
      <ArrowUpRight aria-hidden="true" className="size-4" />
    </Link>
  );
}

// The dark pill that drops in once the visitor scrolls past the header.
function FloatingNav() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 500);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      inert={!visible}
      className={`fixed inset-x-0 top-3 z-50 mx-auto flex w-fit items-center gap-6 rounded-full bg-ink py-2 pr-2 pl-4 text-paper shadow-xl shadow-ink/20 transition duration-300 motion-reduce:transition-none sm:gap-12 ${
        visible ? "" : "-translate-y-24 opacity-0"
      }`}
    >
      <Logo compact />
      <RegisterButton label="Register" onDark />
    </div>
  );
}

export default function Landing() {
  return (
    <div className="min-h-screen overflow-x-clip bg-paper font-sans text-ink">
      <FloatingNav />

      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-[#faf8fc]">
        <IslamicPattern className="-z-20 mask-[linear-gradient(to_bottom,transparent_60px,black_420px)] text-[#e7e2ec]" />
        <ArchBackdrop className="top-24 bottom-0 left-1/2 -z-10 w-[min(90vw,38rem)] -translate-x-1/2 text-lavender sm:top-16 sm:w-[min(82vw,68rem)]" />
        <div className="bg-grain pointer-events-none absolute inset-0 -z-10" />

        <header className="flex items-center justify-between gap-6 px-5 py-6 sm:px-10">
          <Logo />
          <nav className="flex items-center gap-8 font-medium">
            <a href="#how-it-works" className={`hidden hover:underline lg:inline ${focusRing}`}>
              How it works
            </a>
            <a href="#where" className={`hidden hover:underline lg:inline ${focusRing}`}>
              Where we serve
            </a>
            <Link to="/login" className={`whitespace-nowrap hover:underline ${focusRing}`}>
              Log in
            </Link>
            <span className="hidden md:block">
              <RegisterButton />
            </span>
          </nav>
        </header>

        <div className="mx-auto flex max-w-4xl flex-col items-center px-6 pt-36 pb-20 text-center lg:pb-24">
          <p className="text-lg font-medium text-ink-soft">
            Free Iftar and Suhoor, away from home
          </p>
          <h1 className="mt-5 font-heading text-[clamp(2.5rem,5vw,4.25rem)] leading-[0.95] font-semibold text-balance uppercase">
        A place at the table<br /> this Ramadan
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-pretty sm:text-xl">
            Local volunteers organise free meals for people living in hostels,
            PGs and rented rooms. Register once, then confirm what you need each
            day.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <RegisterButton />
            <Link
              to="/login"
              className={`rounded-full bg-ink px-6 py-3.5 font-semibold text-paper transition-colors hover:bg-ink/85 ${focusRing}`}
            >
              Log in
            </Link>
          </div>
          <p className="mt-6 text-ink-soft">
            Always free. Your address is only seen by your organizing team.
          </p>
        </div>
      </section>

      {/* How it works + features share the grainy paper background */}
      <div className="bg-grain">
        <section
          id="how-it-works"
          className="mx-auto max-w-7xl scroll-mt-20 px-5 pt-24 sm:px-8"
        >
          <h2 className="font-heading text-4xl font-semibold uppercase sm:text-5xl">
            Three steps, then a tap a day
          </h2>

          <ol className="mt-10 grid rounded-[2.5rem] bg-lavender-mist px-7 py-4 md:grid-cols-3 md:px-4 md:py-12">
            {steps.map(({ title, text, starClass }, index) => (
              <li
                key={title}
                className="border-ink/12 py-8 not-first:border-t md:px-8 md:py-0 md:not-first:border-t-0 md:not-first:border-l"
              >
                <StarBadge className={`size-20 ${starClass}`}>
                  <span className="font-heading text-4xl font-semibold">
                    {index + 1}
                  </span>
                </StarBadge>
                <h3 className="mt-7 font-heading text-2xl font-semibold uppercase">
                  {title}
                </h3>
                <p className="mt-3 text-lg leading-relaxed text-ink-soft">
                  {text}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
          <h2 className="font-heading text-4xl font-semibold uppercase sm:text-5xl">
            Receive your meals your way
          </h2>

          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map(({ icon: Icon, title, text, cardClass }) => (
              <li
                key={title}
                className={`rounded-3xl p-7 pb-10 transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-ink/10 motion-reduce:transform-none ${cardClass}`}
              >
                <StarBadge className="size-20 text-paper">
                  <Icon aria-hidden="true" className="size-8" strokeWidth={1.75} />
                </StarBadge>
                <h3 className="mt-10 font-heading text-2xl leading-none font-semibold uppercase">
                  {title}
                </h3>
                <p className="mt-4 text-lg leading-relaxed text-ink/80">{text}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Where we serve */}
      <section id="where" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-24 sm:px-8">
        <h2 className="font-heading text-4xl font-semibold uppercase sm:text-5xl">
          Where we serve
        </h2>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink-soft">
          Each area has its own team of volunteers. Choose yours when you
          register.
        </p>

        <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {places.map(({ name, city, cardClass }) => (
            <li key={name} className={`rounded-3xl p-5 pb-8 sm:p-6 sm:pb-10 ${cardClass}`}>
              <StarBadge className="size-14 text-paper">
                <MapPin aria-hidden="true" className="size-5" strokeWidth={1.75} />
              </StarBadge>
              <h3 className="mt-5 text-xl font-semibold">{name}</h3>
              <p className="mt-1 text-ink-soft">{city}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Closing call to action */}
      <section className="px-3 pb-3 sm:px-5 sm:pb-5">
        <div className="relative isolate overflow-hidden rounded-[2.5rem] bg-ink px-6 py-20 text-center text-paper sm:py-28">
          <IslamicPattern className="-z-10 text-white/5" />
          <blockquote className="mx-auto mb-9 max-w-3xl">
            <p className="font-heading text-2xl leading-relaxed text-paper sm:text-3xl">
              The Messenger of Allah ﷺ said: “Whoever provides food for a fasting person to break their fast
              will have a reward like theirs, without diminishing the fasting
              person’s reward.”
            </p>
            <p className="mt-4 text-sm font-semibold tracking-wide text-paper/75">
              <cite className="not-italic">
                <a
                  href="https://sunnah.com/tirmidhi:807"
                  target="_blank"
                  rel="noreferrer"
                  className="underline underline-offset-4 hover:decoration-2"
                >
                  Jami` at-Tirmidhi 807
                </a>
              </cite>
            </p>
          </blockquote>
          <RegisterButton onDark />
        </div>
      </section>

      <footer className="mx-auto flex max-w-7xl flex-wrap justify-between gap-x-8 gap-y-2 px-5 py-8 text-ink-soft sm:px-8">
        <p>Bismillah Meals. Run by volunteers in your local community.</p>
        <p>Your details are never shown publicly.</p>
      </footer>
    </div>
  );
}
