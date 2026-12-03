"use client";

import { Suspense } from "react";
import EventDetailsContent from "./EventDetailsContent";

export default function EventDetails() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#f8faf7] px-6 py-20">
          <p className="text-center font-medium text-slate-500">
            Loading event details...
          </p>
        </main>
      }
    >
      <EventDetailsContent />
    </Suspense>
  );
}