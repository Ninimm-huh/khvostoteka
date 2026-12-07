"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import {
  ageGroups,
  kinds,
  plural,
  sexes,
  sizes,
} from "@/lib/presentation";
import {
  Breadcrumbs,
  Button,
  EmptyState,
  Modal,
  PageHeading,
  Pagination,
} from "@/components/UI";
import PetCard, { PetSkeletons } from "@/components/PetCard";

const EMPTY = { q: "", kind: "", sex: "", sizes: [], ages: [] };

function FilterFields({ filters, onChange, suffix }) {
  const setMulti = (key, value, checked) =>
    onChange({
      ...filters,
      [key]: checked
        ? [...filters[key], value]
        : filters[key].filter((item) => item !== value),
    });
  return (
    <div className="filter-fields">
      {[
        ["Вид", "kind", kinds],
        ["Пол", "sex", sexes],
      ].map(([label, key, options]) => (
        <fieldset key={key}>
          <legend>{label}</legend>
          {[["", "Любой"], ...Object.entries(options)].map(([value, text]) => (
            <label className="check" key={value}>
              <input
                type="radio"
                name={`${suffix}-${key}`}
                value={value}
                checked={filters[key] === value}
                onChange={() => onChange({ ...filters, [key]: value })}
              />
              <span>{text}</span>
            </label>
          ))}
        </fieldset>
      ))}
      {[
        ["Размер", "sizes", sizes],
        ["Возраст", "ages", ageGroups],
      ].map(([label, key, options]) => (
        <fieldset key={key}>
          <legend>{label}</legend>
          {Object.entries(options).map(([value, text]) => (
            <label className="check" key={value}>
              <input
                type="checkbox"
                checked={filters[key].includes(value)}
                onChange={(event) => setMulti(key, value, event.target.checked)}
              />
              <span>{text}</span>
            </label>
          ))}
        </fieldset>
      ))}
    </div>
  );
}

function catalogHref(filters, page = 1) {
  const params = new URLSearchParams();
  if (filters.q) params.set("name", filters.q);
  if (filters.kind) params.set("species", filters.kind);
  if (filters.sex) params.set("sex", filters.sex);
  filters.sizes.forEach((value) => params.append("size", value));
  filters.ages.forEach((value) => params.append("age", value));
  if (page > 1) params.set("page", String(page));
  return params.size ? `/animals?${params}` : "/animals";
}

export default function Catalog({ filters, result }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [draft, setDraft] = useState(EMPTY);
  const { items, total, page, pageSize } = result;
  const pages = Math.ceil(total / pageSize);

  function apply(next) {
    startTransition(() => router.push(catalogHref(next)));
  }
  const active = [
    filters.kind,
    filters.sex,
    ...filters.sizes,
    ...filters.ages,
  ].filter(Boolean).length;
  const chips = [
    filters.kind && ["kind", filters.kind, kinds[filters.kind]],
    filters.sex && ["sex", filters.sex, sexes[filters.sex]],
    ...filters.sizes.map((v) => ["sizes", v, sizes[v]]),
    ...filters.ages.map((v) => ["ages", v, ageGroups[v]]),
  ].filter(Boolean);
  return (
    <div className="container page-bottom">
      <Breadcrumbs items={[{ label: "Каталог" }]} />
      <PageHeading title="Найдите своего друга">
        Большие и маленькие, тихони и непоседы — здесь каждый ждёт свою семью.
      </PageHeading>
      <div className="catalog-layout">
        <aside className="filter-sidebar panel">
          <div className="filter-heading">
            <h2>Фильтры</h2>
            <button className="text-button" onClick={() => apply(EMPTY)}>
              Сбросить
            </button>
          </div>
          <FilterFields suffix="desktop" filters={filters} onChange={apply} />
        </aside>
        <section className="catalog-results" aria-label="Питомцы" aria-busy={pending}>
          <form className="catalog-search" onSubmit={(event) => {
            event.preventDefault();
            apply({ ...filters, q: new FormData(event.currentTarget).get("name")?.trim() || "" });
          }}>
            <label className="search-field">
              <span className="sr-only">Поиск по кличке</span>
              <Search size={20} aria-hidden="true" />
              <input key={filters.q} name="name" defaultValue={filters.q} placeholder="Поиск по кличке" type="search" />
            </label>
            <Button type="submit" variant="secondary" disabled={pending}>Найти</Button>
          </form>
          <div className="catalog-toolbar">
            <Button
              variant="secondary"
              className="filter-toggle"
              onClick={() => {
                setDraft(filters);
                setSheetOpen(true);
              }}
            >
              <SlidersHorizontal size={18} />
              Фильтры
              {active > 0 && <span className="filter-count">{active}</span>}
            </Button>
            <strong aria-live="polite">
              {total}{" "}
              {plural(total, [
                "питомец ждёт",
                "питомца ждут",
                "питомцев ждут",
              ])}{" "}
              встречи
            </strong>
            <span className="muted small">Сначала новые</span>
          </div>
          {chips.length > 0 && (
            <div className="filter-chips">
              {chips.map(([key, value, text]) => (
                <button
                  key={key + value}
                  onClick={() =>
                    apply({
                      ...filters,
                      [key]: Array.isArray(filters[key])
                        ? filters[key].filter((v) => v !== value)
                        : "",
                    })
                  }
                >
                  {text}
                  <X size={14} />
                </button>
              ))}
            </div>
          )}
          {pending ? (
            <PetSkeletons />
          ) : items.length ? (
            <>
              <div className="pet-grid">
                {items.map((animal) => (
                  <PetCard key={animal.id} animal={animal} />
                ))}
              </div>
              <Pagination
                page={page}
                pages={pages}
                pageHref={(n) => catalogHref(filters, n)}
              />
            </>
          ) : (
            <EmptyState
              title="Пока никого не нашли"
              action={
                <Button onClick={() => apply(EMPTY)}>Сбросить фильтры</Button>
              }
            >
              Попробуйте изменить возраст, размер или другие условия поиска.
            </EmptyState>
          )}
        </section>
      </div>
      {sheetOpen && (
        <Modal
          title="Фильтры"
          onClose={() => setSheetOpen(false)}
          className="filter-modal"
        >
          <div className="modal-tools">
            <button
              className="text-button"
              onClick={() => setDraft({ ...EMPTY, q: filters.q })}
            >
              Сбросить фильтры
            </button>
          </div>
          <FilterFields suffix="mobile" filters={draft} onChange={setDraft} />
          <Button
            className="full"
            onClick={() => {
              apply(draft);
              setSheetOpen(false);
            }}
          >
            Показать питомцев
          </Button>
        </Modal>
      )}
    </div>
  );
}
