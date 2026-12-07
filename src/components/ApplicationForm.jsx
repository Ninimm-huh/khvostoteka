"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { createAdoptionRequest } from "@/server/requests/actions";
import { Button, Field, Notice } from "./UI";

export default function ApplicationForm({ animal }) {
  const [values, setValues] = useState({ name: "", phone: "", comment: "", consent: false, website: "" });
  const [result, submit, sending] = useActionState(
    (_previous, formData) => createAdoptionRequest(animal.id, formData),
    null,
  );
  const [edited, setEdited] = useState({});
  const errors = sentErrors(result, edited);

  function change(event) {
    const { name, value, type, checked } = event.target;
    setValues((previous) => ({ ...previous, [name]: type === "checkbox" ? checked : value }));
    setEdited((previous) => ({ ...previous, [name]: result }));
  }
  if (result?.ok)
    return (
      <section className="application-success" role="status">
        <span className="success-icon">
          <Check size={36} />
        </span>
        <h2>Заявка отправлена</h2>
        <p>
          Спасибо! Сотрудники приюта свяжутся с вами, чтобы договориться о встрече.
        </p>
        <Button href="/animals">Вернуться в каталог</Button>
      </section>
    );

  return (
    <form action={submit} className="form-stack" aria-busy={sending} noValidate>
      {errors.form && <Notice type="error">{errors.form}</Notice>}
      <Field
        label="Ваше имя"
        name="name"
        value={values.name}
        onChange={change}
        placeholder="Как к вам обращаться"
        autoComplete="name"
        maxLength={50}
        error={errors.name}
      />
      <Field
        label="Телефон"
        type="tel"
        name="phone"
        value={values.phone}
        onChange={change}
        placeholder="+7 (___) ___-__-__"
        autoComplete="tel"
        error={errors.phone}
      />
      <Field
        label="Комментарий · необязательно"
        as="textarea"
        name="comment"
        value={values.comment}
        onChange={change}
        placeholder="Расскажите немного о себе или задайте вопрос"
        maxLength={1000}
        help={`${values.comment.length} / 1000`}
        error={errors.comment}
      />
      <label className="honeypot" aria-hidden="true">
        Ваш сайт
        <input
          name="website"
          value={values.website}
          onChange={change}
          tabIndex={-1}
          autoComplete="off"
        />
      </label>
      <div>
        <label className="check">
          <input
            type="checkbox"
            name="consent"
            checked={values.consent}
            onChange={change}
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={errors.consent ? "consent-error" : undefined}
          />
          <span>
            Согласен с <Link href="/privacy">обработкой персональных данных</Link>
          </span>
        </label>
        {errors.consent && (
          <p className="field-error" id="consent-error">
            {errors.consent}
          </p>
        )}
      </div>
      <Button type="submit" className="full" loading={sending}>
        {sending ? "Отправляем…" : "Отправить заявку"}
      </Button>
      <p className="field-help">
        Заявка помогает договориться о знакомстве. Передача питомца обсуждается
        с приютом.
      </p>
    </form>
  );
}

function sentErrors(result, edited) {
  if (!result || result.ok) return {};
  return Object.fromEntries(Object.entries(result.errors).filter(([key]) => edited[key] !== result));
}
