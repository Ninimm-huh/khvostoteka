"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { setRequestStatus } from "@/server/requests/actions";
import Link from "next/link";
import { formatDate, requestStatuses } from "@/lib/presentation";
import {
  Button,
  EmptyState,
  Field,
  Notice,
  PageHeading,
} from "@/components/UI";

export default function RequestsPage({ list, status }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function setStatus(next) {
    router.push(next ? `/admin/requests?status=${encodeURIComponent(next)}` : "/admin/requests");
  }

  async function changeStatus(id, value) {
    setError("");
    setSaving(true);
    try {
      const result = await setRequestStatus(id, value);
      if (!result.ok) setError(result.errors.form || result.errors.status);
    } catch {
      setError("Не удалось изменить статус");
    } finally {
      setSaving(false);
    }
  }
  return (
    <>
      <PageHeading title="Заявки">
        Новые обращения — в начале списка. Статус заявки не меняет статус
        питомца.
      </PageHeading>
      {error && <Notice type="error">{error}</Notice>}
      <div className="admin-toolbar">
        <Field
          label="Статус заявки"
          as="select"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="">Все статусы</option>
          {Object.entries(requestStatuses).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Field>
      </div>
      {list.length ? (
        <div className="table-scroll">
          <table className="admin-table requests-table">
            <thead>
              <tr>
                {["Дата", "Питомец", "Контакты", "Комментарий", "Статус"].map(
                  (title) => (
                    <th key={title}>{title}</th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {list.map((request) => (
                  <tr
                    key={request.id}
                    className={request.status === "new" ? "request-new" : ""}
                  >
                    <td>
                      {formatDate(request.createdAt)}
                      <span className="table-subtext">
                        {new Date(request.createdAt).toLocaleTimeString(
                          "ru-RU",
                          { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Moscow" },
                        )}
                      </span>
                    </td>
                    <td>
                      <Link href={`/admin/animals/${request.animalId}`}>
                        {request.animalName}
                      </Link>
                    </td>
                    <td>
                      <strong>{request.name}</strong>
                      <a
                        className="table-subtext"
                        href={`tel:${request.phone.replace(/[^+\d]/g, "")}`}
                      >
                        {request.phone}
                      </a>
                    </td>
                    <td className="request-comment">
                      {request.comment || "Без комментария"}
                    </td>
                    <td>
                      <Field
                        className="table-select"
                        label={`Статус заявки от ${request.name}`}
                        as="select"
                        value={request.status}
                        disabled={saving}
                        onChange={(event) =>
                          changeStatus(request.id, event.target.value)
                        }
                      >
                        {Object.entries(requestStatuses).map(
                          ([value, label]) => (
                            <option key={value} value={value}>
                              {label}
                            </option>
                          ),
                        )}
                      </Field>
                    </td>
                  </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          title={status ? "Таких заявок пока нет" : "Заявок пока нет"}
          action={
            status ? (
              <Button onClick={() => setStatus("")}>Сбросить фильтр</Button>
            ) : (
              <Button href="/animals">Посмотреть каталог</Button>
            )
          }
        >
          Когда посетители оставят заявку на знакомство, она появится здесь.
        </EmptyState>
      )}
    </>
  );
}
