"use client";

import { Breadcrumbs, Button, EmptyState } from "@/components/UI";

export default function ErrorPage({ reset }) {
  return (
    <div className="container system-page">
      <Breadcrumbs items={[{ label: "Ошибка" }]} />
      <EmptyState
        kind="error"
        title="Не удалось загрузить страницу"
        action={
          <div className="button-row">
            <Button onClick={reset}>
              Обновить страницу
            </Button>
            <Button href="/animals" variant="secondary">
              В каталог
            </Button>
          </div>
        }
      >
        Попробуйте обновить страницу чуть позже. Если ошибка повторится,
        свяжитесь с приютом.
      </EmptyState>
    </div>
  );
}
