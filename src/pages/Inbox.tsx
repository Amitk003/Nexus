import { useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Info, User, Building2, RefreshCcw } from "lucide-react";
import { Button, Card, Skeleton } from "../components/ui";
import { useDocumentTitle } from "../lib/hooks";

interface ThreadMsg {
  id: number;
  from: "user" | "nexus";
  text: string;
  time: string;
  providerName?: string;
}

const QUICK_MESSAGES = [
  "MEALS 24 till 8pm",
  "SHELTER 3 beds",
  "PANT 10 boxes",
  "CLOSED",
  "OPEN till 6",
  "STATUS",
  "STATUS MISSION",
  "HELP",
  "STATUS 94110",
];

export default function Inbox() {
  const providers = useQuery(api.statuses.demoProviderList);
  const processSms = useMutation(api.statuses.processSms);
  const [thread, setThread] = useState<ThreadMsg[]>([]);
  const [sender, setSender] = useState<string>("public");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const idRef = useRef(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  useDocumentTitle("Demo SMS inbox");

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [thread]);

  const senderName = providers?.find((p) => p.providerPhone === sender)?.name;

  async function send(body: string) {
    if (!body.trim() || busy) return;
    const now = new Date();
    const from = sender === "public" ? "+14155550100" : (sender ?? "+14155550100");
    setBusy(true);
    setText("");
    setThread((t) => [
      ...t,
      {
        id: ++idRef.current,
        from: "user",
        text: body,
        time: now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
        providerName: senderName,
      },
    ]);
    try {
      const res = await processSms({ from, body });
      setThread((t) => [
        ...t,
        {
          id: ++idRef.current,
          from: "nexus",
          text: res.reply,
          time: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
        },
      ]);
    } catch {
      setThread((t) => [
        ...t,
        {
          id: ++idRef.current,
          from: "nexus",
          text: "\u26a0\ufe0f Something went wrong sending that message. Try again.",
          time: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
        },
      ]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <section className="border-b border-border/60 bg-secondary/30">
        <div className="container-nx py-10">
          <h1 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Demo SMS inbox
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Text as a provider or as the public, right here in the browser. Every message
            runs through the <em>exact same parser and engine</em> as the Twilio webhook \u2014
            what you see is precisely what a real phone would receive.
          </p>
        </div>
      </section>

      <section className="container-nx grid gap-8 py-10 lg:grid-cols-5">
        {/* Phone frame */}
        <div className="lg:col-span-3">
          <div className="card-nx overflow-hidden">
            {/* Sender selector */}
            <div className="flex flex-wrap items-center gap-2 border-b border-border/70 bg-secondary/40 px-4 py-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                <User className="h-3.5 w-3.5" /> Sending as:
              </span>
              <select
                value={sender}
                onChange={(e) => setSender(e.target.value)}
                className="input-nx max-w-[220px] py-1.5 text-xs"
                aria-label="Select sender"
              >
                <option value="public">\ud83d\udcf1 Public (anyone)</option>
                {providers?.map((p) => (
                  <option key={p.resourceId} value={p.providerPhone ?? ""}>
                    \ud83c\udfe2 {p.name}
                  </option>
                ))}
              </select>
              {senderName && (
                <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary">
                  <Building2 className="h-3 w-3" /> registered provider
                </span>
              )}
            </div>

            {/* Thread */}
            <div ref={scrollRef} className="flex h-[420px] flex-col gap-2.5 overflow-y-auto bg-background px-4 py-4" role="log" aria-label="SMS conversation">
              {thread.length === 0 && (
                <div className="m-auto max-w-xs text-center">
                  <p className="text-sm font-medium text-foreground">Start the demo here</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Pick a provider above (e.g. St. Anthony&rsquo;s) and send{" "}
                    <span className="font-mono text-foreground/80">MEALS 24 till 8pm</span>,
                    or text as the public and send <span className="font-mono text-foreground/80">STATUS</span>.
                    Watch the live board update in another tab.
                  </p>
                </div>
              )}
              <AnimatePresence initial={false}>
                {thread.map((m) => (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, y: 10, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className={`flex ${m.from === "user" ? "justify-start" : "justify-end"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm shadow-sm ${
                        m.from === "user"
                          ? "rounded-tl-sm bg-secondary text-secondary-foreground"
                          : "rounded-tr-sm bg-primary text-primary-foreground"
                      }`}
                    >
                      {m.providerName && (
                        <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-widest opacity-70">
                          {m.providerName}
                        </p>
                      )}
                      <p className="whitespace-pre-line leading-relaxed">{m.text}</p>
                      <p className={`mt-1 text-right text-[10px] ${m.from === "user" ? "text-secondary-foreground/50" : "text-primary-foreground/60"}`}>
                        {m.time}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              {busy && (
                <div className="flex justify-end">
                  <div className="flex items-center gap-1.5 rounded-2xl rounded-tr-sm bg-primary/80 px-4 py-3" aria-label="Sending message">
                    <span className="h-1.5 w-1.5 animate-soft-pulse rounded-full bg-primary-foreground" />
                    <span className="h-1.5 w-1.5 animate-soft-pulse rounded-full bg-primary-foreground" style={{ animationDelay: "0.2s" }} />
                    <span className="h-1.5 w-1.5 animate-soft-pulse rounded-full bg-primary-foreground" style={{ animationDelay: "0.4s" }} />
                  </div>
                </div>
              )}
            </div>

            {/* Quick messages */}
            <div className="flex gap-2 overflow-x-auto border-t border-border/70 bg-secondary/30 px-4 py-2.5">
              {QUICK_MESSAGES.map((q) => (
                <button
                  key={q}
                  onClick={() => send(q)}
                  disabled={busy}
                  className="whitespace-nowrap rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-foreground/80 transition-colors hover:border-ring/50 hover:text-foreground disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Composer */}
            <div className="flex items-center gap-2 border-t border-border/70 bg-background px-4 py-3">
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && send(text)}
                placeholder="Type a text message\u2026"
                className="input-nx"
                aria-label="Type a text message"
              />
              <Button onClick={() => send(text)} disabled={!text.trim() || busy} size="icon" aria-label="Send message" className="h-10 w-10 shrink-0 rounded-full">
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4 lg:col-span-2">
          <Card className="p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Info className="h-4 w-4 text-primary" /> How this maps to real SMS
            </p>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
              <li>Twilio phone number receives your text.</li>
              <li>Twilio POSTs <span className="font-mono text-xs">From + Body</span> to our webhook at <span className="font-mono text-xs">/sms</span>.</li>
              <li>The webhook calls the same <span className="font-mono text-xs">processSms</span> engine this page calls.</li>
              <li>We reply with TwiML; Twilio delivers the reply as SMS.</li>
            </ol>
            <p className="mt-3 rounded-lg bg-accent/15 p-3 text-xs leading-relaxed text-accent-foreground">
              <strong>Demo tip:</strong> open the <a href="/board" className="font-semibold underline">live board</a> in another
              tab, then update a provider here \u2014 the board updates instantly thanks to
              Convex reactive queries.
            </p>
          </Card>

          <Card className="p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <RefreshCcw className="h-4 w-4 text-primary" /> Provider numbers in this demo
            </p>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Each seeded site has a registered provider phone (fictional{" "}
              <span className="font-mono text-foreground/80">+1 415-555-01xx</span> range)
              so updates resolve to the right site. In production, a coordinator would
              register real staff numbers. The public number always works for STATUS and HELP.
            </p>
          </Card>
        </div>
      </section>
    </div>
  );
}
