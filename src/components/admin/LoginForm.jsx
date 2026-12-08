"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { ArrowLeft, Eye, EyeOff, PawPrint } from "lucide-react";
import { asset } from "@/lib/presentation";
import { Button, Field, Notice } from "@/components/UI";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const busy = useRef(false);

  async function submit(event) {
    event.preventDefault();
    if (busy.current) return;
    const form = event.currentTarget;
    const next = {};
    if (!email.trim()) next.email = "Введите email";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = "Введите email в формате name@example.com";
    if (!password) next.password = "Введите пароль";
    setErrors(next);
    setError("");
    if (Object.keys(next).length) {
      form.elements.namedItem(Object.keys(next)[0])?.focus();
      return;
    }
    busy.current = true;
    setSending(true);
    setError("");
    try {
      const response = await authClient.signIn.email({ email: email.trim().toLowerCase(), password });
      if (response.error) {
        setError(response.error.status === 429
          ? "Слишком много попыток входа. Подождите немного и попробуйте снова."
          : "Неверный email или пароль");
        return;
      }
      // Reload after the session cookie changes to discard prefetched anonymous responses.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/admin");
    } catch {
      setError("Не удалось войти. Попробуйте ещё раз.");
    } finally {
      busy.current = false;
      setSending(false);
    }
  }
  return (
    <main className="login-page">
      <section className="login-story">
        <Link href="/" className="brand">
          <Image width={247} height={52} src={asset("logo.svg")} alt="Хвостотека — на главную" />
        </Link>
        <div>
          <p className="eyebrow">Кабинет приюта</p>
          <h2>
            Больше заботы.
            <br />
            Меньше рутины.
          </h2>
          <p>Анкеты питомцев и заявки будущих хозяев в одном месте.</p>
        </div>
        <div className="login-photo">
          <Image width={200} height={190} src={asset("dog-0.jpg")} alt="Шпунтик" />
          <PawPrint aria-hidden="true" size={110} strokeWidth={1} />
        </div>
      </section>
      <section className="login-form-section">
        <form className="form-stack" onSubmit={submit} noValidate aria-busy={sending}>
          <Link href="/" className="login-back"><ArrowLeft size={18} aria-hidden="true" /> На главную</Link>
          <div>
            <p className="eyebrow">Для сотрудников</p>
            <h1>Вход в кабинет</h1>
            <p className="muted">
              Используйте учётную запись сотрудника приюта.
            </p>
          </div>
          {error && <Notice type="error">{error}</Notice>}
          <Field
            label="Email"
            name="email"
            type="email"
            value={email}
            onChange={(event) => { setEmail(event.target.value); setErrors((previous) => ({ ...previous, email: "" })); setError(""); }}
            error={errors.email}
            disabled={sending}
            autoCapitalize="none"
            spellCheck={false}
            placeholder="name@example.com"
            autoComplete="username"
            required
          />
          <div className="login-password">
          <Field
            label="Пароль"
            name="password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(event) => { setPassword(event.target.value); setErrors((previous) => ({ ...previous, password: "" })); setError(""); }}
            error={errors.password}
            help={capsLock ? "Включён Caps Lock" : undefined}
            onKeyDown={(event) => setCapsLock(event.getModifierState("CapsLock"))}
            onKeyUp={(event) => setCapsLock(event.getModifierState("CapsLock"))}
            onBlur={() => setCapsLock(false)}
            disabled={sending}
            placeholder="Введите пароль"
            autoComplete="current-password"
            required
          />
          <button type="button" className="login-password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Скрыть пароль" : "Показать пароль"} aria-pressed={showPassword} disabled={sending}>
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
          </div>
          <Button type="submit" variant="green" loading={sending}>
            {sending ? "Входим…" : "Войти"}
          </Button>
          <p className="login-help">Нет доступа? Обратитесь к администратору приюта.</p>
        </form>
      </section>
    </main>
  );
}
