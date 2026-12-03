import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/manrope/wght.css";
import "./globals.css";
import "./intro.css";
import "./mobile-navigation.css";

export const metadata: Metadata = {
  title: "EGO — Counter-Strike Collection",
  description: "Коллекция футболок EGO, посвящённая Counter-Strike.",
  icons: { icon: { url: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/ego-wordmark.svg`, type: "image/svg+xml" } },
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
