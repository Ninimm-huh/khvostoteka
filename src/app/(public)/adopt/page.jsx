import Image from "next/image";
export const metadata = { title: "Как взять питомца" };

import { ClipboardCheck, Home, HeartHandshake } from "lucide-react";
import { asset } from "@/lib/presentation";
import { Breadcrumbs, Button, PageHeading } from "@/components/UI";

const steps = [
  {
    title: "Выберите друга",
    text: "Посмотрите анкеты и подумайте, какой питомец подойдёт вашему образу жизни.",
    items: [
      "Изучите возраст, размер и особенности характера.",
      "Если есть вопросы, обсудите их с сотрудниками.",
    ],
  },
  {
    title: "Оставьте заявку",
    text: "Заполните форму в карточке питомца. Приют свяжется с вами, чтобы обсудить знакомство.",
    items: [
      "Укажите имя и номер телефона.",
      "В комментарии можно рассказать о своей семье и опыте.",
    ],
  },
  {
    title: "Приходите знакомиться",
    text: "Согласуйте время встречи с приютом. Познакомьтесь с питомцем и обсудите дальнейшие шаги.",
    items: [
      "Узнайте об уходе и особенностях здоровья.",
      "Уточните условия передачи и необходимые документы.",
    ],
  },
];

export default function AdoptPage() {
  return (
    <div className="container page-bottom">
      <Breadcrumbs items={[{ label: "Памятка" }]} />
      <PageHeading title="Памятка будущему хозяину">
        Как подготовиться к знакомству и помочь питомцу освоиться дома.
      </PageHeading>
      <div className="adopt-layout">
        <div className="adopt-step-list">
          {steps.map((step, i) => (
            <section className="adopt-step" key={step.title}>
              <span className="step-number">{i + 1}</span>
              <div>
                <h2>{step.title}</h2>
                <p className="muted">{step.text}</p>
                <ul>
                  {step.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </section>
          ))}
        </div>
        <aside>
          <Image width={200} height={190}
            className="rounded-photo"
            src={asset("dog-2.jpg")}
            alt="Пати ждёт знакомства"
          />
          <div className="panel panel--tinted">
            <h3>Не торопитесь с решением</h3>
            <p>
              Питомцу нужны ежедневная забота, время и внимание. Обсудите
              решение со всеми, кто живёт вместе с вами.
            </p>
          </div>
        </aside>
      </div>
      <section className="section">
        <h2>До приезда домой</h2>
        <div className="three-columns">
          {[
            [
              Home,
              "Подготовьте место",
              "Выберите тихое место для отдыха, приготовьте миски и лежанку.",
            ],
            [
              ClipboardCheck,
              "Продумайте дорогу",
              "Обсудите с приютом безопасную перевозку и подходящую амуницию.",
            ],
            [
              HeartHandshake,
              "Дайте время освоиться",
              "Сохраните спокойную обстановку и знакомьте питомца с домом постепенно.",
            ],
          ].map(([Icon, title, text]) => (
            <div className="panel advice-card" key={title}>
              <Icon size={26} strokeWidth={1.5} />
              <h3>{title}</h3>
              <p className="muted">{text}</p>
            </div>
          ))}
        </div>
      </section>
      <div className="contact-banner contact-banner--green">
        <div>
          <h2>Ваш друг уже ждёт</h2>
          <p>Начните с знакомства с нашими подопечными.</p>
        </div>
        <Button href="/animals">В каталог</Button>
      </div>
    </div>
  );
}
