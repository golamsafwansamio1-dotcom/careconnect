"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const SERVER_URL = process.env.NEXT_PUBLIC_SERVER_URL;

export default function JoinEventPage() {
  const router = useRouter();

  const [events, setEvents] = useState([]);
  const [joinedEventIds, setJoinedEventIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [joiningId, setJoiningId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState("All");

  // Login check এবং Events load
  useEffect(() => {
    async function loadEvents() {
      const token = localStorage.getItem("token");

      // Login না থাকলে login page-এ পাঠাবে
      if (!token) {
        router.replace("/login");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${SERVER_URL}/events`);

        if (!response.ok) {
          throw new Error("Could not load events");
        }

        const data = await response.json();

        const eventList = Array.isArray(data)
          ? data
          : data.events || [];

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const upcomingEvents = eventList
          .filter((event) => {
            if (!event.eventDate) return false;

            const eventDate = new Date(event.eventDate);
            eventDate.setHours(0, 0, 0, 0);

            return eventDate >= today;
          })
          .sort(
            (a, b) =>
              new Date(a.eventDate) - new Date(b.eventDate)
          );

        setEvents(upcomingEvents);

        // Get Joined Events
        const joinedResponse = await fetch(
          `${SERVER_URL}/my-joined-events`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (joinedResponse.ok) {
          const joinedData = await joinedResponse.json();

          const joinedList = Array.isArray(joinedData)
            ? joinedData
            : joinedData.events || [];

          setJoinedEventIds(
            joinedList.map((item) =>
              String(item.eventId || item._id)
            )
          );
        } else if (joinedResponse.status === 401) {
          localStorage.removeItem("token");
          router.replace("/login");
        }
      } catch (error) {
        console.error(error);
        setError("Events load করা যায়নি। আবার চেষ্টা করো।");
      } finally {
        setLoading(false);
      }
    }

    loadEvents();
  }, [router]);

  // Event Types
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

  // Search and Filter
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

  // Format Date
  function formatDate(date) {
    if (!date) return "Date not available";

    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  // Join Event
  async function handleJoinEvent(eventId) {
    const token = localStorage.getItem("token");

    if (!token) {
      router.replace("/login");
      return;
    }

    try {
      setJoiningId(eventId);
      setMessage("");
      setError("");

      const response = await fetch(
        `${SERVER_URL}/events/${eventId}/join`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem("token");
          router.replace("/login");
        }

        throw new Error(data.message || "Could not join event");
      }

      setJoinedEventIds((previous) => [
        ...previous,
        eventId,
      ]);

      setMessage("Successfully joined the event!");
    } catch (error) {
      console.error(error);
      setError(error.message || "Something went wrong");
    } finally {
      setJoiningId("");
    }
  }

  return (
    <main className="min-h-screen bg-[#f8faf7] text-slate-900">

      {/* Header */}
      <section className="bg-linear-to-br from-[#e8f3e9] via-[#f4f8ef] to-[#fff8e9]">
        <div className="mx-auto max-w-7xl px-6 py-16 sm:py-20">

          <p className="text-sm font-bold uppercase tracking-[0.2em] text-green-700">
            Discover · Participate · Connect
          </p>

          <h1 className="mt-4 text-4xl font-extrabold sm:text-5xl">
            Join{" "}
            <span className="text-green-700">Events</span>
          </h1>

          <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-600">
            Explore upcoming community events and join activities
            that make a positive difference.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">

            <Link
              href="/upcoming-events"
              className="rounded-xl bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800"
            >
              Explore Events
            </Link>

            <Link
              href="/"
              className="rounded-xl border border-green-200 bg-white px-5 py-3 font-semibold text-green-800 hover:bg-green-50"
            >
              Back to Home
            </Link>

          </div>
        </div>
      </section>

      {/* Events */}
      <section className="mx-auto max-w-7xl px-6 py-14 sm:py-16">

        {/* Search and Filter */}
        <div className="mb-8 flex flex-col gap-4 md:flex-row">

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search event or location..."
            className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3.5 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
          />

          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 outline-none focus:border-green-500 md:min-w-52"
          >
            {eventTypes.map((type) => (
              <option key={type} value={type}>
                {type === "All" ? "All Event Types" : type}
              </option>
            ))}
          </select>

        </div>

        {/* Message */}
        {message && (
          <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4 font-medium text-green-800">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 font-medium text-red-700">
            {error}
          </div>
        )}

        {/* Heading */}
        <div className="mb-6 flex items-center justify-between">

          <h2 className="text-xl font-bold sm:text-2xl">
            Available Events
          </h2>

          {!loading && (
            <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-800">
              {filteredEvents.length} events
            </span>
          )}

        </div>

        {/* Loading */}
        {loading ? (
          <div className="py-20 text-center">
            <p className="font-semibold text-green-700">
              Loading Events...
            </p>
          </div>
        ) : error && events.length === 0 ? (
          <div className="rounded-2xl bg-white p-10 text-center">
            <p className="font-semibold text-red-600">
              {error}
            </p>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-green-200 bg-white px-6 py-14 text-center">

            <div className="text-5xl">🌱</div>

            <h3 className="mt-4 text-xl font-bold">
              No Events Found
            </h3>

            <p className="mt-2 text-slate-600">
              Try another search or choose a different event type.
            </p>

            <button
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

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {filteredEvents.map((event) => {
              const isJoined = joinedEventIds.includes(
                String(event._id)
              );

              return (
                <article
                  key={event._id}
                  className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >

                  {/* Event Image */}
                  {event.imageUrl ? (
                    <img
                      src={event.imageUrl}
                      alt={event.title || "Community event"}
                      className="h-52 w-full object-cover"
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

                      <span className="text-sm text-slate-500">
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

                    {/* Buttons */}
                    <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4">

                      <Link
                        href={`/event-details/${event._id}`}
                        className="font-semibold text-green-700 hover:text-green-900"
                      >
                        View Details →
                      </Link>

                      {isJoined ? (
                        <button
                          disabled
                          className="w-full cursor-not-allowed rounded-xl bg-gray-100 py-3 font-semibold text-gray-500"
                        >
                          ✓ Already Joined
                        </button>
                      ) : (
                        <button
                          onClick={() =>
                            handleJoinEvent(String(event._id))
                          }
                          disabled={joiningId === String(event._id)}
                          className="w-full rounded-xl bg-green-700 py-3 font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {joiningId === String(event._id)
                            ? "Joining..."
                            : "Join Event"}
                        </button>
                      )}

                    </div>

                  </div>

                </article>
              );
            })}

          </div>
        )}

      </section>
    </main>
  );
}