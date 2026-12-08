"use client";

import { useRef, useState } from "react";
import { updateShelter } from "@/server/shelter/actions";
import { Button, Field, Notice, PageHeading } from "@/components/UI";

export default function SettingsPage({ shelter }) {
  const [values, setValues] = useState({
    name: shelter.name, address: shelter.address, phone: shelter.phone, workingHours: shelter.workingHours,
    email: shelter.email ?? "", vkUrl: shelter.vkUrl ?? "", tgUrl: shelter.tgUrl ?? "", maxUrl: shelter.maxUrl ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(false);
  const form = useRef(null);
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
  function field(name, label, extra = {}) {
    return (
      <Field
        label={label}
        name={name}
        value={values[name]}
        onChange={change}
        error={errors[name]}
        {...extra}
      />
    );
  }
  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setErrors({});
    try {
      const result = await updateShelter(values);
      if (!result.ok) {
        setErrors(result.errors);
        requestAnimationFrame(() => form.current?.querySelector('[aria-invalid="true"]')?.focus());
        return;
      }
      setSaved(true);
    } catch {
      setErrors({ form: "Не удалось сохранить настройки" });
    } finally {
      setSaving(false);
    }
  }
  return (
    <>
      <PageHeading title="Настройки приюта">
        Контакты отображаются в подвале сайта и на странице «О приюте».
      </PageHeading>
      {saved && (
        <Notice>Сохранено. Контакты обновлены на публичных страницах.</Notice>
      )}
      {errors.form && <Notice type="error">{errors.form}</Notice>}
      <form
        ref={form}
        onSubmit={submit}
        className="panel settings-form"
        noValidate
      >
        <h2>Основная информация</h2>
        <div className="form-grid">
          {field("name", "Название")}
          {field("phone", "Телефон", {
            type: "tel",
            placeholder: "+7 (___) ___-__-__",
          })}
          {field("address", "Адрес", { className: "field--wide" })}
          {field("workingHours", "Часы работы", { className: "field--wide" })}
          {field("email", "Email · необязательно", {
            type: "email",
            placeholder: "shelter@example.com",
          })}
        </div>
        <hr />
        <h2>Социальные сети</h2>
        <div className="form-stack">
          {field("vkUrl", "ВКонтакте · необязательно", {
            type: "url",
            placeholder: "https://vk.ru/...",
          })}
          {field("tgUrl", "Telegram · необязательно", {
            type: "url",
            placeholder: "https://t.me/...",
          })}
          {field("maxUrl", "MAX · необязательно", {
            type: "url",
            placeholder: "https://...",
          })}
        </div>
        <div className="form-actions">
          <p className="small muted">Проверьте контакты перед сохранением.</p>
          <Button variant="green" type="submit" loading={saving}>
            Сохранить настройки
          </Button>
        </div>
      </form>
    </>
  );
}
