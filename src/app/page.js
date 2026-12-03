"use client";

import { useEffect, useState } from "react";

const features = [
  {
    icon: "🌱",
    title: "Make a Difference",
    description:
      "Take part in meaningful activities that make your community better.",
  },
  {
    icon: "🤝",
    title: "Meet Your Neighbors",
    description:
      "Connect with people who care about the same causes as you.",
  },
  {
    icon: "💚",
    title: "Create an Event",
    description:
      "Start your own community event and invite others to join you.",
  },
];

const galleryItems = [
  {
    title: "Clean Neighborhoods",
    description: "Small actions create cleaner, healthier communities.",
    icon: "🧹",
    color: "from-lime-100 to-green-200",
  },
  {
    title: "Support Each Other",
    description: "Bring people together through kindness and care.",
    icon: "🫶",
    color: "from-amber-100 to-orange-200",
  },
  {
    title: "Grow Together",
    description: "Make your neighborhood greener, one plant at a time.",
    icon: "🌳",
    color: "from-emerald-100 to-teal-200",
  },
];

export default function HomePage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function fetchEvents() {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_SERVER_URL}/events`
        );

        if (!response.ok) {
          throw new Error("Could not load events");
        }

        const data = await response.json();

        const eventList = Array.isArray(data)
          ? data
          : data.events || [];

        const upcomingEvents = eventList
          .filter((event) => {
            return event.date && new Date(event.date) >= new Date();
          })
          .sort(
            (a, b) =>
              new Date(a.date).getTime() -
              new Date(b.date).getTime()
          )
          .slice(0, 6);

        setEvents(upcomingEvents);
      } catch (error) {
        console.error("Error loading events:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchEvents();
  }, []);

  function handleNewsletterSubmit(e) {
    e.preventDefault();

    if (!email.trim()) {
      setMessage("Please enter your email address.");
      return;
    }

    setMessage("Thanks for your interest in CareConnect!");
    setEmail("");
  }

  return (
    <main className="flex-1 bg-[#f8faf7] text-slate-900">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-lineart-to-br from-[#e8f3e9] via-[#f4f8ef] to-[#fff8e9]">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-green-200/40 blur-3xl" />
        <div className="absolute -bottom-24 left-10 h-72 w-72 rounded-full bg-lime-200/30 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 md:grid-cols-2 md:py-28">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-white/70 px-4 py-2 text-sm font-semibold text-green-800">
              <span className="h-2 w-2 rounded-full bg-green-500" />
              Small acts. Meaningful change.
            </span>

            <h1 className="mt-6 max-w-2xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Together, we can make our{" "}
              <span className="text-green-700">community</span> better.
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
              Discover local events, meet caring people, and turn your
              kindness into real community impact.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <a
                href="/upcoming-events"
                className="rounded-xl bg-green-700 px-6 py-3.5 font-semibold text-white shadow-lg shadow-green-900/15 transition hover:-translate-y-0.5 hover:bg-green-800"
              >
                Explore Events →
              </a>

              <a
                href="/create-event"
                className="rounded-xl border border-green-200 bg-white px-6 py-3.5 font-semibold text-green-800 transition hover:bg-green-50"
              >
                Create an Event
              </a>
            </div>

            <div className="mt-8 flex items-center gap-3 text-sm text-slate-500">
              <span className="flex -space-x-2">
                <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-[#f4f8ef] bg-amber-100">
                  😊
                </span>
                <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-[#f4f8ef] bg-green-100">
                  🌿
                </span>
                <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-[#f4f8ef] bg-sky-100">
                  🤝
                </span>
              </span>
              <span>Neighbors helping neighbors</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-lg">
            <div className="absolute -inset-4 rounded-4xl bg-green-200/40 blur-xl" />

            <div className="relative rounded-4xl border border-white/80 bg-white/80 p-5 shadow-2xl shadow-green-900/10 backdrop-blur">
              <div className="rounded-3xl bg-linear-to-br from-green-700 to-emerald-900 p-8 text-white sm:p-10">
                <div className="text-6xl">🌍</div>

                <p className="mt-8 text-sm font-semibold uppercase tracking-[0.2em] text-green-200">
                  CareConnect Community
                </p>

                <h2 className="mt-3 text-3xl font-bold leading-tight">
                  Be the reason someone smiles today.
                </h2>

                <p className="mt-4 leading-7 text-green-50/80">
                  Join local people working together for a kinder,
                  greener, and stronger community.
                </p>

                <div className="mt-8 flex items-center justify-between border-t border-white/20 pt-5">
                  <span className="text-sm text-green-100">
                    Every little action matters
                  </span>
                  <span className="text-2xl">💚</span>
                </div>
              </div>
            </div>

            <div className="absolute -bottom-5 -left-5 rounded-2xl border border-green-100 bg-white px-5 py-4 shadow-lg">
              <p className="text-sm font-bold text-green-800">
                Kindness starts here
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Join your local community
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-green-700">
            What we do
          </p>

          <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
            Good things happen when we connect
          </h2>

          <p className="mt-4 leading-7 text-slate-600">
            Find simple ways to get involved and make a positive
            difference in your neighborhood.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border border-green-100 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-green-50 text-3xl">
                {feature.icon}
              </div>

              <h3 className="mt-5 text-xl font-bold">
                {feature.title}
              </h3>

              <p className="mt-3 leading-7 text-slate-600">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Events */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-green-700">
                Get involved
              </p>

              <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
                Upcoming community events
              </h2>

              <p className="mt-4 max-w-xl leading-7 text-slate-600">
                Discover upcoming opportunities to help, connect, and
                make a difference.
              </p>
            </div>

            <a
              href="/upcoming-events"
              className="font-semibold text-green-700 transition hover:text-green-900"
            >
              View all events →
            </a>
          </div>

          {loading ? (
            <p className="mt-10 text-center text-slate-500">
              Loading upcoming events...
            </p>
          ) : events.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-dashed border-green-200 bg-green-50/50 px-6 py-12 text-center">
              <p className="text-lg font-semibold">
                No upcoming events yet
              </p>
              <p className="mt-2 text-slate-600">
                Be the first to create an event for your community.
              </p>
              <a
                href="/create-event"
                className="mt-5 inline-block rounded-xl bg-green-700 px-5 py-3 font-semibold text-white transition hover:bg-green-800"
              >
                Create an Event
              </a>
            </div>
          ) : (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => (
                <article
                  key={event._id}
                  className="overflow-hidden rounded-2xl border border-slate-100 bg-[#fbfcfa] shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  {event.imageUrl ? (
                    <img
                      src={event.imageUrl}
                      alt={event.title || "Community event"}
                      className="h-48 w-full object-cover"
                    />
                  ) : (
                    <div className="grid h-48 place-items-center bg-linear-to-br from-green-100 to-lime-100 text-6xl">
                      🌱
                    </div>
                  )}

                  <div className="p-5">
                    <span className="inline-block rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-800">
                      {event.type || "Community Event"}
                    </span>

                    <h3 className="mt-3 line-clamp-2 text-xl font-bold">
                      {event.title || "Community Event"}
                    </h3>

                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">
                      {event.description ||
                        "Join your community and make a positive difference."}
                    </p>

                    <div className="mt-4 space-y-2 text-sm text-slate-500">
                      <p>
                        📅{" "}
                        {event.date
                          ? new Date(event.date).toLocaleDateString()
                          : "Date not available"}
                      </p>

                      <p className="truncate">
                        📍 {event.location || "Location not available"}
                      </p>
                    </div>

                    <a
                      href={`/event-details/${event._id}`}
                      className="mt-5 inline-flex font-semibold text-green-700 transition hover:text-green-900"
                    >
                      View Details →
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Community Gallery */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-green-700">
            Our community
          </p>

          <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
            Little actions, lasting impact
          </h2>

          <p className="mt-4 leading-7 text-slate-600">
            Every volunteer, every helping hand, and every shared moment
            brings us closer together.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {galleryItems.map((item) => (
            <div
              key={item.title}
              className={`rounded-3xl bg-linear-to-br ${item.color} p-8`}
            >
              <div className="grid h-24 place-items-center rounded-2xl bg-white/50 text-6xl">
                {item.icon}
              </div>

              <h3 className="mt-6 text-xl font-bold text-slate-900">
                {item.title}
              </h3>

              <p className="mt-3 leading-7 text-slate-700">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Newsletter */}
      <section className="px-6 pb-20">
        <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl bg-[#14251b] px-6 py-12 text-white sm:px-12 sm:py-16">
          <div className="grid items-center gap-8 md:grid-cols-2">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-green-300">
                Stay connected
              </p>

              <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
                Be part of something good.
              </h2>

              <p className="mt-4 leading-7 text-green-100/75">
                Keep up with community events and find new ways to help
                your neighbors.
              </p>
            </div>

            <form
              onSubmit={handleNewsletterSubmit}
              className="flex flex-col gap-3 sm:flex-row"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                aria-label="Email address"
                className="min-w-0 flex-1 rounded-xl border border-white/20 bg-white/10 px-4 py-3.5 text-white outline-none placeholder:text-green-100/50 focus:border-green-300"
                required
              />

              <button
                type="submit"
                className="rounded-xl bg-green-500 px-5 py-3.5 font-bold text-white transition hover:bg-green-400"
              >
                Subscribe
              </button>
            </form>
          </div>

          {message && (
            <p className="mt-4 text-sm text-green-200" role="status">
              {message}
            </p>
          )}
        </div>
      </section>
    </main>
  );
}