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
  | { status: "sent"; notice?: string }
  | { status: "error"; message: string };

const DEFAULT_WEB3FORMS_KEY = "f944b378-a29d-482d-881c-896e58278c38";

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

  const customEndpoint = import.meta.env.VITE_CONTACT_ENDPOINT as
    | string
    | undefined;
  const web3FormsKey = import.meta.env.VITE_WEB3FORMS_KEY as string | undefined;

  const trimmedCustomEndpoint = customEndpoint?.trim();
  const trimmedWeb3Key = web3FormsKey?.trim() || DEFAULT_WEB3FORMS_KEY;

  const targetEndpoint =
    trimmedCustomEndpoint || "https://api.web3forms.com/submit";

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();
    const chosenProject = projectType || "General Inquiry";

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setSubmitState({
        status: "error",
        message: "Please fill in your name, email address, and message.",
      });
      return;
    }

    setSubmitState({ status: "submitting" });

    try {
      const payload: Record<string, string> = trimmedWeb3Key
        ? {
            access_key: trimmedWeb3Key,
            name: trimmedName,
            email: trimmedEmail,
            replyto: trimmedEmail,
            from_name: "Zayne Studio Portfolio",
            subject: `New Portfolio Inquiry from ${trimmedName} — ${chosenProject}`,
            projectType: chosenProject,
            message: trimmedMessage,
          }
        : trimmedCustomEndpoint
          ? {
              name: trimmedName,
              email: trimmedEmail,
              projectType: chosenProject,
              message: trimmedMessage,
            }
          : {
              name: trimmedName,
              email: trimmedEmail,
              projectType: chosenProject,
              message: trimmedMessage,
              _subject: `New Portfolio Inquiry from ${trimmedName} — ${chosenProject}`,
              _replyto: trimmedEmail,
              _template: "table",
            };

      const res = await fetch(targetEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = (await res.json().catch(() => null)) as {
        success?: boolean | string;
        message?: string;
      } | null;

      const failed =
        !res.ok ||
        data?.success === false ||
        data?.success === "false";

      if (failed) {
        const rawMsg = data?.message ?? "";
        if (/activat|confirm|verify/i.test(rawMsg)) {
          setSubmitState({
            status: "sent",
            notice: `Verification email sent to ${STUDIO_CONTACT.email}. Click the one-time activation link in that inbox once to enable instant form forwarding.`,
          });
          return;
        }
        throw new Error(
          rawMsg || "Unable to send message right now. Please try again."
        );
      }

      setSubmitState({ status: "sent" });
      setName("");
      setEmail("");
      setProjectType("");
      setMessage("");
    } catch (err) {
      const rawMessage = err instanceof Error ? err.message : "";
      const friendlyMessage =
        !rawMessage || /failed to fetch|networkerror|load failed/i.test(rawMessage)
          ? "Could not reach the mail relay right now. Please send directly using the email link below."
          : rawMessage;
      setSubmitState({
        status: "error",
        message: friendlyMessage,
      });
    }
  };

  const mailtoHref = `mailto:${STUDIO_CONTACT.email}?subject=${encodeURIComponent(
    `Portfolio Inquiry from ${name.trim() || "Client"}`
  )}&body=${encodeURIComponent(
    `${message.trim()}\n\nReply to: ${email.trim()}`
  )}`;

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
                    <SelectItem value="Graphic Design">Graphic Design</SelectItem>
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

              <Button
                type="submit"
                className="w-full"
                disabled={submitState.status === "submitting"}
              >
                <Send className="h-4 w-4" />
                {submitState.status === "submitting"
                  ? "Sending..."
                  : "Send message"}
              </Button>

              {submitState.status === "sent" && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 rounded-md border border-primary/35 bg-background p-3.5 text-sm text-foreground"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span>
                    {submitState.notice ??
                      "Message sent! Dir.Zayne will get back to you within 24 hours."}
                  </span>
                </div>
              )}

              {submitState.status === "error" && (
                <div
                  role="alert"
                  className="space-y-2 rounded-md border border-red-500/30 bg-red-950/20 p-3.5 text-sm text-red-300"
                >
                  <p>{submitState.message}</p>
                  <a
                    href={mailtoHref}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Send directly via your email app ({STUDIO_CONTACT.email})
                  </a>
                </div>
              )}
            </form>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
