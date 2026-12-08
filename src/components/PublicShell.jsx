"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import Link from "next/link";
import ActiveLink from "./ActiveLink";
import { Menu, X } from "lucide-react";
import { asset } from "@/lib/presentation";
import { safeExternalUrl } from "@/lib/presentation";

export default function PublicShell({ children, shelter }) {
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    const close = (event) => {
      if (event.key === "Escape") setMenu(false);
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, []);
  const nav = (
    <>
      <ActiveLink href="/animals">Каталог</ActiveLink>
      <ActiveLink href="/adopt">Как взять питомца</ActiveLink>
      <ActiveLink href="/about">О приюте</ActiveLink>
      <Link href="/about#contacts">Контакты</Link>
      <Link href="/admin/login" className="button button--green header-login">Вход для сотрудников</Link>
    </>
  );
  return (
    <div className="public-shell">
      <a href="#main-content" className="skip-link">
        Перейти к содержимому
      </a>
      <header className="site-header">
        <div className="container header-inner">
          <Link className="brand" href="/">
            <Image width={247} height={52} src={asset("logo.svg")} alt="Хвостотека — на главную" />
          </Link>
          <nav className="desktop-nav" aria-label="Основная навигация">
            {nav}
          </nav>
          <button
            className="icon-button menu-toggle"
            type="button"
            aria-expanded={menu}
            aria-controls="mobile-navigation"
            aria-label={menu ? "Закрыть меню" : "Открыть меню"}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
        {menu && (
          <nav className="mobile-nav" id="mobile-navigation" aria-label="Меню" onClick={(event) => { if (event.target.closest("a")) setMenu(false); }}>
            {nav}
          </nav>
        )}
      </header>
      <main id="main-content">
        {children}
      </main>
      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <Link className="brand" href="/">
                <Image width={33} height={35} src={asset("logo.png")} alt="" />
                <span>ХВОСТОТЕКА</span>
              </Link>
              <p>Каждому хвосту — свой дом.</p>
              <p className="small">
                Каталог питомцев приюта
                <br />«{shelter?.name ?? "Право на жизнь"}» · Чебоксары
              </p>
            </div>
            <div>
              <h3>Будем на связи</h3>
              {shelter?.phone ? (
                <a href={`tel:${shelter.phone.replace(/[^+\d]/g, "")}`}>
                  {shelter.phone}
                </a>
              ) : (
                <p>Телефон уточняйте у сотрудников</p>
              )}
              <p>{shelter?.workingHours}</p>
              {[
                ["ВКонтакте", shelter?.vkUrl],
                ["Telegram", shelter?.tgUrl],
                ["MAX", shelter?.maxUrl],
              ].map(
                ([label, url]) =>
                  safeExternalUrl(url) && (
                    <a
                      key={label}
                      href={safeExternalUrl(url)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {label}
                    </a>
                  ),
              )}
            </div>
            <div>
              <h3>Приезжайте знакомиться</h3>
              <p>{shelter?.address}</p>
              <Link href="/adopt">Как подготовиться к встрече</Link>
              <Link href="/admin/login">Кабинет приюта</Link>
            </div>
          </div>
          <div className="footer-bottom">
            <span>Хвостотека · Право на жизнь</span>
            <Link href="/privacy">Обработка персональных данных</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
