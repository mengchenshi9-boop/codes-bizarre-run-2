"use client";

import { useState } from "react";
import { siteConfig } from "@/lib/site-config";
import { uiStringsFor } from "@/lib/ui-strings";

/** The contact form. Posts to the site's own Worker, which stores the
 * message in its D1 database and reports back into the status line. */
export function ContactForm() {
  const strings = uiStringsFor(siteConfig.language);
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setSending(true);
    setStatus(strings.contactSending);
    try {
      const response = await fetch("/api/_site/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: String(data.get("email") ?? ""),
          message: String(data.get("message") ?? ""),
        }),
      });
      if (!response.ok) throw new Error(String(response.status));
      setDone(true);
      setStatus(strings.contactStored);
      form.reset();
    } catch {
      setDone(false);
      setStatus(strings.contactFailed);
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="contact-form board" data-shipsite-contact onSubmit={(event) => void onSubmit(event)}>
      <div className="control">
        <label className="field-label" htmlFor="contact-email">{strings.labelEmail}</label>
        <input
          id="contact-email"
          className="tool-input"
          type="email"
          name="email"
          required
          autoComplete="email"
        />
      </div>
      <div className="control">
        <label className="field-label" htmlFor="contact-message">{strings.labelMessage}</label>
        <textarea
          id="contact-message"
          className="tool-input"
          name="message"
          rows={6}
          required
        />
      </div>
      <p className="form-retention">{strings.contactRetention}</p>
      <button className="btn-primary" type="submit" disabled={sending} aria-busy={sending}>
        {sending ? strings.contactSending : strings.submitContact}
      </button>
      <p className="form-status" data-shipsite-status role="status" aria-live="polite" data-done={done ? "true" : undefined}>
        {status}
      </p>
    </form>
  );
}
