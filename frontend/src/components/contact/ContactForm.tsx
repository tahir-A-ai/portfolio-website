"use client";

import { useId, useState, type ChangeEvent, type FormEvent } from "react";

import { ArrowRight, Check, Spinner } from "@/components/ui/Icons";
import { sendContactMessage } from "@/lib/api-client";
import type { ContactTopic, FieldErrors } from "@/lib/types";

import styles from "./ContactForm.module.css";

type Field = "name" | "email" | "message";
type Values = Record<Field, string>;
type Status = "idle" | "sending" | "sent" | "error";

const EMPTY: Values = { name: "", email: "", message: "" };

const TOPICS: { value: ContactTopic; label: string; placeholder: string }[] = [
  { value: "project", label: "A project", placeholder: "What would you like built, and roughly when?" },
  { value: "research", label: "Research or study", placeholder: "Your lab, programme or scholarship, and what you'd like to discuss…" },
  { value: "other", label: "Something else", placeholder: "A role, a question, or just hello…" },
];
const MESSAGE_MAX = 5000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(values: Values): Partial<Record<Field, string>> {
  const errors: Partial<Record<Field, string>> = {};
  if (values.name.trim().length < 2) errors.name = "Please enter your name.";
  if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = "Please enter a valid email address.";
  if (values.message.trim().length < 10) errors.message = "Please write at least 10 characters.";
  if (values.message.length > MESSAGE_MAX) errors.message = `Please keep it under ${MESSAGE_MAX} characters.`;
  return errors;
}

function firstError(value: string[] | string | undefined): string | undefined {
  if (!value) return undefined;
  return Array.isArray(value) ? value[0] : value;
}

export function ContactForm() {
  const id = useId();
  const [values, setValues] = useState<Values>(EMPTY);
  const [topic, setTopic] = useState<ContactTopic>("project");
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [formError, setFormError] = useState("");

  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const field = event.target.name as Field;
    setValues((current) => ({ ...current, [field]: event.target.value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const clientErrors = validate(values);
    setErrors(clientErrors);
    setFormError("");
    if (Object.keys(clientErrors).length > 0) {
      const first = Object.keys(clientErrors)[0];
      document.getElementById(`${id}-${first}`)?.focus();
      return;
    }

    setStatus("sending");
    const result = await sendContactMessage({ ...values, topic, website: honeypot });
    if (result.ok) {
      setStatus("sent");
      setValues(EMPTY);
      return;
    }

    setStatus("error");
    const server: FieldErrors = result.errors;
    if (result.status === 429) {
      setFormError("You've sent a few messages already. Please try again a little later, or email me directly.");
    } else if (result.status === 0) {
      setFormError("Couldn't reach the server. Check your connection and try again, or email me directly.");
    } else {
      setErrors({
        name: firstError(server.name),
        email: firstError(server.email),
        message: firstError(server.message),
      });
      setFormError(firstError(server.non_field_errors) ?? firstError(server.detail) ?? "Please check the highlighted fields.");
    }
  }

  if (status === "sent") {
    return (
      <div className={styles.success} role="status">
        <span className={styles.successIcon} aria-hidden="true">
          <Check size={26} />
        </span>
        <h3 className={styles.successTitle}>Thanks, your message is on its way.</h3>
        <p className="muted" style={{ margin: 0 }}>
          I&apos;ll get back to you by email.
        </p>
        <button type="button" className="btn btn-glass btn-md" onClick={() => setStatus("idle")}>
          Send another message
        </button>
      </div>
    );
  }

  const sending = status === "sending";

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate aria-describedby={formError ? `${id}-form-error` : undefined}>
      <fieldset className={styles.topics}>
        <legend>What&apos;s this about?</legend>
        <div className={styles.topicOptions}>
          {TOPICS.map((option) => (
            <label key={option.value} className={styles.topic}>
              <input
                type="radio"
                name="topic"
                value={option.value}
                checked={topic === option.value}
                onChange={() => setTopic(option.value)}
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className={styles.row}>
        <div className={styles.field}>
          <label htmlFor={`${id}-name`}>Name</label>
          <input
            id={`${id}-name`}
            name="name"
            type="text"
            autoComplete="name"
            value={values.name}
            onChange={handleChange}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? `${id}-name-error` : undefined}
            maxLength={120}
            required
          />
          {errors.name && (
            <span id={`${id}-name-error`} className={styles.error}>
              {errors.name}
            </span>
          )}
        </div>
        <div className={styles.field}>
          <label htmlFor={`${id}-email`}>Email</label>
          <input
            id={`${id}-email`}
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={values.email}
            onChange={handleChange}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? `${id}-email-error` : undefined}
            required
          />
          {errors.email && (
            <span id={`${id}-email-error`} className={styles.error}>
              {errors.email}
            </span>
          )}
        </div>
      </div>

      <div className={styles.field}>
        <label htmlFor={`${id}-message`}>Message</label>
        <textarea
          id={`${id}-message`}
          name="message"
          rows={6}
          value={values.message}
          onChange={handleChange}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={`${id}-message-count${errors.message ? ` ${id}-message-error` : ""}`}
          maxLength={MESSAGE_MAX}
          placeholder={TOPICS.find((option) => option.value === topic)?.placeholder}
          required
        />
        <div className={styles.fieldFooter}>
          {errors.message ? (
            <span id={`${id}-message-error`} className={styles.error}>
              {errors.message}
            </span>
          ) : (
            <span />
          )}
          <span id={`${id}-message-count`} className={styles.count}>
            {values.message.length}/{MESSAGE_MAX}
          </span>
        </div>
      </div>

      {/* Honeypot: invisible to people and screen readers, tempting to bots. */}
      <div className={styles.trap} aria-hidden="true">
        <label htmlFor={`${id}-website`}>Website</label>
        <input
          id={`${id}-website`}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(event) => setHoneypot(event.target.value)}
        />
      </div>

      <div className={styles.submitRow}>
        <button type="submit" className="btn btn-silver" disabled={sending}>
          {sending ? (
            <>
              <Spinner size={16} /> Sending…
            </>
          ) : (
            <>
              Send message <ArrowRight size={16} />
            </>
          )}
        </button>
        {formError && (
          <p id={`${id}-form-error`} className={styles.formError} role="alert">
            {formError}
          </p>
        )}
      </div>
    </form>
  );
}
