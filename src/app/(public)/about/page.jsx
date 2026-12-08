import { MapPin } from "lucide-react";
import { asset } from "@/lib/presentation";
import { getShelter } from "@/server/shelter/queries";
import { Breadcrumbs, Button, PageHeading } from "@/components/UI";
import ShelterContacts from "@/components/ShelterContacts";

export const metadata = { title: "О приюте" };

export default async function AboutPage() {
  const shelter = await getShelter();
  const name = shelter?.name ?? "Право на жизнь";
  return (
    <div className="container page-bottom">
      <Breadcrumbs items={[{ label: "О приюте" }]} />
      <PageHeading title={`Приют «${name}»`}>
        Чебоксары · забота, которая помогает начать новую историю.
      </PageHeading>
      <section className="about-story">
        <div>
          <p className="eyebrow">Рядом, пока ищется дом</p>
          <h2>
            Помогаем животным
            <br />
            найти свою семью
          </h2>
          <p>
            «{name}» — приют для бездомных животных в
            Чебоксарах. Здесь сотрудники и волонтёры заботятся о животных,
            оказавшихся на улице, и помогают им найти семью.
          </p>
          <p>
            За каждой анкетой — своя история и характер. Познакомьтесь с нашими
            подопечными — возможно, среди них вас уже ждёт будущий друг.
          </p>
        </div>
        <svg className="about-paw-collage" viewBox="0 0 720 720" role="img" aria-labelledby="about-photos-title">
          <title id="about-photos-title">Пять собак приюта: на прогулке и рядом с человеком</title>
          <defs>
            <clipPath id="about-photo-2"><ellipse cx="167" cy="430" rx="78" ry="111" transform="rotate(-32 167 430)" /></clipPath>
            <clipPath id="about-photo-3"><ellipse cx="230" cy="211" rx="81" ry="119" transform="rotate(-28 230 211)" /></clipPath>
            <clipPath id="about-photo-4"><ellipse cx="419" cy="144" rx="81" ry="124" transform="rotate(-4 419 144)" /></clipPath>
            <clipPath id="about-photo-5"><ellipse cx="597" cy="282" rx="72" ry="116" transform="rotate(4 597 282)" /></clipPath>
            <clipPath id="about-photo-6"><path d="M 358 377 C 421 342 534 386 612 452 C 660 493 691 539 674 579 C 657 615 579 625 515 656 C 435 694 362 736 302 705 C 253 680 251 602 269 530 C 285 461 312 403 358 377 Z" /></clipPath>
          </defs>
          <g clipPath="url(#about-photo-2)"><image href={asset("hero-dog-2.png")} x="43" y="255" width="275" height="350" /></g>
          <g clipPath="url(#about-photo-3)"><image href={asset("hero-dog-3.png")} x="99" y="73" width="279" height="370" /></g>
          <g clipPath="url(#about-photo-4)"><image href={asset("hero-dog-4.png")} x="284" y="8" width="270" height="344" /></g>
          <g clipPath="url(#about-photo-5)"><image href={asset("hero-dog-5.png")} x="436" y="149" width="252" height="364" /></g>
          <g clipPath="url(#about-photo-6)"><image href={asset("hero-dog-6.png")} x="70" y="220" width="650" height="535" /></g>
        </svg>
      </section>
      <section className="section">
        <h2>Знакомство начинается с внимания</h2>
        <div className="three-columns">
          {[
            [
              "У каждого свой характер",
              "В анкете можно прочитать о питомце и задать вопросы сотрудникам.",
            ],
            [
              "Встреча по договорённости",
              "Согласуйте удобное время до поездки в приют.",
            ],
            [
              "Дом начинается с решения",
              "Памятка поможет подготовиться к появлению нового друга.",
            ],
          ].map(([title, text]) => (
            <article className="panel" key={title}>
              <h3>{title}</h3>
              <p className="muted">{text}</p>
            </article>
          ))}
        </div>
      </section>
      <section id="contacts" className="about-contacts">
        <div className="panel">
          <ShelterContacts shelter={shelter} />
        </div>
        <div className="location-card">
          <MapPin size={44} strokeWidth={1.5} />
          <h2>Чебоксары</h2>
          <p>{shelter?.address}</p>
          <p className="small muted">
            Уточните маршрут у сотрудников перед поездкой.
          </p>
        </div>
      </section>
      <div className="section-action">
        <Button href="/animals">Познакомиться с питомцами</Button>
      </div>
    </div>
  );
}
