import Link from "next/link";

const COLUMNS = [
  {
    title: "Vehicles",
    links: [
      { href: "/models/apex-r1", label: "APEX R1" },
      { href: "/models/apex-x", label: "APEX X" },
      { href: "/models/apex-gt", label: "APEX GT" },
      { href: "/configure", label: "Configurator" },
    ],
  },
  {
    title: "Discover",
    links: [
      { href: "/technology", label: "Technology" },
      { href: "/performance", label: "Performance" },
      { href: "/about", label: "About APEX" },
      { href: "/test-drive", label: "Book a Test Drive" },
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/login", label: "Sign in" },
      { href: "/register", label: "Create account" },
      { href: "/account", label: "My Garage" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-carbon-800 bg-carbon-950">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-4">
          <div>
            <p className="text-display text-xl font-semibold tracking-[0.35em] text-steel-100">
              APEX
            </p>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-steel-400">
              Electric performance, engineered without compromise. Designed
              and built for the roads of tomorrow.
            </p>
          </div>
          {COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-steel-300">
                {column.title}
              </p>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => (
                  <li key={link.href + link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-steel-400 transition-colors hover:text-steel-100"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="hairline mt-14" />
        <div className="mt-6 flex flex-col items-center justify-between gap-3 text-xs text-steel-400 sm:flex-row">
          <p>© {new Date().getFullYear()} APEX Motors. A concept brand demonstration.</p>
          <p className="tracking-[0.2em] uppercase">Drive the future</p>
        </div>
      </div>
    </footer>
  );
}
