"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  PawPrint,
  Share2,
} from "lucide-react";
import {
  kinds,
  sexes,
  sizes,
} from "@/lib/presentation";
import {
  Breadcrumbs,
  Button,
  Field,
  Modal,
  Notice,
  StatusBadge,
} from "@/components/UI";
import ApplicationForm from "@/components/ApplicationForm";
import ShelterContacts from "@/components/ShelterContacts";

function Gallery({ animal }) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const touch = useRef(null);
  const swiped = useRef(false);
  const total = animal.photoUrls.length;
  const safeIndex = Math.min(index, Math.max(0, total - 1));
  function move(offset) {
    setIndex((previous) => (previous + offset + total) % total);
  }
  useEffect(() => {
    if (!open) return;
    const keydown = (event) => {
      if (event.key === "ArrowLeft") setIndex((n) => (n - 1 + total) % total);
      if (event.key === "ArrowRight") setIndex((n) => (n + 1) % total);
    };
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, [open, total]);
  if (!total)
    return (
      <div className="pet-no-photo">
        <PawPrint size={100} strokeWidth={1.2} />
        <h3>Скоро здесь будет фото</h3>
        <p>А пока познакомьтесь с анкетой.</p>
      </div>
    );
  return (
    <div className="pet-gallery">
      <button
        type="button"
        className="main-photo"
        aria-label="Открыть фотографию крупнее"
        onClick={() => {
          if (!swiped.current) setOpen(true);
          swiped.current = false;
        }}
        onTouchStart={(event) => {
          swiped.current = false;
          touch.current = event.touches[0].clientX;
        }}
        onTouchEnd={(event) => {
          if (
            touch.current !== null &&
            Math.abs(event.changedTouches[0].clientX - touch.current) > 40
          ) {
            move(event.changedTouches[0].clientX < touch.current ? 1 : -1);
            swiped.current = true;
          }
          touch.current = null;
        }}
      >
        <Image unoptimized width={800} height={600}
          src={animal.photoUrls[safeIndex]}
          alt={`${animal.name}, фото ${safeIndex + 1}`}
        />
      </button>
      <div className="gallery-thumbnails">
        {animal.photoUrls.map((photo, i) => (
          <button
            type="button"
            key={photo + i}
            className={i === safeIndex ? "selected" : ""}
            onClick={() => setIndex(i)}
            aria-label={`Показать фото ${i + 1}`}
            aria-pressed={i === safeIndex}
          >
            <Image unoptimized width={800} height={600} src={photo} alt="" />
          </button>
        ))}
      </div>
      <p className="small muted">
        Посмотрите фотографии поближе · {safeIndex + 1} из {total}
      </p>
      {open && (
        <Modal
          title={`${animal.name} · ${safeIndex + 1} из ${total}`}
          onClose={() => setOpen(false)}
          className="gallery-modal"
          wide
        >
          <Image unoptimized width={800} height={600}
            className="gallery-enlarged"
            src={animal.photoUrls[safeIndex]}
            alt={`${animal.name}, фото ${safeIndex + 1}`}
          />
          {total > 1 && (
            <div className="gallery-controls">
              <Button variant="secondary" onClick={() => move(-1)}>
                <ChevronLeft size={18} />
                Предыдущее
              </Button>
              <Button variant="secondary" onClick={() => move(1)}>
                Следующее
                <ChevronRight size={18} />
              </Button>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}

export default function PetDetails({ animal, ageLabel }) {
  const [fallbackShare, setFallbackShare] = useState(false);
  const [shared, setShared] = useState(false);
  async function share() {
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches)
        await navigator.share({
          title: `${animal.name} — Хвостотека`,
          url: window.location.href,
        });
      else {
        await navigator.clipboard.writeText(window.location.href);
        setShared(true);
      }
    } catch (error) {
      if (error.name !== "AbortError") setFallbackShare(true);
    }
  }
  const facts = [
    ["Вид", kinds[animal.species]],
    ["Пол", sexes[animal.sex]],
    ["Возраст", ageLabel],
    ["Размер", sizes[animal.size]],
    ["Порода", animal.breed || "Метис"],
    ["Окрас", animal.color || "Уточните у сотрудников"],
  ];
  const labels = { yes: "Да", no: "Нет", unknown: "Неизвестно" };
  return (
    <div className="container page-bottom">
      <Breadcrumbs
        items={[{ label: "Каталог", to: "/animals" }, { label: animal.name }]}
      />
      <div className="pet-detail-grid">
        <Gallery key={animal.id} animal={animal} />
        <section className="pet-summary">
          <StatusBadge status={animal.status} />
          <div className="pet-title-row">
            <h1>{animal.name}</h1>
            <Button
              variant="secondary"
              className="button--compact"
              onClick={share}
            >
              <Share2 size={16} />
              Поделиться
            </Button>
          </div>
          {shared && <p role="status" className="small">Ссылка скопирована</p>}
          <p className="muted">
            Знакомство может стать началом большой дружбы.
          </p>
          <dl className="pet-facts">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <div className="health-badges">
            {[
              ["Привит", animal.isVaccinated],
              ["Стерилизован", animal.isSterilized],
              ["Чипирован", animal.isChipped],
            ].map(([label, checked]) => (
              <span key={label} className={!checked ? "not-confirmed" : ""}>
                {checked && <Check size={14} />}
                {label}
                {!checked && " · нет"}
              </span>
            ))}
          </div>
          <div className="pet-story">
            <h2>Немного обо мне</h2>
            <p>
              {animal.description ||
                "Сотрудники приюта расскажут о характере и привычках питомца при знакомстве."}
            </p>
          </div>
        </section>
      </div>
      <section className="pet-care">
        <h2>Характер и забота</h2>
        <div className="three-columns compatibility">
          {[
            ["С детьми", animal.goodWithKids],
            ["С собаками", animal.goodWithDogs],
            ["С кошками", animal.goodWithCats],
          ].map(([label, value]) => (
            <div key={label}>
              <span>{label}</span>
              <strong>{labels[value] || "Неизвестно"}</strong>
            </div>
          ))}
        </div>
        <Notice>
          {animal.healthNotes ||
            "Особенности здоровья и рекомендации по уходу уточняйте у сотрудников приюта."}
        </Notice>
      </section>
      {animal.status === "searching" ? (
        <section className="pet-application-grid">
          <div>
            <p className="eyebrow">Первый шаг к знакомству</p>
            <h2>
              Хотите встретиться
              <br />с питомцем {animal.name}?
            </h2>
            <p className="muted">
              Оставьте свои контакты. Сотрудники приюта расскажут о питомце и
              помогут согласовать встречу.
            </p>
            <div className="panel panel--tinted">
              <ShelterContacts shelter={animal.shelter} compact />
            </div>
          </div>
          <div className="panel">
            <ApplicationForm key={animal.id} animal={animal} />
          </div>
        </section>
      ) : (
        <section className="pet-application-grid">
          <div className="panel panel--tinted">
            <h2>
              {animal.status === "adopted"
                ? `${animal.name} уже дома!`
                : "Уже забронирован"}
            </h2>
            <p>
              {animal.status === "adopted"
                ? "У этой истории счастливое продолжение. В каталоге есть другие питомцы, которые ждут встречи с вами."
                : "Сейчас приют обсуждает передачу питомца в семью. Уточнить информацию можно у сотрудников."}
            </p>
            <Button href="/animals">Посмотреть других</Button>
          </div>
          <div className="panel">
            <ShelterContacts shelter={animal.shelter} compact />
          </div>
        </section>
      )}
      {fallbackShare && (
        <Modal
          title="Поделиться питомцем"
          onClose={() => setFallbackShare(false)}
        >
          <p className="muted modal-description">
            Скопируйте адрес карточки и отправьте близким.
          </p>
          <Field
            label="Ссылка на питомца"
            value={window.location.href}
            readOnly
            onFocus={(event) => event.target.select()}
          />
        </Modal>
      )}
    </div>
  );
}
