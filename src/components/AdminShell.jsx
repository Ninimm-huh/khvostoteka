"use client";

import Image from "next/image";
import { useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import ActiveLink from "./ActiveLink";
import { Notice } from "./UI";
import {
  ClipboardList,
  ExternalLink,
  KeyRound,
  LogOut,
  PawPrint,
  Settings,
  Users,
} from "lucide-react";
import { asset } from "@/lib/presentation";

export default function AdminShell({ children, user, requests, shelterName }) {
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState("");
  async function signOut() {
    setLeaving(true);
    setError("");
    try {
      const result = await authClient.signOut();
      if (result.error) throw new Error();
      // Reload so the router discards cached responses from the previous session.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/admin/login");
    } catch {
      setError("Не удалось выйти. Попробуйте ещё раз.");
      setLeaving(false);
    }
  }
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link href="/admin" className="brand">
          <Image width={33} height={35} src={asset("logo.png")} alt="" />
          <span>
            ХВОСТОТЕКА<small>Кабинет приюта</small>
          </span>
        </Link>
        <nav aria-label="Кабинет приюта">
          <ActiveLink href="/admin" match="/admin/animals">
            <PawPrint size={20} />
            Животные
          </ActiveLink>
          <ActiveLink href="/admin/requests">
            <ClipboardList size={20} />
            Заявки
            {requests > 0 && <span className="nav-count">{requests}</span>}
          </ActiveLink>
          {user.role === "admin" && (
            <>
              <ActiveLink href="/admin/staff">
                <Users size={20} />
                Сотрудники
              </ActiveLink>
              <ActiveLink href="/admin/settings">
                <Settings size={20} />
                Настройки приюта
              </ActiveLink>
            </>
          )}
          <ActiveLink href="/admin/password">
            <KeyRound size={20} />
            Смена пароля
          </ActiveLink>
        </nav>
        <div className="sidebar-account">
          <strong>{user.name}</strong>
          <span>{user.role === "admin" ? "Администратор" : "Сотрудник"}</span>
          <button type="button" onClick={signOut} disabled={leaving}>
            <LogOut size={16} />
            Выйти
          </button>
        </div>
      </aside>
      <div className="admin-content">
        <header className="admin-topbar">
          <span>{shelterName} · Чебоксары</span>
          <div>
            <Link href="/">
              <ExternalLink size={16} />
              Открыть сайт
            </Link>
          </div>
        </header>
        <main className="admin-main">
          {error && <Notice type="error">{error}</Notice>}
          {children}
        </main>
      </div>
    </div>
  );
}
