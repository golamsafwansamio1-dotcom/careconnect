export default function Footer() {
  return (
    <footer className="mt-auto bg-[#14251b] text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-4">
        {/* Brand */}
        <div>
          <h2 className="mb-3 text-2xl font-extrabold">
            CareConnect
          </h2>

          <p className="max-w-xs text-sm leading-6 text-green-100/75">
            Discover local community events, meet people, and make a
            positive difference together.
          </p>
        </div>

        {/* Explore */}
        <div>
          <h3 className="mb-4 font-bold">Explore</h3>

          <ul className="space-y-3 text-sm text-green-100/75">
            <li>
              <a href="/" className="transition hover:text-white">
                Home
              </a>
            </li>

            <li>
              <a
                href="/upcoming-events"
                className="transition hover:text-white"
              >
                Upcoming Events
              </a>
            </li>

            <li>
              <a href="/login" className="transition hover:text-white">
                Login
              </a>
            </li>
          </ul>
        </div>

        {/* Get Involved */}
        <div>
          <h3 className="mb-4 font-bold">Get Involved</h3>

          <ul className="space-y-3 text-sm text-green-100/75">
            <li>
              <a href="/signup" className="transition hover:text-white">
                Create an Account
              </a>
            </li>

            <li>
              <a
                href="/create-event"
                className="transition hover:text-white"
              >
                Create an Event
              </a>
            </li>

            <li>
              <a
                href="/joined-events"
                className="transition hover:text-white"
              >
                Joined Events
              </a>
            </li>
          </ul>
        </div>

        {/* Mission */}
        <div>
          <h3 className="mb-4 font-bold">Our Mission</h3>

          <p className="text-sm leading-6 text-green-100/75">
            Helping neighbors connect through meaningful acts of
            kindness and community service.
          </p>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-white/10 px-6 py-5 text-center text-sm text-green-100/60">
        © 2026 CareConnect. Together, we make a difference.
      </div>
    </footer>
  );
}