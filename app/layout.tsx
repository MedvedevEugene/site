import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./fonts.css";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { SITE } from "@/lib/constants";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: `${SITE.name} — ${SITE.fullName}`,
    template: `%s — ${SITE.name}`,
  },
  description:
    "Обучение и расстановки, которые помогают обрести устойчивость в жизни, отношениях и бизнесе.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="ru">
      <body>
        <SiteLayout>{children}</SiteLayout>
      </body>
    </html>
  );
}
