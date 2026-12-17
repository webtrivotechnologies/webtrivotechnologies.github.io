import type { ChangeEvent } from "react";
import { AlertCircle, ArrowRight, Check, Clock, Loader2, Mail, MessageSquare, RotateCcw } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { company, contactServiceOptions, mailtoLink, whatsappLink } from "../data/site";
import { Reveal } from "../lib/hooks";
import { consumePendingService, onServiceSelected } from "../lib/inquiry";
import WhatsAppIcon from "./WhatsAppIcon";

/**
 * Optional form backend (Formspree-compatible JSON endpoint, e.g. https://formspree.io/f/xxxxxxx).
 * Public by design – never put a private API key here. See README "Contact form".
 */
const ENDPOINT = (import.meta.env.VITE_FORM_ENDPOINT as string | undefined)?.trim() || "";

const budgets = ["Under $2,000", "$2,000 – $5,000", "$5,000 – $15,000", "$15,000 – $50,000", "$50,000+", "Not sure yet"];
const timelines = ["As soon as possible", "Within 1 month", "1 – 3 months", "3+ months", "Flexible"];

type Values = {
  name: string; email: string; company: string; country: string; phone: string;
  service: string; budget: string; timeline: string; details: string; website: string;
};
type Errors = Partial<Record<keyof Values, string>>;
type Status = "idle" | "submitting" | "sent" | "error" | "manual";

const empty: Values = { name: "", email: "", company: "", country: "", phone: "", service: "", budget: "", timeline: "", details: "", website: "" };

function validate(values: Values): Errors {
  const errors: Errors = {};
  if (values.name.trim().length < 2) errors.name = "Please enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) errors.email = "Please enter a valid email address, e.g. name@company.com.";
  if (values.phone.trim() && !/^[+()\d\s.-]{7,20}$/.test(values.phone.trim())) errors.phone = "Use digits, spaces, + or - only (7–20 characters).";
  if (!values.service) errors.service = "Please choose the service you need.";
  if (values.details.trim().length < 20) errors.details = "Please describe your project in at least 20 characters.";
  return errors;
}

function summary(values: Values) {
  const lines = [`Name: ${values.name}`, `Email: ${values.email}`];
  if (values.company) lines.push(`Company: ${values.company}`);
  if (values.country) lines.push(`Country: ${values.country}`);
  if (values.phone) lines.push(`Phone / WhatsApp: ${values.phone}`);
  lines.push(`Service: ${values.service}`);
  if (values.budget) lines.push(`Budget: ${values.budget}`);
  if (values.timeline) lines.push(`Timeline: ${values.timeline}`);
  lines.push("", "Project details:", values.details);
  return lines.join("\n");
}

export default function Contact() {
  const [values, setValues] = useState<Values>(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof Values, boolean>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [serverError, setServerError] = useState("");
  const submitting = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  // Pre-select a service chosen from a service card.
  useEffect(() => {
    const pending = consumePendingService();
    if (pending) setValues((current) => ({ ...current, service: pending }));
    return onServiceSelected((service) => {
      setValues((current) => ({ ...current, service }));
      setErrors((current) => ({ ...current, service: undefined }));
    });
  }, []);

  useEffect(() => {
    if (status === "sent" || status === "manual" || status === "error") resultRef.current?.focus();
  }, [status]);

  const set = (name: keyof Values, value: string) => {
    setValues((current) => {
      const next = { ...current, [name]: value };
      if (touched[name] || errors[name]) setErrors(validate(next));
      return next;
    });
  };
  const blur = (name: keyof Values) => {
    setTouched((current) => ({ ...current, [name]: true }));
    setErrors(validate(values));
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting.current) return;
    if (values.website) return; // honeypot – bots fill hidden fields
    const found = validate(values);
    setErrors(found);
    setTouched({ name: true, email: true, phone: true, service: true, details: true });
    const first = Object.keys(found)[0];
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    if (!ENDPOINT) {
      setStatus("manual");
      return;
    }
    submitting.current = true;
    setStatus("submitting");
    setServerError("");
    try {
      const response = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: values.name, email: values.email, company: values.company, country: values.country, phone: values.phone,
          service: values.service, budget: values.budget, timeline: values.timeline, message: values.details,
          _subject: `New project enquiry – ${values.service}`,
        }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.errors?.[0]?.message || data?.error || `The form service responded with status ${response.status}.`);
      }
      setStatus("sent");
    } catch (error) {
      setServerError(error instanceof Error ? error.message : "Network error.");
      setStatus("error");
    } finally {
      submitting.current = false;
    }
  };

  const reset = () => {
    setValues(empty);
    setErrors({});
    setTouched({});
    setStatus("idle");
  };

  const field = (name: keyof Values) => ({
    id: `f-${name}`,
    name,
    value: values[name],
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `e-${name}` : undefined,
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => set(name, event.target.value),
    onBlur: () => blur(name),
  });
  const error = (name: keyof Values) => errors[name] && <p className="field__error" id={`e-${name}`}><AlertCircle size={14} aria-hidden="true" /> {errors[name]}</p>;

  const subject = `Project enquiry – ${values.service || "Webtrivo Technologies"}`;
  const busy = status === "submitting";

  return (
    <section id="contact" className="section contact" aria-labelledby="contact-title">
      <div className="container contact__grid">
        <Reveal className="contact__copy">
          <span className="eyebrow">Contact us</span>
          <h2 id="contact-title">Tell us about your project</h2>
          <p className="lead">Share a few details and we will come back with sensible next steps – usually a short call and a written estimate.</p>
          <ul className="contact__methods">
            <li><a href={mailtoLink("Project enquiry")}><span><Mail size={20} aria-hidden="true" /></span><div><small>Email</small><strong>{company.email}</strong></div></a></li>
            <li><a href={whatsappLink()} target="_blank" rel="noopener noreferrer"><span><WhatsAppIcon size={20} /></span><div><small>WhatsApp</small><strong>+91 74638 67570</strong></div></a></li>
          </ul>
          <ol className="contact__next" aria-label="What happens next">
            <li><MessageSquare size={18} aria-hidden="true" /><span><strong>1. We review your brief</strong> and reply with questions or next steps.</span></li>
            <li><Clock size={18} aria-hidden="true" /><span><strong>2. Discovery call</strong> at a time that suits your time zone.</span></li>
            <li><Check size={18} aria-hidden="true" /><span><strong>3. Written proposal</strong> with scope, timeline and estimate.</span></li>
          </ol>
        </Reveal>

        <Reveal className="contact__card card" index={1}>
          {status === "sent" ? (
            <div className="result result--ok" role="status" tabIndex={-1} ref={resultRef}>
              <svg className="tick" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24" /><path d="M15 27l8 8 15-17" /></svg>
              <h3>Thank you – your enquiry has been sent</h3>
              <p>We have received your project details and will reply to <strong>{values.email}</strong> soon.</p>
              <button type="button" className="btn btn--ghost" onClick={reset}><RotateCcw size={16} aria-hidden="true" /> Send another enquiry</button>
            </div>
          ) : status === "manual" ? (
            <div className="result" role="status" tabIndex={-1} ref={resultRef}>
              <h3>Your enquiry is ready – choose how to send it</h3>
              <p>Direct form delivery is not connected on this website yet, so nothing has been sent. Use either option below – your details are pre-filled.</p>
              <div className="result__actions">
                <a className="btn btn--primary" href={mailtoLink(subject, summary(values))}><Mail size={18} aria-hidden="true" /> Send by email</a>
                <a className="btn btn--ghost" href={whatsappLink(`Hello Webtrivo Technologies, I would like to discuss a project.\n\n${summary(values)}`)} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={18} /> Send via WhatsApp</a>
                <button type="button" className="btn btn--ghost" onClick={() => setStatus("idle")}>Edit my details</button>
              </div>
            </div>
          ) : (
            <form ref={formRef} onSubmit={onSubmit} noValidate aria-busy={busy}>
              {status === "error" && (
                <div className="alert" role="alert" tabIndex={-1} ref={resultRef}>
                  <AlertCircle size={20} aria-hidden="true" />
                  <div>
                    <strong>We could not send your enquiry.</strong>
                    <p>{serverError} Please try again, or contact us directly by <a href={mailtoLink(subject, summary(values))}>email</a> or <a href={whatsappLink()} target="_blank" rel="noopener noreferrer">WhatsApp</a>.</p>
                  </div>
                </div>
              )}
              <div className="form-grid">
                <div className={`field${errors.name ? " has-error" : ""}`}>
                  <label htmlFor="f-name">Full name <span aria-hidden="true">*</span></label>
                  <input {...field("name")} type="text" autoComplete="name" required aria-required="true" disabled={busy} />
                  {error("name")}
                </div>
                <div className={`field${errors.email ? " has-error" : ""}`}>
                  <label htmlFor="f-email">Email address <span aria-hidden="true">*</span></label>
                  <input {...field("email")} type="email" inputMode="email" autoComplete="email" required aria-required="true" disabled={busy} />
                  {error("email")}
                </div>
                <div className="field">
                  <label htmlFor="f-company">Company</label>
                  <input {...field("company")} type="text" autoComplete="organization" disabled={busy} />
                </div>
                <div className="field">
                  <label htmlFor="f-country">Country</label>
                  <input {...field("country")} type="text" autoComplete="country-name" disabled={busy} />
                </div>
                <div className={`field field--full${errors.phone ? " has-error" : ""}`}>
                  <label htmlFor="f-phone">Phone / WhatsApp</label>
                  <input {...field("phone")} type="tel" inputMode="tel" autoComplete="tel" placeholder="+1 555 010 0100" disabled={busy} />
                  {error("phone")}
                </div>
                <div className={`field field--full${errors.service ? " has-error" : ""}`}>
                  <label htmlFor="f-service">Service required <span aria-hidden="true">*</span></label>
                  <select {...field("service")} required aria-required="true" disabled={busy}>
                    <option value="" disabled>Select a service…</option>
                    {contactServiceOptions.map((option) => <option key={option} value={option}>{option}</option>)}
                  </select>
                  {error("service")}
                </div>
                <div className="field">
                  <label htmlFor="f-budget">Estimated budget</label>
                  <select {...field("budget")} disabled={busy}>
                    <option value="">Prefer not to say</option>
                    {budgets.map((option) => <option key={option} value={option}>{option}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="f-timeline">Expected timeline</label>
                  <select {...field("timeline")} disabled={busy}>
                    <option value="">Not decided</option>
                    {timelines.map((option) => <option key={option} value={option}>{option}</option>)}
                  </select>
                </div>
                <div className={`field field--full${errors.details ? " has-error" : ""}`}>
                  <label htmlFor="f-details">Project description <span aria-hidden="true">*</span></label>
                  <textarea {...field("details")} rows={5} required aria-required="true" placeholder="Goals, target users, must-have features, integrations…" disabled={busy} />
                  {error("details")}
                </div>
                <div className="hp" aria-hidden="true">
                  <label htmlFor="f-website">Leave this field empty</label>
                  <input {...field("website")} type="text" tabIndex={-1} autoComplete="off" />
                </div>
              </div>
              <button className="btn btn--primary btn--block" type="submit" disabled={busy}>
                {busy ? <><Loader2 size={18} className="spin" aria-hidden="true" /> Sending…</> : <>Send enquiry <ArrowRight size={18} className="arrow" aria-hidden="true" /></>}
              </button>
              <p className="form-note">We use your details only to respond to your enquiry. Fields marked * are required.</p>
              <p className="sr-only" role="status" aria-live="polite">{busy ? "Sending your enquiry" : ""}</p>
            </form>
          )}
        </Reveal>
      </div>
    </section>
  );
}
