import { Breadcrumbs, Button, PageHeading } from "@/components/UI";

export const metadata = { title: "Обработка данных" };

export default function PrivacyPage() {
  return (
    <div className="container page-bottom">
      <Breadcrumbs items={[{ label: "Обработка данных" }]} />
      <article className="legal-article">
        <PageHeading title="Обработка персональных данных">
          Информация для посетителей, которые оставляют заявку на знакомство.
        </PageHeading>
        <p className="draft-notice">
          Это учебная демонстрация. Для проверки формы используйте вымышленные
          имя и номер телефона.
        </p>
        {[
          [
            "Какие данные указаны в форме",
            "Имя, номер телефона и комментарий, если вы решили его оставить.",
          ],
          [
            "Куда попадает заявка",
            "После отправки заявка сохраняется в локальной базе данных проекта и появляется в кабинете сотрудников. Там сотрудники могут посмотреть контакты и изменить статус заявки.",
          ],
          [
            "Для чего нужна заявка",
            "В приюте такая заявка помогает сотрудникам связаться с будущим хозяином и договориться о знакомстве с питомцем.",
          ],
        ].map(([title, text]) => (
          <section key={title}>
            <h2>{title}</h2>
            <p>{text}</p>
          </section>
        ))}
        <Button href="/animals" variant="secondary">
          Вернуться к питомцам
        </Button>
      </article>
    </div>
  );
}
