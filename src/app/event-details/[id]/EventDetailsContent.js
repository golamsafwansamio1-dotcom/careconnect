
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

const SERVER_URL = process.env.NEXT_PUBLIC_SERVER_URL;

export default function EventDetailsContent() {
  const params = useParams();
  const router = useRouter();

  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Event-এর তথ্য load করা
  useEffect(() => {
    if (!id) return;

    async function loadEvent() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${SERVER_URL}/events`);

        if (!response.ok) {
          throw new Error("Failed to load events.");
        }

        const data = await response.json();

        const eventList = Array.isArray(data)
          ? data
          : data.events || [];

        const selectedEvent = eventList.find(
          (item) => String(item._id) === String(id)
        );

        if (!selectedEvent) {
          setError("এই ID দিয়ে কোনো event পাওয়া যায়নি।");
          setEvent(null);
          return;
        }

        setEvent(selectedEvent);
      } catch (error) {
        console.error("Failed to load event:", error);
        setError(
          "Event load করা যায়নি। Server চালু আছে কি না check করো।"
        );
      } finally {
        setLoading(false);
      }
    }

    loadEvent();
  }, [id]);

  // Join Event
  async function handleJoinEvent() {
    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/login");
      return;
    }

    setJoining(true);
    setMessage("");

    try {
      const response = await fetch(
        `${SERVER_URL}/events/${id}/join`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Event-এ join করা যায়নি।");
        return;
      }

      setMessage(
        data.message || "Successfully joined the event!"
      );
    } catch (error) {
      console.error("Join event error:", error);
      setMessage("Server-এর সঙ্গে যোগাযোগ করা যাচ্ছে না।");
    } finally {
      setJoining(false);
    }
  }

  function formatDate(date) {
    if (!date) return "Date not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f8faf7] px-6 py-20">
        <p className="text-center font-medium text-slate-500">
          Loading event...
        </p>
      </main>
    );
  }

  if (error || !event) {
    return (
      <main className="min-h-screen bg-[#f8faf7] px-6 py-20">
        <div className="mx-auto max-w-xl rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <div className="text-5xl">🔎</div>

          <h1 className="mt-4 text-2xl font-bold">
            Event not found
          </h1>

          <p className="mt-3 text-slate-600">
            {error || "এই event-এর তথ্য পাওয়া যায়নি।"}
          </p>

          <Link
            href="/upcoming-events"
            className="mt-6 inline-block rounded-xl bg-green-700 px-5 py-3 font-semibold text-white transition hover:bg-green-800"
          >
            Back to Upcoming Events
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8faf7] px-6 py-12 text-slate-900 sm:py-16">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/upcoming-events"
          className="inline-flex items-center gap-2 font-semibold text-green-700 transition hover:text-green-900"
        >
          ← Back to Upcoming Events
        </Link>

        <article className="mt-6 overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm">
          {/* Event Image */}
          {event.imageUrl ? (
            <img
              src={event.imageUrl}
              alt={event.title || "Event image"}
              className="h-64 w-full object-cover sm:h-96"
            />
          ) : (
            <div className="grid h-64 place-items-center bg-linear-to-br from-green-100 to-lime-100 text-7xl sm:h-96">
              🌱
            </div>
          )}

          {/* Event Information */}
          <div className="p-6 sm:p-10">
            <span className="inline-block rounded-full bg-green-100 px-3 py-1 text-sm font-bold text-green-800">
              {event.eventType || "Community Event"}
            </span>

            <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">
              {event.title || "Community Event"}
            </h1>

            <div className="mt-6 grid gap-4 rounded-2xl bg-[#f5f8f3] p-5 sm:grid-cols-2">
              <div>
                <p className="text-sm font-semibold text-slate-500">
                  Date
                </p>
                <p className="mt-1 font-bold">
                  📅 {formatDate(event.eventDate)}
                </p>
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-500">
                  Location
                </p>
                <p className="mt-1 font-bold">
                  📍 {event.location || "Location not available"}
                </p>
              </div>
            </div>

            <section className="mt-8">
              <h2 className="text-xl font-bold">
                About this event
              </h2>

              <p className="mt-3 whitespace-pre-line leading-7 text-slate-600">
                {event.description || "No description provided."}
              </p>
            </section>

            <div className="mt-8 border-t border-slate-100 pt-6">
              <button
                onClick={handleJoinEvent}
                disabled={joining}
                className="w-full rounded-xl bg-green-700 px-6 py-3.5 font-bold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {joining ? "Joining..." : "Join This Event"}
              </button>

              {message && (
                <p
                  role="status"
                  className="mt-4 rounded-xl bg-green-50 p-4 text-sm font-medium text-green-800"
                >
                  {message}
                </p>
              )}
            </div>
          </div>
        </article>
      </div>
    </main>
  );
}
