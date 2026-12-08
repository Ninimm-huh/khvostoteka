"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteAnimal, setAnimalStatus } from "@/server/animals/actions";
import Link from "next/link";
import { ImageOff, Plus, Search, Trash2 } from "lucide-react";
import {
  formatDate,
  kinds,
  statuses,
} from "@/lib/presentation";
import {
  Button,
  EmptyState,
  Field,
  Modal,
  Notice,
  PageHeading,
  Pagination,
} from "@/components/UI";

function animalsHref(q, status, page = 1) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (status) params.set("status", status);
  if (page > 1) params.set("page", String(page));
  return params.size ? `/admin?${params}` : "/admin";
}

export default function AnimalsPage({ q, status, result }) {
  const { items, total, page, pageSize } = result;
  const pages = Math.ceil(total / pageSize);
  const router = useRouter();
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function save(change, success) {
    if (saving) return false;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const result = await change();
      if (!result.ok) {
        setError(result.errors.form || result.errors.status);
        return false;
      }
      setNotice(success);
      return true;
    } catch {
      setError("Не удалось сохранить изменения");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (await save(() => deleteAnimal(deleting.id), "Анкета и связанные заявки удалены")) setDeleting(null);
  }

  return (
    <>
      <PageHeading
        title="Животные"
        action={
          <Button href="/admin/animals/new">
            <Plus size={18} />
            Добавить животное
          </Button>
        }
      >
        Управляйте анкетами и статусами питомцев.
      </PageHeading>
      {error && <Notice type="error">{error}</Notice>}
      {notice && <Notice>{notice}</Notice>}
      <form className="admin-toolbar" onSubmit={(event) => {
        event.preventDefault();
        router.push(animalsHref(new FormData(event.currentTarget).get("q")?.trim(), status));
      }}>
        <label className="search-field">
          <Search size={18} aria-hidden="true" />
          <span className="sr-only">Поиск по кличке</span>
          <input type="search" key={q} name="q" defaultValue={q} placeholder="Поиск по кличке" />
        </label>
        <Button type="submit" variant="secondary">Найти</Button>
        <Field label="Статус" as="select" value={status} onChange={(event) => router.push(animalsHref(q, event.target.value))}>
          <option value="">Все статусы</option>
          {Object.entries(statuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </Field>
      </form>
      {items.length ? (
        <>
          <div className="table-scroll">
            <table className="admin-table animal-table">
              <thead>
                <tr>
                  {["Питомец", "Вид", "Статус", "Изменён", "Действия"].map(
                    (title) => (
                      <th key={title}>{title}</th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {items.map((animal) => (
                    <tr key={animal.id}>
                      <td>
                        <div className="table-pet">
                          {animal.coverUrl ? (
                            <Image unoptimized width={800} height={600} src={animal.coverUrl} alt="" />
                          ) : (
                            <span className="table-photo-placeholder">
                              <ImageOff size={20} />
                            </span>
                          )}
                          <div>
                            <strong>{animal.name}</strong>
                            <span>
                              № {animal.id}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td>{kinds[animal.species]}</td>
                      <td>
                        <Field
                          label={`Статус ${animal.name}`}
                          className="table-select"
                          as="select"
                          value={animal.status}
                          disabled={saving}
                          onChange={(event) =>
                            save(() => setAnimalStatus(animal.id, event.target.value), "Статус изменён")
                          }
                        >
                          {Object.entries(statuses).map(([value, label]) => (
                            <option key={value} value={value}>
                              {label}
                            </option>
                          ))}
                        </Field>
                      </td>
                      <td>{formatDate(animal.updatedAt)}</td>
                      <td>
                        <div className="table-actions">
                          <Link href={`/admin/animals/${animal.id}`}>
                            Изменить
                          </Link>
                          <button
                            type="button"
                            className="danger-link"
                            onClick={() => {
                              setError("");
                              setDeleting(animal);
                            }}
                          >
                            <Trash2 size={14} />
                            Удалить
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          <div className="admin-list-footer">
            <p className="muted small">
              Показаны {(page - 1) * pageSize + 1}–
              {Math.min(page * pageSize, total)} из {total}
            </p>
            <Pagination page={page} pages={pages} pageHref={(next) => animalsHref(q, status, next)} />
          </div>
        </>
      ) : (
        <EmptyState
          title={
            (q || status) ? "Ничего не найдено" : "Здесь появятся питомцы"
          }
          action={
            (q || status) ? (
              <Button href="/admin">
                Сбросить фильтры
              </Button>
            ) : (
              <Button href="/admin/animals/new">Добавить животное</Button>
            )
          }
        >
          {(q || status)
            ? "Измените запрос или сбросьте фильтры."
            : "Создайте первую анкету и добавьте фотографии."}
        </EmptyState>
      )}
      {deleting && (
        <Modal
          title={`Удалить ${deleting.name}?`}
          onClose={() => setDeleting(null)}
          className="admin-modal"
        >
          <p className="muted">
            Анкета, фотографии и все заявки на этого питомца будут удалены.
            Восстановить их не получится.
          </p>
          {error && <Notice type="error">{error}</Notice>}
          <div className="modal-actions">
            <Button variant="secondary" onClick={() => setDeleting(null)}>
              Отмена
            </Button>
            <Button variant="danger" onClick={remove} loading={saving}>
              Удалить животное
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
