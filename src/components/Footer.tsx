import { Link } from "react-router-dom";
import { HeartHandshake, MessageSquareText, Globe2, MapPinned } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-border/60 bg-secondary/40">
      <div className="container-nx py-10">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <p className="font-display text-xl font-semibold text-foreground">Nexus</p>
            <p className="mt-2 max-w-xs text-sm text-muted-foreground">
              A dead-simple, SMS-first capacity network for food pantries, shelters
              and mutual-aid sites. Built for a hackathon — use it, improve it.
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Explore</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link className="text-foreground/80 hover:text-primary" to="/board">Live board</Link></li>
              <li><Link className="text-foreground/80 hover:text-primary" to="/provider">Provider update form</Link></li>
              <li><Link className="text-foreground/80 hover:text-primary" to="/inbox">Demo SMS inbox</Link></li>
              <li><Link className="text-foreground/80 hover:text-primary" to="/history">Status history</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Credits</p>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2"><MessageSquareText className="h-4 w-4" /> Twilio (SMS)</li>
              <li className="flex items-center gap-2"><MapPinned className="h-4 w-4" /> Leaflet + OpenStreetMap</li>
              <li className="flex items-center gap-2"><Globe2 className="h-4 w-4" /> SF orgs &amp; open data (see README)</li>
              <li className="flex items-center gap-2"><HeartHandshake className="h-4 w-4" /> shadcn/ui, Lucide, Framer Motion, Convex</li>
            </ul>
          </div>
        </div>
        <div className="mt-8 rounded-xl border border-amber-600/25 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-800 dark:text-amber-300">
          <strong>Disclaimer:</strong> Nexus is a community tool, not an official city
          service. Statuses are self-reported by providers and may be out of date —
          always call the site directly to confirm availability. No personal data is
          collected from people seeking help.
        </div>
      </div>
    </footer>
  );
}
