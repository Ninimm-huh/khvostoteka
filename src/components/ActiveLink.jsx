"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function ActiveLink({ href, match = href, children, className = "" }) {
  const pathname = usePathname();
  const active = pathname === href || pathname === match || pathname.startsWith(`${match}/`);
  return (
    <Link href={href} className={`${className}${active ? " active" : ""}`} aria-current={active ? "page" : undefined}>
      {children}
    </Link>
  );
}
