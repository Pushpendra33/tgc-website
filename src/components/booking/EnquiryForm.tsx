"use client";

import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";

export interface EnquiryOption {
  id: string;
  label: string;
}

export function EnquiryForm({
  kinds,
  defaultKind,
  showDate = true,
  showGuests = true,
  messageLabel = "Tell us what you have in mind",
  submitLabel = "Send enquiry",
  extraField,
}: {
  kinds: EnquiryOption[];
  defaultKind?: string;
  showDate?: boolean;
  showGuests?: boolean;
  messageLabel?: string;
  submitLabel?: string;
  extraField?: { name: string; label: string; options?: string[] };
}) {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    const meta: Record<string, string> = {};
    if (extraField) meta[extraField.label] = String(fd.get(extraField.name) || "");
    setState("sending");
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: fd.get("kind"),
          name: fd.get("name"),
          email: fd.get("email") || "",
          phone: fd.get("phone"),
          date: fd.get("date") || undefined,
          guests: fd.get("guests") ? Number(fd.get("guests")) : undefined,
          message: fd.get("message") || undefined,
          meta,
          website: fd.get("website") || "",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setState("sent");
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "That didn't send. Check your connection and try again.");
      setState("idle");
    }
  }

  if (state === "sent") {
    return (
      <div className="panel flex items-start gap-4 p-6" role="status">
        <CheckCircle2 className="mt-0.5 size-7 shrink-0 text-led" aria-hidden />
        <div>
          <h3 className="t-h3">Enquiry sent</h3>
          <p className="mt-1 text-ink-muted">We&apos;ll call you within one working day. A copy is on its way to your inbox.</p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="panel grid gap-4 p-6 sm:grid-cols-2 md:p-7">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <label className={kinds.length > 1 ? "" : "hidden"}>
        <span className="label">What are you planning?</span>
        <select name="kind" className="input" defaultValue={defaultKind ?? kinds[0].id}>
          {kinds.map((k) => (
            <option key={k.id} value={k.id}>
              {k.label}
            </option>
          ))}
        </select>
      </label>
      {extraField && (
        <label>
          <span className="label">{extraField.label}</span>
          {extraField.options ? (
            <select name={extraField.name} className="input">
              {extraField.options.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          ) : (
            <input name={extraField.name} className="input" />
          )}
        </label>
      )}
      <label>
        <span className="label">Full name</span>
        <input name="name" required autoComplete="name" className="input" />
      </label>
      <label>
        <span className="label">Mobile (WhatsApp)</span>
        <input name="phone" required type="tel" inputMode="tel" autoComplete="tel" className="input" />
      </label>
      <label>
        <span className="label">Email</span>
        <input name="email" type="email" autoComplete="email" className="input" />
      </label>
      {showDate && (
        <label>
          <span className="label">Preferred date</span>
          <input name="date" type="date" className="input" />
        </label>
      )}
      {showGuests && (
        <label>
          <span className="label">How many people?</span>
          <input name="guests" type="number" min={1} max={200} className="input" />
        </label>
      )}
      <label className="sm:col-span-2">
        <span className="label">{messageLabel}</span>
        <textarea name="message" className="input min-h-28" maxLength={1500} />
      </label>
      {error && (
        <p role="alert" className="text-sm text-led sm:col-span-2">
          {error}
        </p>
      )}
      <div className="sm:col-span-2">
        <button type="submit" disabled={state === "sending"} className="btn btn-primary disabled:opacity-60">
          {state === "sending" && <Loader2 className="size-4 animate-spin" aria-hidden />}
          {state === "sending" ? "Sending…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
