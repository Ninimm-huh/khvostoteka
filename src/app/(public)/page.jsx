import Image from "next/image";
import Link from "next/link";
import { ClipboardList, HeartHandshake, PawPrint } from "lucide-react";
import { getLatestAnimals } from "@/server/animals/queries";
import { getShelter } from "@/server/shelter/queries";
import { asset } from "@/lib/presentation";
import { Button } from "@/components/UI";
import PetCard from "@/components/PetCard";
import PawTrail from "@/components/PawTrail";

export const metadata = { title: "Каждому хвосту — свой дом" };

export default async function HomePage() {
  const [recent, shelter] = await Promise.all([getLatestAnimals(8), getShelter()]);
  return (
    <>
      <section className="home-hero home-trail-section">
        <PawTrail hero />
        <div className="container hero-grid">
          <div className="hero-copy">
            <h1>
              Каждому хвосту —<br />
              свой дом
            </h1>
            <p>
              Посмотрите анкеты питомцев приюта. Если кто-то вам приглянется,
              оставьте заявку на знакомство.
            </p>
            <Button href="/animals">В каталог</Button>
          </div>
          <svg className="hero-collage" viewBox="0 0 720 720" role="img" aria-labelledby="hero-photos-title">
            <title id="hero-photos-title">Пять собак приюта: на прогулке и рядом с человеком</title>
            <defs>
              <clipPath id="hero-photo-2"><ellipse cx="167" cy="430" rx="78" ry="111" transform="rotate(-32 167 430)" /></clipPath>
              <clipPath id="hero-photo-3"><ellipse cx="230" cy="211" rx="81" ry="119" transform="rotate(-28 230 211)" /></clipPath>
              <clipPath id="hero-photo-4"><ellipse cx="419" cy="144" rx="81" ry="124" transform="rotate(-4 419 144)" /></clipPath>
              <clipPath id="hero-photo-5"><ellipse cx="597" cy="282" rx="72" ry="116" transform="rotate(4 597 282)" /></clipPath>
              <clipPath id="hero-photo-6"><path d="M 358 377 C 421 342 534 386 612 452 C 660 493 691 539 674 579 C 657 615 579 625 515 656 C 435 694 362 736 302 705 C 253 680 251 602 269 530 C 285 461 312 403 358 377 Z" /></clipPath>
            </defs>
            <g clipPath="url(#hero-photo-2)"><image href={asset("hero-dog-2.png")} x="43" y="255" width="275" height="350" /></g>
            <g clipPath="url(#hero-photo-3)"><image href={asset("hero-dog-3.png")} x="99" y="73" width="279" height="370" /></g>
            <g clipPath="url(#hero-photo-4)"><image href={asset("hero-dog-4.png")} x="284" y="8" width="270" height="344" /></g>
            <g clipPath="url(#hero-photo-5)"><image href={asset("hero-dog-5.png")} x="436" y="149" width="252" height="364" /></g>
            <g clipPath="url(#hero-photo-6)"><image href={asset("hero-dog-6.png")} x="70" y="220" width="650" height="535" /></g>
          </svg>
        </div>
      </section>
      <section className="section section--green latest-section home-trail-section">
        <PawTrail />
        <div className="container">
          <div className="section-heading">
            <div>
              <h2>Недавно в приюте</h2>
              <p>Каждый из них ждёт своего человека.</p>
            </div>
          </div>
          <div className="pet-grid home-pets">
            {recent.map((animal) => (
              <PetCard key={animal.id} animal={animal} heading="h3" />
            ))}
          </div>
          <div className="section-action">
            <Button href="/animals">Показать всех</Button>
          </div>
        </div>
      </section>
      <section className="section adoption-section home-trail-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <h2>Как взять питомца</h2>
            </div>
          </div>
          <div className="adoption-journey">
            <PawTrail />
            <svg className="adoption-connectors" viewBox="0 0 1200 610" preserveAspectRatio="none" fill="none" aria-hidden="true">
              <path d="M560 60 H790 Q925 60 925 165 V220 M908 203 L925 220 L942 203" />
              <path d="M540 275 H405 Q280 275 280 370 V440 M263 423 L280 440 L297 423" />
              <circle cx="560" cy="60" r="14" />
              <circle cx="540" cy="275" r="14" />
            </svg>
            <ol className="adoption-steps">
            {[
              [
                PawPrint,
                "Выберите друга",
                "Посмотрите животных в каталоге и узнайте об их характере и привычках.",
              ],
              [
                ClipboardList,
                "Оставьте заявку",
                "Заполните форму в карточке питомца, чтобы сотрудники приюта могли с вами связаться.",
              ],
              [
                HeartHandshake,
                "Приходите знакомиться",
                "Договоритесь с приютом о встрече и обсудите, как забрать питомца домой.",
              ],
            ].map(([Icon, title, text], i) => (
              <li className={`adoption-card adoption-card--${i + 1}`} key={title}>
                <Icon className="adoption-card-icon" size={28} strokeWidth={1.5} aria-hidden="true" />
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </li>
            ))}
            </ol>
            <div className="adoption-welcome">
              <Image width={240} height={241} src={asset("puppy.png")} alt="Щенок ждёт знакомства" />
              <p>Вас тут очень<br />ждут! Гав!</p>
            </div>
          </div>
          <div className="section-action">
            <Button href="/animals">
              Показать всех
            </Button>
          </div>
        </div>
      </section>
      <section className="section section--green about-section home-trail-section">
        <div className="container about-story">
          <PawTrail reverse />
          <div className="about-story-intro">
            <h2>О приюте</h2>
            <p>
              «{shelter?.name ?? "Право на жизнь"}» — приют для бездомных животных в
              Чебоксарах. Здесь сотрудники и волонтёры заботятся о животных и
              помогают им найти семью.
            </p>
          </div>
          <div className="about-photo-pair about-photo-pair--upper">
            <figure>
              <div className="about-photo-image"><Image width={227} height={294} src={asset("about-11.png")} alt="Питомец приюта" loading="lazy" /></div>
              <figcaption>Ждём знакомства</figcaption>
            </figure>
            <figure>
              <div className="about-photo-image"><Image width={253} height={343} src={asset("about-12.png")} alt="Собака на осенней прогулке" loading="lazy" /></div>
              <figcaption>Рядом с человеком</figcaption>
            </figure>
          </div>
          <div className="about-photo-pair about-photo-pair--lower">
            <figure>
              <div className="about-photo-image"><Image width={242} height={296} src={asset("about-13.png")} alt="Питомец приюта на прогулке" loading="lazy" /></div>
              <figcaption>Готовы стать друзьями</figcaption>
            </figure>
            <figure>
              <div className="about-photo-image"><Image width={309} height={368} src={asset("about-14.png")} alt="Собака отдыхает на улице" loading="lazy" /></div>
              <figcaption>И найти свой дом</figcaption>
            </figure>
          </div>
          <p className="about-story-invitation">
            За каждой анкетой — своя история и характер.<br />
            Познакомьтесь с нашими подопечными — возможно, среди них вас уже ждёт будущий друг.
          </p>
          <div className="about-story-action">
            <Button href="/animals">Познакомиться с питомцами</Button>
          </div>
        </div>
      </section>
      <section className="section home-trail-section visit-section">
        <PawTrail />
        <div className="container contact-banner">
          <div>
            <h2>Приезжайте знакомиться</h2>
            <p className="muted">
              Перед поездкой согласуйте время встречи с сотрудниками приюта.
            </p>
          </div>
          <Link className="button button--green" href="/about#contacts">
            Контакты приюта
          </Link>
        </div>
      </section>
    </>
  );
}
