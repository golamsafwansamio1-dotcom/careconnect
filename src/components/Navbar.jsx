
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [darkNavbar, setDarkNavbar] = useState(false);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    function loadUser() {
      const savedUser = localStorage.getItem("user");

      if (savedUser) {
        try {
          setUser(JSON.parse(savedUser));
          setImageError(false);
        } catch {
          localStorage.removeItem("user");
          setUser(null);
        }
      } else {
        setUser(null);
      }
    }

    const savedNavbarMode = localStorage.getItem("navbarMode");

    if (savedNavbarMode === "dark") {
      setDarkNavbar(true);
    }

    loadUser();

    window.addEventListener("storage", loadUser);
    window.addEventListener("userUpdated", loadUser);

    return () => {
      window.removeEventListener("storage", loadUser);
      window.removeEventListener("userUpdated", loadUser);
    };
  }, []);

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
    setMenuOpen(false);
    setImageError(false);

    router.push("/");
    router.refresh();
  }

  function toggleNavbarColor() {
    const nextMode = darkNavbar ? "green" : "dark";

    localStorage.setItem("navbarMode", nextMode);
    setDarkNavbar(nextMode === "dark");
  }

  const displayName = user?.name || user?.displayName || "User";
  const photoURL = user?.picture || user?.photoURL || "";

  return (
    <header
      className={`sticky top-0 z-50 border-b text-white shadow-md ${
        darkNavbar
          ? "border-gray-800 bg-black"
          : "border-green-800 bg-green-700"
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">

        {/* Logo */}
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-xl font-bold text-green-700">
            C
          </span>

          <span className="text-xl font-extrabold text-white">
            CareConnect
          </span>
        </Link>

        <div className="flex items-center gap-3">

          {/* Navigation Links */}
          <Link
            href="/upcoming-events"
            className="hidden rounded-lg px-3 py-2 font-medium text-white hover:bg-white/15 sm:block"
          >
            Upcoming Events
          </Link>

          <Link
            href="/create-event"
            className="hidden rounded-lg px-3 py-2 font-medium text-white hover:bg-white/15 sm:block"
          >
            Create Event
          </Link>

          <Link
            href="/my-events"
            className="hidden rounded-lg px-3 py-2 font-medium text-white hover:bg-white/15 sm:block"
          >
            My Events
          </Link>

          <Link
            href="/join-event"
            className="hidden rounded-lg px-3 py-2 font-medium text-white hover:bg-white/15 sm:block"
          >
            Join Event
          </Link>

          {/* Navbar Color Button */}
          <button
            type="button"
            onClick={toggleNavbarColor}
            className="rounded-lg border border-white/40 px-3 py-2 text-white hover:bg-white/15"
            aria-label="Change navbar color"
          >
            {darkNavbar ? "🌙" : "☀️"}
          </button>

          {/* User Section */}
          {user ? (
            <div className="relative">

              {/* User Button */}
              <button
                type="button"
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2 rounded-full border border-white/40 p-1 pr-3 hover:bg-white/15"
              >
                {photoURL && !imageError ? (
                  <img
                    src={photoURL}
                    alt={displayName}
                    referrerPolicy="no-referrer"
                    onError={() => setImageError(true)}
                    className="h-10 w-10 shrink-0 rounded-full border-2 border-white object-cover"
                  />
                ) : (
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white font-bold text-green-700">
                    {displayName.charAt(0).toUpperCase()}
                  </span>
                )}

                <span className="hidden max-w-32 truncate text-sm font-semibold text-white sm:block">
                  {displayName}
                </span>
              </button>

              {/* Dropdown Menu */}
              {menuOpen && (
                <div className="absolute right-0 mt-3 w-56 rounded-xl border border-slate-200 bg-white p-2 text-slate-900 shadow-xl">

                  <div className="flex items-center gap-3 px-3 py-2">
                    {photoURL && !imageError ? (
                      <img
                        src={photoURL}
                        alt={displayName}
                        referrerPolicy="no-referrer"
                        onError={() => setImageError(true)}
                        className="h-10 w-10 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-green-100 font-bold text-green-800">
                        {displayName.charAt(0).toUpperCase()}
                      </span>
                    )}

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">
                        {displayName}
                      </p>

                      <p className="truncate text-xs text-gray-500">
                        {user?.email}
                      </p>
                    </div>
                  </div>

                  <div className="my-1 border-t border-slate-200" />

                  <Link
                    href="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm hover:bg-green-50"
                  >
                    My Profile
                  </Link>

                  <Link
                    href="/my-events"
                    onClick={() => setMenuOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm hover:bg-green-50"
                  >
                    My Events
                  </Link>

                  <Link
                    href="/join-event"
                    onClick={() => setMenuOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm hover:bg-green-50"
                  >
                    Join Event
                  </Link>

                  <Link
                    href="/create-event"
                    onClick={() => setMenuOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm hover:bg-green-50"
                  >
                    Create Event
                  </Link>

                  <Link
                    href="/upcoming-events"
                    onClick={() => setMenuOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm hover:bg-green-50"
                  >
                    Upcoming Events
                  </Link>

                  <Link
                    href="/joined-events"
                    onClick={() => setMenuOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm hover:bg-green-50"
                  >
                    Joined Events
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-1 w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-red-600 hover:bg-red-50"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* Login Button */
            <Link
              href="/login"
              className="rounded-lg bg-white px-4 py-2 font-semibold !text-green-700 hover:bg-green-50"
            >
              <span className="!text-green-700">Login</span>
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
