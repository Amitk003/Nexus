import { Link } from "react-router-dom";
import { Button } from "../components/ui";
import { ArrowRight, MapPin } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_30%,hsl(var(--primary)/0.08),transparent)]" />
      <div className="relative">
        <p className="font-display text-8xl font-bold tracking-tighter text-primary/20">404</p>
        <div className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-soft">
          <MapPin className="h-5 w-5" />
        </div>
      </div>
      <h1 className="relative mt-6 font-display text-2xl font-bold text-foreground">
        Page not found
      </h1>
      <p className="relative mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
        This page doesn&rsquo;t exist yet — or maybe the link changed. Head back
        to the live board and you&rsquo;ll find what you need.
      </p>
      <div className="relative mt-6 flex flex-wrap gap-3">
        <Link to="/board">
          <Button>
            Open the live board <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
        <Link to="/">
          <Button variant="outline">Back to home</Button>
        </Link>
      </div>
    </div>
  );
}
