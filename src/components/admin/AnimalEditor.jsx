"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createAnimal, updateAnimal } from "@/server/animals/actions";
import { kinds, sexes, sizes, statuses } from "@/lib/presentation";
import {
  Button,
  Field,
  Notice,
  PageHeading,
} from "@/components/UI";

const blank = {
  name: "",
  species: "dog",
  sex: "male",
  birthDate: "",
  size: "medium",
  status: "hidden",
  breed: "",
  color: "",
  description: "",
  healthNotes: "",
  isSterilized: false,
  isVaccinated: false,
  isChipped: false,
  goodWithKids: "unknown",
  goodWithCats: "unknown",
  goodWithDogs: "unknown",
};

export default function AnimalEditor({ animal, initialYears = 0, initialMonths = 1 }) {
  const router = useRouter();
  const creationKey = useRef(null);
  const [values, setValues] = useState(() => Object.fromEntries(
    Object.entries(blank).map(([field, fallback]) => [field, animal?.[field] ?? fallback]),
  ));
  const [mode, setMode] = useState(animal && !animal.birthDateExact ? "approx" : "exact");
  const [years, setYears] = useState(String(initialYears));
  const [months, setMonths] = useState(String(initialMonths));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const busy = useRef(false);
  const form = useRef(null);
  function change(event) {
    const { name, value, type, checked } = event.target;
    setValues((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
    setErrors((previous) => ({ ...previous, [name]: "", submit: "" }));
  }
  function input(name, label, extra = {}) {
    return (
      <Field
        label={label}
        name={name}
        value={values[name]}
        onChange={change}
        error={errors[name === "birthDate" ? "age.birthDate" : name]}
        {...extra}
      />
    );
  }
  function select(name, label, options) {
    return input(name, label, {
      as: "select",
      children: Object.entries(options).map(([value, text]) => (
        <option key={value} value={value}>
          {text}
        </option>
      )),
    });
  }
  async function save(event) {
    event.preventDefault();
    if (busy.current) return;
    busy.current = true;
    setSaving(true);
    setErrors({});
    const { birthDate, status, ...fields } = values;
    const age = mode === "exact"
      ? { mode, birthDate }
      : { mode, years: years === "" ? NaN : Number(years), months: months === "" ? NaN : Number(months) };
    const unchangedAge = animal && (animal.birthDateExact
      ? mode === "exact" && birthDate === animal.birthDate
      : mode === "approx" && Number(years) === initialYears && Number(months) === initialMonths && years !== "" && months !== "");

    try {
      if (!animal) creationKey.current ??= crypto.randomUUID();
      const result = animal
        ? await updateAnimal(animal.id, { ...fields, status, age: unchangedAge ? undefined : age })
        : await createAnimal({ ...fields, age }, creationKey.current);

      if (!result.ok) {
        setErrors(result.errors);
        requestAnimationFrame(() => form.current?.querySelector('[aria-invalid="true"]')?.focus());
        return;
      }
      router.push(animal ? "/admin" : `/admin/animals/${result.data.id}/photos`);
    } catch {
      setErrors({ form: "Не удалось сохранить анкету. Попробуйте ещё раз." });
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }
  return (
    <form ref={form} onSubmit={save} noValidate>
      <PageHeading title={animal ? "Редактирование анкеты" : "Новое животное"}>
        {animal
          ? `${animal.name} · изменения видны после сохранения.`
          : "Новая анкета создаётся со статусом «Скрыт»."}
      </PageHeading>
      {errors.form && <Notice type="error">{errors.form}</Notice>}
      <div className="editor-layout">
        <div className="editor-sections">
          <section className="panel">
            <h2>Основное</h2>
            <div className="form-grid">
              {input("name", "Кличка", {
                placeholder: "Например, Шпунтик",
                maxLength: 50,
              })}
              {select("species", "Вид", kinds)}
              {select("sex", "Пол", sexes)}
              {select("size", "Размер", sizes)}
              {input("breed", "Порода · необязательно", {
                placeholder: "Если неизвестна — оставьте пустым",
              })}
              {input("color", "Окрас · необязательно")}
            </div>
          </section>
          <section className="panel">
            <h2>Возраст</h2>
            <div className="radio-row">
              <label>
                <input
                  type="radio"
                  name="age-mode"
                  checked={mode === "exact"}
                  onChange={() => setMode("exact")}
                />
                По дате рождения
              </label>
              <label>
                <input
                  type="radio"
                  name="age-mode"
                  checked={mode === "approx"}
                  onChange={() => setMode("approx")}
                />
                Примерный
              </label>
            </div>
            {mode === "exact" ? (
              input("birthDate", "Дата рождения", { type: "date" })
            ) : (
              <div className="form-grid">
                <Field label="Лет" type="number" min="0" max="30" value={years}
                  onChange={(event) => setYears(event.target.value)} error={errors["age.years"]} />
                <Field label="Месяцев" type="number" min="0" max="11" value={months}
                  onChange={(event) => setMonths(event.target.value)} error={errors["age.months"]} />
              </div>
            )}
          </section>
          <section className="panel">
            <h2>Здоровье и общение</h2>
            <div className="checkbox-row">
              {[
                ["isSterilized", "Стерилизован"],
                ["isVaccinated", "Привит"],
                ["isChipped", "Чипирован"],
              ].map(([name, text]) => (
                <label key={name} className="check">
                  <input
                    type="checkbox"
                    name={name}
                    checked={values[name]}
                    onChange={change}
                  />
                  <span>{text}</span>
                </label>
              ))}
            </div>
            <div className="form-grid">
              {[
                ["goodWithKids", "Ладит с детьми"],
                ["goodWithCats", "Ладит с кошками"],
                ["goodWithDogs", "Ладит с собаками"],
              ].map(([name, text]) => (
                <div key={name}>
                  {select(name, text, {
                    unknown: "Неизвестно",
                    yes: "Да",
                    no: "Нет",
                  })}
                </div>
              ))}
            </div>
            <div className="space-top">
              {input("healthNotes", "Особенности здоровья · необязательно", {
                as: "textarea",
              })}
            </div>
          </section>
          <section className="panel">
            <h2>Описание</h2>
            {input("description", "Характер и привычки", {
              as: "textarea",
              maxLength: 2000,
              help: `${values.description.length} / 2000`,
            })}
          </section>
        </div>
        <aside className="editor-aside">
          <section className="panel">
            <h3>Публикация</h3>
            {animal ? (
              select("status", "Статус", statuses)
            ) : (
              <>
                <p className="status status--hidden">Скрыт</p>
                <p className="field-help">
                  Заполните анкету и добавьте фото. Затем измените статус на
                  «Ищет дом».
                </p>
              </>
            )}
            <p className="field-help space-top">
              Скрытая анкета доступна только сотрудникам.
            </p>
          </section>
          <section className="panel">
            <h3>Фотографии</h3>
            <p className="small muted">
              До 10 фотографий. Первая будет обложкой.
            </p>
            {animal ? (
              <Button
                href={`/admin/animals/${animal.id}/photos`}
                variant="secondary"
                className="button--compact"
              >
                Управлять фото
              </Button>
            ) : (
              <p className="field-help space-top">
                Фотографии можно загрузить сразу после создания анкеты.
              </p>
            )}
          </section>
        </aside>
      </div>
      <div className="form-actions">
        <Link href="/admin">Вернуться к списку</Link>
        <Button type="submit" loading={saving}>
          {saving
            ? "Сохраняем…"
            : animal
              ? "Сохранить изменения"
              : "Создать анкету"}
        </Button>
      </div>
    </form>
  );
}
