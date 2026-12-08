import { Breadcrumbs, Button, EmptyState } from "@/components/UI";

export default function NotFoundPage() {
  return (
    <div className="container system-page">
      <Breadcrumbs items={[{ label: "Страница не найдена" }]} />
      <EmptyState
        title="Кажется, этот след потерялся"
        action={<Button href="/animals">В каталог</Button>}
      >
        Страница не найдена. Возможно, адрес изменился. Загляните в каталог —
        там вас ждут питомцы.
      </EmptyState>
    </div>
  );
}
