import { Button, EmptyState } from "@/components/UI";

export default function MissingAdminPage() {
  return <EmptyState title="Страница не найдена" action={<Button href="/admin">К животным</Button>}>
    Возможно, анкета была удалена.
  </EmptyState>;
}
