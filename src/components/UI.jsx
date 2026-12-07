"use client";

import { useEffect, useId, useRef } from "react";
import Link from "next/link";
import {
  Check,
  ChevronDown,
  LoaderCircle,
  PawPrint,
  Search,
  TriangleAlert,
  X,
} from "lucide-react";
import { statuses } from "@/lib/presentation";

export function Button({
  href,
  variant = "primary",
  className = "",
  children,
  loading = false,
  ...props
}) {
  const classes = `button button--${variant} ${className}`;
  if (href)
    return (
      <Link href={href} className={classes} {...props}>
        {children}
      </Link>
    );
  return (
    <button
      type="button"
      className={classes}
      {...props}
      disabled={loading || props.disabled}
    >
      {loading && (
        <LoaderCircle size={18} className="spin" aria-hidden="true" />
      )}
      {children}
    </button>
  );
}

export function Field({
  label,
  error,
  help,
  children,
  className = "",
  as = "input",
  ...props
}) {
  const id = useId();
  const description = error || help;
  const Control = as;
  return (
    <div className={`field ${error ? "field--error" : ""} ${className}`}>
      <label htmlFor={id}>{label}</label>
      <div className={as === "select" ? "select-wrap" : undefined}>
        <Control
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={description ? `${id}-hint` : undefined}
          {...props}
        >
          {children}
        </Control>
        {as === "select" && <ChevronDown size={16} aria-hidden="true" />}
      </div>
      {description && (
        <p id={`${id}-hint`} className={error ? "field-error" : "field-help"}>
          {description}
        </p>
      )}
    </div>
  );
}

export function Notice({ children, type = "info", className = "" }) {
  return (
    <div
      className={`notice notice--${type} ${className}`}
      role={type === "error" ? "alert" : "status"}
    >
      {type === "error" ? <TriangleAlert size={18} /> : <Check size={18} />}
      <div>{children}</div>
    </div>
  );
}

export function StatusBadge({ status }) {
  return (
    <span className={`status status--${status}`}>
      {statuses[status] || status}
    </span>
  );
}

export function EmptyState({ title, children, action, kind = "empty" }) {
  const Icon =
    kind === "error"
      ? TriangleAlert
      : kind === "success"
        ? Check
        : kind === "photo"
          ? PawPrint
          : Search;
  return (
    <section className="empty-state">
      <div className="empty-art" aria-hidden="true">
        <PawPrint size={100} strokeWidth={1.3} />
        <span>
          <Icon size={30} />
        </span>
      </div>
      <h2>{title}</h2>
      <p>{children}</p>
      {action}
    </section>
  );
}

export function Modal({
  title,
  children,
  onClose,
  className = "",
  wide = false,
}) {
  const ref = useRef(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={`modal ${wide ? "modal--wide" : ""} ${className}`}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="modal-inner">
        <div className="modal-heading">
          <h2 id={titleId}>{title}</h2>
          <button
            type="button"
            className="icon-button"
            aria-label="Закрыть"
            onClick={onClose}
          >
            <X size={22} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export function PageHeading({ eyebrow, title, children, action }) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {children && <p className="muted heading-description">{children}</p>}
      </div>
      {action}
    </div>
  );
}

export function Breadcrumbs({ items = [] }) {
  return (
    <nav className="breadcrumbs" aria-label="Хлебные крошки">
      <Link href="/">Главная</Link>
      {items.map((item, index) => (
        <span key={`${item.label}-${index}`}>
          <span aria-hidden="true">/</span>
          {item.to ? (
            <Link href={item.to}>{item.label}</Link>
          ) : (
            <span aria-current="page">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function Pagination({ page, pages, pageHref }) {
  if (pages < 2) return null;
  return (
    <nav className="pagination" aria-label="Страницы">
      {[...new Set([1, page - 1, page, page + 1, pages])]
        .filter((n) => n > 0 && n <= pages).sort((a, b) => a - b).map((n) => (
        <Link
          key={n}
          href={pageHref(n)}
          className={n === page ? "current" : ""}
          aria-current={n === page ? "page" : undefined}
        >
          {n}
        </Link>
      ))}
    </nav>
  );
}
