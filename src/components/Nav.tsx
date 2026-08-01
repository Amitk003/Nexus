import { Link, NavLink } from "react-router-dom";
import { Phone, MessageSquareText } from "lucide-react";
import { cn } from "../lib/utils";

const links = [
  { to: "/", label: "Home" },
  { to: "/board", label: "Live board" },
  { to: "/provider", label: "For providers" },
  { to: "/inbox", label: "Demo inbox" },
  { to: "/history", label: "History" },
];

export default function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-md">
      <div className="container-nx flex h-14 items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-2" aria-label="Nexus home">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-soft">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z" />
              <path d="M8.5 10.5 11 13l4.5-5" />
            </svg>
          </span>
          <span className="font-display text-lg font-semibold tracking-tight text-foreground">
            Nexus
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                cn(
                  "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <a
          href="sms:+14155550100?body=STATUS"
          className="hidden items-center gap-2 rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground shadow-soft transition-transform hover:-translate-y-px sm:inline-flex"
          aria-label="Text STATUS to check open sites"
        >
          <Phone className="h-3.5 w-3.5" />
          Text STATUS
        </a>
      </div>

      {/* Mobile nav */}
      <nav className="flex items-center gap-1 overflow-x-auto border-t border-border/50 px-2 py-1.5 md:hidden" aria-label="Mobile navigation">
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            className={({ isActive }) =>
              cn(
                "whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )
            }
          >
            {l.label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
