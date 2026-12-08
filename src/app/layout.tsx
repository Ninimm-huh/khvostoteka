import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Хвостотека", template: "%s — Хвостотека" },
  description: "Каталог животных приюта. Найдите питомца и оставьте заявку на знакомство.",
  icons: { icon: "/assets/favicon.svg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
