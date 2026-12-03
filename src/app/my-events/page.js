"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const SERVER_URL = process.env.NEXT_PUBLIC_SERVER_URL;

const emptyForm = {
  title: "",
  description: "",
  location: "",
  eventDate: "",
  eventType: "",
  imageUrl: "",
};

export default function MyEventsPage() {
  const router = useRouter();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [editingId, setEditingId] = useState("");
  const [editForm, setEditForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");

  // Load user's own events
  useEffect(() => {
    async function getMyEvents() {
      const token = localStorage.getItem("token");

      if (!token) {
        router.push("/login");
        return;
      }

      try {
        const response = await fetch(
          `${SERVER_URL}/events/my-events`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load your events"
          );
        }

        setEvents(Array.isArray(data) ? data : data.events || []);
      } catch (err) {
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    }

    getMyEvents();
  }, [router]);

  // Format event date for display
  function formatDate(date) {
    if (!date) return "Date not set";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  // Convert date to YYYY-MM-DD for date input
  function getDateInputValue(date) {
    if (!date) return "";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "";
    }

    const year = parsedDate.getFullYear();
    const month = String(parsedDate.getMonth() + 1).padStart(2, "0");
    const day = String(parsedDate.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  // Open the edit form
  function startEditing(event) {
    setError("");
    setMessage("");
    setEditingId(String(event._id));

    setEditForm({
      title: event.title || "",
      description: event.description || "",
      location: event.location || "",
      eventDate: getDateInputValue(event.eventDate),
      eventType: event.eventType || "",
      imageUrl: event.imageUrl || "",
    });
  }

  // Update form state when typing
  function handleFormChange(event) {
    const { name, value } = event.target;

    setEditForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // Save edited event
  async function handleSaveEdit(event) {
    event.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/login");
      return;
    }

    if (!editForm.title.trim()) {
      setError("Event title is required.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${SERVER_URL}/events/${editingId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            title: editForm.title.trim(),
            description: editForm.description.trim(),
            location: editForm.location.trim(),
            eventDate: editForm.eventDate,
            eventType: editForm.eventType.trim(),
            imageUrl: editForm.imageUrl.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to update event."
        );
      }

      // Update the event in the current list
      setEvents((previous) =>
        previous.map((item) =>
          String(item._id) === String(editingId)
            ? data.event
            : item
        )
      );

      setEditingId("");
      setEditForm(emptyForm);
      setMessage(data.message || "Event updated successfully.");
    } catch (err) {
      setError(err.message || "Could not update event.");
    } finally {
      setSaving(false);
    }
  }

  // Cancel editing
  function cancelEditing() {
    setEditingId("");
    setEditForm(emptyForm);
    setError("");
  }

  // Delete event
  async function handleDeleteEvent(eventId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this event? This cannot be undone."
    );

    if (!confirmed) return;

    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/login");
      return;
    }

    setDeletingId(String(eventId));
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${SERVER_URL}/events/${eventId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to delete event."
        );
      }

      // Remove deleted event from the page
      setEvents((previous) =>
        previous.filter(
          (item) => String(item._id) !== String(eventId)
        )
      );

      if (String(editingId) === String(eventId)) {
        cancelEditing();
      }

      setMessage(data.message || "Event deleted successfully.");
    } catch (err) {
      setError(err.message || "Could not delete event.");
    } finally {
      setDeletingId("");
    }
  }

  return (
    <main className="min-h-screen bg-[#f7faf7] px-4 py-12 text-slate-900 dark:bg-slate-950 dark:text-white">
      <div className="mx-auto max-w-6xl">

        {/* Page Header */}
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-green-700 dark:text-green-400">
              Your community activities
            </p>

            <h1 className="text-3xl font-bold sm:text-4xl">
              My Events
            </h1>

            <p className="mt-3 text-slate-600 dark:text-slate-300">
              Manage and revisit the events you created.
            </p>
          </div>

          <Link
            href="/create-event"
            className="inline-flex w-fit items-center justify-center rounded-xl bg-green-700 px-5 py-3 font-semibold text-white transition hover:bg-green-800"
          >
            + Create Event
          </Link>
        </div>

        {/* Success Message */}
        {message && (
          <p
            role="status"
            className="mb-6 rounded-xl bg-green-50 p-4 text-sm font-medium text-green-800 dark:bg-green-950 dark:text-green-200"
          >
            {message}
          </p>
        )}

        {/* Error Message */}
        {error && (
          <p
            role="alert"
            className="mb-6 rounded-xl bg-red-50 p-4 text-sm font-medium text-red-700 dark:bg-red-950 dark:text-red-200"
          >
            {error}
          </p>
        )}

        {/* Loading */}
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
            <p className="text-slate-600 dark:text-slate-300">
              Loading your events...
            </p>
          </div>
        ) : events.length === 0 ? (
          /* Empty State */
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-slate-700 dark:bg-slate-900">
            <h2 className="text-xl font-semibold">
              You haven't created any events yet
            </h2>

            <p className="mt-2 text-slate-600 dark:text-slate-300">
              Create your first event and bring your community together.
            </p>

            <Link
              href="/create-event"
              className="mt-6 inline-flex rounded-xl bg-green-700 px-5 py-3 font-semibold text-white transition hover:bg-green-800"
            >
              Create Your First Event
            </Link>
          </div>
        ) : (
          /* Event Cards */
          <>
            <p className="mb-5 text-sm text-slate-600 dark:text-slate-300">
              You created {events.length} event
              {events.length === 1 ? "" : "s"}.
            </p>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => (
                <article
                  key={event._id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
                >
                  {/* Event Image */}
                  {event.imageUrl ? (
                    <img
                      src={event.imageUrl}
                      alt={event.title || "Event image"}
                      className="h-48 w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-48 items-center justify-center bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300">
                      No event image
                    </div>
                  )}

                  <div className="p-5">
                    {/* Event Type and Date */}
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      {event.eventType && (
                        <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800 dark:bg-green-900 dark:text-green-200">
                          {event.eventType}
                        </span>
                      )}

                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {formatDate(event.eventDate)}
                      </span>
                    </div>

                    {/* Event Title */}
                    <h2 className="text-xl font-bold">
                      {event.title || "Untitled Event"}
                    </h2>

                    {/* Event Description */}
                    <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                      {event.description || "No description provided."}
                    </p>

                    {/* Event Location */}
                    {event.location && (
                      <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
                        📍 {event.location}
                      </p>
                    )}

                    {/* View Details */}
                    <Link
                      href={`/event-details/${event._id}`}
                      className="mt-5 inline-flex font-semibold text-green-700 hover:text-green-800 dark:text-green-400"
                    >
                      View Details →
                    </Link>

                    {/* Edit and Delete Buttons */}
                    <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => startEditing(event)}
                        disabled={Boolean(deletingId) || saving}
                        className="rounded-lg bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-800 transition hover:bg-blue-200 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-blue-950 dark:text-blue-200 dark:hover:bg-blue-900"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteEvent(event._id)}
                        disabled={
                          deletingId === String(event._id) || saving
                        }
                        className="rounded-lg bg-red-100 px-4 py-2 text-sm font-semibold text-red-800 transition hover:bg-red-200 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-red-950 dark:text-red-200 dark:hover:bg-red-900"
                      >
                        {deletingId === String(event._id)
                          ? "Deleting..."
                          : "Delete"}
                      </button>
                    </div>

                    {/* Edit Form */}
                    {editingId === String(event._id) && (
                      <form
                        onSubmit={handleSaveEdit}
                        className="mt-5 space-y-4 border-t border-slate-100 pt-5 dark:border-slate-800"
                      >
                        <h3 className="font-bold">
                          Edit Event
                        </h3>

                        {/* Title */}
                        <div>
                          <label
                            htmlFor={`title-${event._id}`}
                            className="mb-1 block text-sm font-medium"
                          >
                            Title
                          </label>

                          <input
                            id={`title-${event._id}`}
                            name="title"
                            value={editForm.title}
                            onChange={handleFormChange}
                            required
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none focus:border-green-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                          />
                        </div>

                        {/* Description */}
                        <div>
                          <label
                            htmlFor={`description-${event._id}`}
                            className="mb-1 block text-sm font-medium"
                          >
                            Description
                          </label>

                          <textarea
                            id={`description-${event._id}`}
                            name="description"
                            value={editForm.description}
                            onChange={handleFormChange}
                            rows={4}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none focus:border-green-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                          />
                        </div>

                        {/* Location */}
                        <div>
                          <label
                            htmlFor={`location-${event._id}`}
                            className="mb-1 block text-sm font-medium"
                          >
                            Location
                          </label>

                          <input
                            id={`location-${event._id}`}
                            name="location"
                            value={editForm.location}
                            onChange={handleFormChange}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none focus:border-green-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                          />
                        </div>

                        {/* Date */}
                        <div>
                          <label
                            htmlFor={`eventDate-${event._id}`}
                            className="mb-1 block text-sm font-medium"
                          >
                            Event Date
                          </label>

                          <input
                            id={`eventDate-${event._id}`}
                            name="eventDate"
                            type="date"
                            value={editForm.eventDate}
                            onChange={handleFormChange}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none focus:border-green-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                          />
                        </div>

                        {/* Event Type */}
                        <div>
                          <label
                            htmlFor={`eventType-${event._id}`}
                            className="mb-1 block text-sm font-medium"
                          >
                            Event Type
                          </label>

                          <input
                            id={`eventType-${event._id}`}
                            name="eventType"
                            value={editForm.eventType}
                            onChange={handleFormChange}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none focus:border-green-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                          />
                        </div>

                        {/* Image URL */}
                        <div>
                          <label
                            htmlFor={`imageUrl-${event._id}`}
                            className="mb-1 block text-sm font-medium"
                          >
                            Image URL
                          </label>

                          <input
                            id={`imageUrl-${event._id}`}
                            name="imageUrl"
                            type="url"
                            value={editForm.imageUrl}
                            onChange={handleFormChange}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none focus:border-green-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                          />
                        </div>

                        {/* Save and Cancel */}
                        <div className="flex flex-wrap gap-3">
                          <button
                            type="submit"
                            disabled={saving}
                            className="rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {saving ? "Saving..." : "Save Changes"}
                          </button>

                          <button
                            type="button"
                            onClick={cancelEditing}
                            disabled={saving}
                            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:hover:bg-slate-800"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}