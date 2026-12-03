"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const initialForm = {
  title: "",
  description: "",
  eventDate: "",
  eventType: "",
  location: "",
  imageUrl: "",
};

export default function CreateEventPage() {
  const router = useRouter();

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // Login করা না থাকলে login page-এ পাঠাবে
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      router.replace("/login");
    }
  }, [router]);

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");

    const token = localStorage.getItem("token");

    if (!token) {
      router.replace("/login");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/events`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(form),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not create the event.");
      }

      setMessage("Event created successfully!");
      setForm(initialForm);

      router.push("/upcoming-events");
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7faf7] px-4 py-12 text-slate-900 dark:bg-slate-950 dark:text-white">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-green-700 dark:text-green-400">
            Share something meaningful
          </p>

          <h1 className="text-3xl font-bold sm:text-4xl">
            Create an Event
          </h1>

          <p className="mt-3 text-slate-600 dark:text-slate-300">
            Bring your community together by creating a new event.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-3xl border border-green-100 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900"
        >
          <div>
            <label className="mb-2 block text-sm font-semibold">
              Event Title
            </label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              required
              placeholder="Enter your event title"
              className="w-full rounded-xl border border-slate-200 bg-transparent px-4 py-3 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100 dark:border-slate-700 dark:focus:ring-green-900"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Description
            </label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              required
              rows={5}
              placeholder="Tell people what your event is about"
              className="w-full resize-y rounded-xl border border-slate-200 bg-transparent px-4 py-3 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100 dark:border-slate-700 dark:focus:ring-green-900"
            />
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Event Date
              </label>
              <input
                type="date"
                name="eventDate"
                value={form.eventDate}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-slate-200 bg-transparent px-4 py-3 outline-none focus:border-green-600 dark:border-slate-700"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Event Type
              </label>
              <select
                name="eventType"
                value={form.eventType}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-slate-200 bg-transparent px-4 py-3 outline-none focus:border-green-600 dark:border-slate-700"
              >
                <option value="">Choose event type</option>
                <option value="Community">Community</option>
                <option value="Workshop">Workshop</option>
                <option value="Fundraiser">Fundraiser</option>
                <option value="Sports">Sports</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Location
            </label>
            <input
              name="location"
              value={form.location}
              onChange={handleChange}
              required
              placeholder="Where will the event take place?"
              className="w-full rounded-xl border border-slate-200 bg-transparent px-4 py-3 outline-none focus:border-green-600 dark:border-slate-700"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Event Image URL
            </label>
            <input
              type="url"
              name="imageUrl"
              value={form.imageUrl}
              onChange={handleChange}
              placeholder="https://example.com/event-image.jpg"
              className="w-full rounded-xl border border-slate-200 bg-transparent px-4 py-3 outline-none focus:border-green-600 dark:border-slate-700"
            />
          </div>

          {message && (
            <p className="rounded-xl bg-green-50 p-3 text-sm text-green-800 dark:bg-green-950 dark:text-green-200">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-green-700 px-6 py-3.5 font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Creating Event..." : "Create Event"}
          </button>
        </form>
      </div>
    </main>
  );
}