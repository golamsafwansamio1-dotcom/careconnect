"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const SERVER_URL = process.env.NEXT_PUBLIC_SERVER_URL;

export default function JoinedEventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [leavingId, setLeavingId] = useState("");

  // Load Joined Events
  useEffect(() => {
    async function loadJoinedEvents() {
      const token = localStorage.getItem("token");

      if (!token) {
        window.location.href = "/login";
        return;
      }

      try {
        setLoading(true);
        setError("");

        // Get all events
        const eventsResponse = await fetch(`${SERVER_URL}/events`);

        if (!eventsResponse.ok) {
          throw new Error("Could not load events.");
        }

        const eventsData = await eventsResponse.json();

        const allEvents = Array.isArray(eventsData)
          ? eventsData
          : eventsData.events || [];

        // Get user's joined events
        const joinedResponse = await fetch(
          `${SERVER_URL}/my-joined-events`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (joinedResponse.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          window.location.href = "/login";
          return;
        }

        if (!joinedResponse.ok) {
          throw new Error("Could not load joined events.");
        }

        const joinedData = await joinedResponse.json();

        const joinedList = Array.isArray(joinedData)
          ? joinedData
          : joinedData.events || [];

        // Match joined event IDs with all events
        const joinedEvents = joinedList
          .map((item) => {
            // If API already returns complete event data
            if (item.event && typeof item.event === "object") {
              return item.event;
            }

            // Find event using eventId or _id
            const eventId =
              item.eventId?._id ||
              item.eventId ||
              item._id;

            return allEvents.find(
              (event) => String(event._id) === String(eventId)
            );
          })
          .filter(Boolean);

        // Remove duplicate events
        const uniqueEvents = [
          ...new Map(
            joinedEvents.map((event) => [
              String(event._id),
              event,
            ])
          ).values(),
        ];

        // Sort by event date
        uniqueEvents.sort(
          (a, b) =>
            new Date(a.eventDate || 0) -
            new Date(b.eventDate || 0)
        );

        setEvents(uniqueEvents);
      } catch (error) {
        console.error("Joined Events Error:", error);
        setError(error.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    }

    loadJoinedEvents();
  }, []);

  // Format Date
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

  // Leave Event
  async function handleLeaveEvent(eventId) {
    const confirmed = window.confirm(
      "Are you sure you want to leave this event?"
    );

    if (!confirmed) return;

    const token = localStorage.getItem("token");

    if (!token) {
      window.location.href = "/login";
      return;
    }

    setLeavingId(String(eventId));
    setError("");

    try {
      const response = await fetch(
        `${SERVER_URL}/events/${eventId}/leave`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not leave event.");
      }

      // Remove the event from the page
      setEvents((previous) =>
        previous.filter(
          (event) => String(event._id) !== String(eventId)
        )
      );
    } catch (error) {
      setError(error.message || "Could not leave event.");
    } finally {
      setLeavingId("");
    }
  }

  return (
    <main className="min-h-screen bg-[#f8faf7] text-slate-900">
      {/* Header */}
      <section className="bg-linear-to-br from-[#e8f3e9] via-[#f4f8ef] to-[#fff8e9]">
        <div className="mx-auto max-w-7xl px-6 py-16 sm:py-20">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-green-700">
            Your Activities · Your Community
          </p>

          <h1 className="mt-4 text-4xl font-extrabold sm:text-5xl">
            Joined <span className="text-green-700">Events</span>
          </h1>

          <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-600">
            Here you can find all the community events you have joined.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/join-event"
              className="rounded-xl bg-green-700 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-green-800"
            >
              + Join More Events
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

      {/* Joined Events Section */}
      <section className="mx-auto max-w-7xl px-6 py-14 sm:py-16">
        {/* Heading */}
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-xl font-bold sm:text-2xl">
            My Joined Events
          </h2>

          {!loading && !error && (
            <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-800">
              {events.length} events
            </span>
          )}
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 rounded-2xl border border-red-100 bg-red-50 p-5 text-red-700">
            <p className="font-semibold">{error}</p>
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="animate-pulse overflow-hidden rounded-2xl bg-white"
              >
                <div className="h-48 bg-slate-200" />

                <div className="space-y-3 p-5">
                  <div className="h-4 w-1/3 rounded bg-slate-200" />
                  <div className="h-6 w-3/4 rounded bg-slate-200" />
                  <div className="h-4 w-full rounded bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        ) : events.length === 0 ? (
          /* Empty State */
          <div className="rounded-2xl border border-dashed border-green-200 bg-white px-6 py-14 text-center">
            <div className="text-6xl">🌱</div>

            <h3 className="mt-5 text-2xl font-bold">
              No Joined Events Yet
            </h3>

            <p className="mx-auto mt-3 max-w-md text-slate-600">
              You haven't joined any events yet. Explore upcoming events
              and become part of your community.
            </p>

            <Link
              href="/join-event"
              className="mt-6 inline-block rounded-xl bg-green-700 px-6 py-3 font-semibold text-white transition hover:bg-green-800"
            >
              Explore Events
            </Link>
          </div>
        ) : (
          /* Event Cards */
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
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

                  {/* Details and Leave Buttons */}
                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <Link
                      href={`/event-details/${event._id}`}
                      className="inline-flex items-center gap-2 font-semibold text-green-700 transition hover:gap-3 hover:text-green-900"
                    >
                      View Details →
                    </Link>

                    <div className="mt-4 rounded-xl bg-green-50 py-3 text-center font-semibold text-green-800">
                      ✓ Joined
                    </div>

                    <button
                      type="button"
                      onClick={() => handleLeaveEvent(event._id)}
                      disabled={Boolean(leavingId)}
                      className="mt-3 w-full rounded-xl bg-red-100 px-4 py-3 font-semibold text-red-800 transition hover:bg-red-200 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {leavingId === String(event._id)
                        ? "Leaving..."
                        : "Leave Event"}
                    </button>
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