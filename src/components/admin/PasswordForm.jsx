"use client";

import { useRef, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Button, Field, Notice, PageHeading } from "@/components/UI";

export default function PasswordPage() {
  const [values, setValues] = useState({ current: "", next: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const busy = useRef(false);
  function change(event) {
    setValues((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
    setErrors((previous) => ({
      ...previous,
      [event.target.name]: "",
      submit: "",
    }));
    setSaved(false);
  }
  async function submit(event) {
    event.preventDefault();
    if (busy.current) return;
    const nextErrors = {};
    if (values.next.length < 8) nextErrors.next = "Не менее 8 символов";
    if (values.next !== values.confirm)
      nextErrors.confirm = "Пароли не совпадают";
    if (!values.current) nextErrors.current = "Введите текущий пароль";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    busy.current = true;
    setSaving(true);
    try {
      const { error } = await authClient.changePassword({
        currentPassword: values.current,
        newPassword: values.next,
        revokeOtherSessions: true,
      });
      if (error) {
        setErrors(error.code === "INVALID_PASSWORD"
          ? { current: "Неверный текущий пароль" }
          : { submit: "Не удалось изменить пароль. Войдите ещё раз и повторите." });
        return;
      }
      setValues({ current: "", next: "", confirm: "" });
      setSaved(true);
    } catch {
      setErrors({ submit: "Не удалось изменить пароль. Попробуйте ещё раз." });
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }
  return (
    <>
      <PageHeading title="Смена пароля">
        Новый пароль начнёт действовать после сохранения.
      </PageHeading>
      <form
        onSubmit={submit}
        className="panel form-stack password-form"
        noValidate
      >
        {saved && (
          <Notice>
            Сохранено. Используйте новый пароль при следующем входе.
          </Notice>
        )}
        {errors.submit && <Notice type="error">{errors.submit}</Notice>}
        <Field
          label="Текущий пароль"
          type="password"
          name="current"
          value={values.current}
          onChange={change}
          error={errors.current}
          autoComplete="current-password"
        />
        <Field
          label="Новый пароль"
          type="password"
          name="next"
          value={values.next}
          onChange={change}
          error={errors.next}
          help="Не менее 8 символов"
          autoComplete="new-password"
        />
        <Field
          label="Повторите новый пароль"
          type="password"
          name="confirm"
          value={values.confirm}
          onChange={change}
          error={errors.confirm}
          autoComplete="new-password"
        />
        <Button type="submit" variant="green" loading={saving}>
          {saving ? "Сохраняем…" : "Сохранить пароль"}
        </Button>
      </form>
    </>
  );
}
