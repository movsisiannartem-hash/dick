import type { Metadata } from "next";
import { Hero } from "./components/Hero";

const title = "EGO — Counter-Strike Collection";
const description = "Коллекция футболок EGO, посвящённая Counter-Strike.";
const home = new URL("https://movsisiannartem-hash.github.io/dick/");
const shareImage = new URL("ego-signature-share.jpg", home);
const shareAlt = "Белый логотип EGO и три футболки из коллекции Counter-Strike на чёрном фоне.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: home },
  openGraph: {
    title,
    description,
    url: home,
    siteName: "EGO",
    locale: "ru_RU",
    type: "website",
    images: [{ url: shareImage, alt: shareAlt, width: 1200, height: 630, type: "image/jpeg" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [{ url: shareImage, alt: shareAlt }],
  },
};

export default function Home() {
  return <Hero />;
}
