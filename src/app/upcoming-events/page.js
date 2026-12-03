"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

const SERVER_URL = process.env.NEXT_PUBLIC_SERVER_URL;

export default function UpcomingEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState("All");

  useEffect(() => {
    async function loadEvents() {
      const token = localStorage.getItem("token");

      // Login না থাকলে login page-এ পাঠাবে
      if (!token) {
        window.location.href = "/login";
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${SERVER_URL}/events`);

        if (response.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          window.location.href = "/login";
          return;
        }

        if (!response.ok) {
          throw new Error("Could not load events.");
        }

        const data = await response.json();

        const eventList = Array.isArray(data)
          ? data
          : data.events || [];

        // আজকের তারিখ
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // শুধু upcoming events
        const upcomingEvents = eventList
          .filter((event) => {
            if (!event.eventDate) return false;

            const eventDate = new Date(event.eventDate);

            if (Number.isNaN(eventDate.getTime())) {
              return false;
            }

            eventDate.setHours(0, 0, 0, 0);

            return eventDate >= today;
          })
          .sort(
            (a, b) =>
              new Date(a.eventDate) - new Date(b.eventDate)
          );

        setEvents(upcomingEvents);
      } catch (error) {
        console.error("Failed to load events:", error);
        setError("Events load করা যায়নি। আবার চেষ্টা করো।");
      } finally {
        setLoading(false);
      }
    }

    loadEvents();
  }, []);

  // Event type অনুযায়ী filter options তৈরি
  const eventTypes = useMemo(() => {
    return [
      "All",
      ...new Set(
        events
          .map((event) => event.eventType)
          .filter(Boolean)
      ),
    ];
  }, [events]);

  // Search এবং type filter
  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const searchText = search.toLowerCase().trim();

      const matchesSearch = [
        event.title,
        event.description,
        event.location,
        event.eventType,
      ]
        .filter(Boolean)
        .some((value) =>
          value.toLowerCase().includes(searchText)
        );

      const matchesType =
        selectedType === "All" ||
        event.eventType === selectedType;

      return matchesSearch && matchesType;
    });
  }, [events, search, selectedType]);

  // Date format
  function formatDate(date) {
    if (!date) return "Date not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date not available";
    }

    return parsedDate.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  return (
    <main className="min-h-screen bg-[#f8faf7] text-slate-900">
      {/* Page Header */}
      <section className="bg-linear-to-br from-[#e8f3e9] via-[#f4f8ef] to-[#fff8e9]">
        <div className="mx-auto max-w-7xl px-6 py-16 sm:py-20">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-green-700">
            Discover · Connect · Make a difference
          </p>

          <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">
            Upcoming{" "}
            <span className="text-green-700">Events</span>
          </h1>

          <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-600">
            Find community activities near you and join people who
            want to make a positive difference.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/create-event"
              className="rounded-xl bg-green-700 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-green-800"
            >
              + Create an Event
            </Link>

            <Link
              href="/"
              className="rounded-xl border border-green-200 bg-white px-5 py-3 font-semibold text-green-800 transition hover:bg-green-50"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </section>

      {/* Events Section */}
      <section className="mx-auto max-w-7xl px-6 py-14 sm:py-16">
        {/* Search and Filter */}
        <div className="mb-8 flex flex-col gap-4 md:flex-row">
          <div className="relative flex-1">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg">
              🔍
            </span>

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by event, location, or type..."
              aria-label="Search events"
              className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-12 pr-4 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
            />
          </div>

          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            aria-label="Filter by event type"
            className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100 md:min-w-52"
          >
            {eventTypes.map((type) => (
              <option key={type} value={type}>
                {type === "All" ? "All Event Types" : type}
              </option>
            ))}
          </select>
        </div>

        {/* Results Heading */}
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold sm:text-2xl">
            Find an opportunity
          </h2>

          {!loading && !error && (
            <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-800">
              {filteredEvents.length} events
            </span>
          )}
        </div>

        {/* Loading */}
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="animate-pulse overflow-hidden rounded-2xl border border-slate-100 bg-white"
              >
                <div className="h-48 bg-slate-200" />

                <div className="space-y-3 p-5">
                  <div className="h-4 w-1/3 rounded bg-slate-200" />
                  <div className="h-6 w-3/4 rounded bg-slate-200" />
                  <div className="h-4 w-full rounded bg-slate-200" />
                  <div className="h-10 w-1/2 rounded bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          /* Error */
          <div className="rounded-2xl border border-red-100 bg-red-50 p-8 text-center">
            <p className="font-semibold text-red-700">{error}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-lg bg-red-600 px-5 py-2.5 font-semibold text-white hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        ) : filteredEvents.length === 0 ? (
          /* Empty State */
          <div className="rounded-2xl border border-dashed border-green-200 bg-white px-6 py-14 text-center">
            <div className="text-5xl">🌱</div>

            <h3 className="mt-4 text-xl font-bold">
              No events found
            </h3>

            <p className="mt-2 text-slate-600">
              Try another search or choose a different event type.
            </p>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setSelectedType("All");
              }}
              className="mt-5 rounded-xl bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          /* Event Cards */
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((event) => (
              <article
                key={event._id}
                className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                {/* Event Image */}
                {event.imageUrl ? (
                  <img
                    src={event.imageUrl}
                    alt={event.title || "Community event"}
                    className="h-52 w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="grid h-52 place-items-center bg-linear-to-br from-green-100 to-lime-100 text-6xl">
                    🌿
                  </div>
                )}

                {/* Event Details */}
                <div className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-800">
                      {event.eventType || "Community Event"}
                    </span>

                    <span className="text-sm font-medium text-slate-500">
                      📅 {formatDate(event.eventDate)}
                    </span>
                  </div>

                  <h3 className="mt-4 line-clamp-2 text-xl font-bold">
                    {event.title || "Community Event"}
                  </h3>

                  <p className="mt-3 line-clamp-3 min-h-18 text-sm leading-6 text-slate-600">
                    {event.description ||
                      "Join your community and make a positive difference."}
                  </p>

                  <p className="mt-4 truncate text-sm text-slate-500">
                    📍 {event.location || "Location not available"}
                  </p>

                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <Link
                      href={`/event-details/${event._id}`}
                      className="inline-flex items-center gap-2 font-semibold text-green-700 transition hover:gap-3 hover:text-green-900"
                    >
                      View Details <span>→</span>
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}