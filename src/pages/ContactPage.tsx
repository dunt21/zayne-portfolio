import { useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { CheckCircle2, Mail, Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { STUDIO_CONTACT } from "@/data/contact";

type SubmitState =
  | { status: "idle" }
  | { status: "submitting" }
  | { status: "sent"; mode: "endpoint" | "local" }
  | { status: "error"; message: string };

export function ContactPage() {
  const [searchParams] = useSearchParams();
  const referencedProject = searchParams.get("project") ?? "";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [projectType, setProjectType] = useState("");
  const [message, setMessage] = useState(
    referencedProject
      ? `Hi Dir.Zayne, I'd like to discuss a project inspired by "${referencedProject}".`
      : "",
  );
  const [submitState, setSubmitState] = useState<SubmitState>({
    status: "idle",
  });

  const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined;
  const web3FormsKey = import.meta.env.VITE_WEB3FORMS_KEY as string | undefined;

  const buildMailtoHref = () => {
    const subject = encodeURIComponent(
      `Project Inquiry${projectType ? ` (${projectType})` : ""} — ${name || "New Client"}`,
    );
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\nProject Type: ${projectType || "Not specified"}\n\n${message}`,
    );
    return `mailto:${STUDIO_CONTACT.email}?subject=${subject}&body=${body}`;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitState({ status: "submitting" });

    if (endpoint) {
      try {
        const payload: Record<string, string> = {
          name,
          email,
          projectType,
          message,
        };
        if (web3FormsKey) {
          payload.access_key = web3FormsKey;
        }

        const res = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
        });

        if (!res.ok) {
          throw new Error("Unable to send message right now.");
        }

        setSubmitState({ status: "sent", mode: "endpoint" });
        setName("");
        setEmail("");
        setProjectType("");
        setMessage("");
        return;
      } catch (err) {
        setSubmitState({
          status: "error",
          message:
            err instanceof Error
              ? err.message
              : "Something went wrong sending your message.",
        });
        return;
      }
    }

    setSubmitState({ status: "sent", mode: "local" });
    setName("");
    setEmail("");
    setProjectType("");
    setMessage("");
  };

  return (
    <section className="py-16 sm:py-20">
      <div className="container grid items-start gap-12 lg:grid-cols-2">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            Contact
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
            Let&apos;s create something bold
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
            Have a project in mind? Tell me about your vision and I&apos;ll get
            back to you within 24 hours.
          </p>

          <ul className="mt-8 space-y-5">
            <li>
              <span className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Email
              </span>
              <a
                href={`mailto:${STUDIO_CONTACT.email}`}
                className="mt-1 inline-block font-medium text-primary hover:underline"
              >
                {STUDIO_CONTACT.email}
              </a>
            </li>
            <li>
              <span className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Location
              </span>
              <span className="mt-1 block text-foreground">
                {STUDIO_CONTACT.location}
              </span>
            </li>
            <li>
              <span className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Response time
              </span>
              <span className="mt-1 block text-foreground">
                {STUDIO_CONTACT.responseTime}
              </span>
            </li>
          </ul>

          <div className="mt-8 flex flex-wrap gap-2.5">
            {STUDIO_CONTACT.socials.map((social) => (
              <Button key={social.label} asChild variant="outline" size="sm">
                <a href={social.href} target="_blank" rel="noopener noreferrer">
                  {social.label}
                </a>
              </Button>
            ))}
          </div>
        </div>

        <Card className="aurora-card">
          <CardContent className="p-7 sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  name="name"
                  required
                  placeholder="Your name"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="project-type">Project type</Label>
                <Select value={projectType} onValueChange={setProjectType}>
                  <SelectTrigger id="project-type">
                    <SelectValue placeholder="Select a service" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Video Editing">Video Editing</SelectItem>
                    <SelectItem value="Motion Design">Motion Design</SelectItem>
                    <SelectItem value="Brand Film / Creative Direction">
                      Brand Film / Creative Direction
                    </SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">Message</Label>
                <Textarea
                  id="message"
                  name="message"
                  required
                  placeholder="Tell me about your project, timeline, and budget…"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Button
                  type="submit"
                  className="flex-1"
                  disabled={submitState.status === "submitting"}
                >
                  <Send className="h-4 w-4" />
                  {submitState.status === "submitting"
                    ? "Sending..."
                    : "Send message"}
                </Button>
                <Button asChild type="button" variant="outline">
                  <a href={buildMailtoHref()}>
                    <Mail className="h-4 w-4" />
                    Email App
                  </a>
                </Button>
              </div>

              {submitState.status === "sent" && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 rounded-md border border-white/15 bg-background p-3.5 text-sm text-foreground"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>
                    {submitState.mode === "endpoint"
                      ? "Message sent! Dir.Zayne will get back to you within 24 hours."
                      : "Inquiry captured! Add VITE_CONTACT_ENDPOINT in .env (Formspree or Web3Forms) to deliver directly, or click Email App."}
                  </span>
                </div>
              )}

              {submitState.status === "error" && (
                <p role="alert" className="text-sm text-red-400">
                  {submitState.message}
                </p>
              )}
            </form>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
