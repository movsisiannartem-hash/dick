import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/roboto-condensed/wght.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "EGO — Counter-Strike Collection",
  description: "Коллекция футболок EGO, посвящённая Counter-Strike.",
};

export const viewport: Viewport = {
  themeColor: "#000000",
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
