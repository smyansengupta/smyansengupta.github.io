"use client";

import { useForm, ValidationError } from "@formspree/react";

function ContactForm() {
  const [state, handleSubmit] = useForm("mrbyjeka");

  if (state.succeeded) {
    return (
      <div className="contact-card" role="status">
        <p className="label">Sent</p>
        <p className="contact-success">Thanks for reaching out!</p>
        <p>I&apos;ll get back to you soon.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="contact-card contact-form">
      <div className="field-row">
        <div className="field">
          <label htmlFor="name" className="label">
            Name
          </label>
          <input type="text" id="name" name="name" required autoComplete="name" placeholder="Your name" />
        </div>
        <div className="field">
          <label htmlFor="email" className="label">
            Email
          </label>
          <input
            type="email"
            id="email"
            name="email"
            required
            autoComplete="email"
            placeholder="your.email@example.com"
          />
          <ValidationError prefix="Email" field="email" errors={state.errors} className="field-error" />
        </div>
      </div>
      <div className="field">
        <label htmlFor="message" className="label">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          rows={6}
          required
          placeholder="Tell me about your project or just say hello!"
        ></textarea>
        <ValidationError prefix="Message" field="message" errors={state.errors} className="field-error" />
      </div>
      <button type="submit" disabled={state.submitting} className="btn btn-solid">
        {state.submitting ? "Sending..." : "Send message"} <span aria-hidden="true">→</span>
      </button>
    </form>
  );
}

export default ContactForm;
