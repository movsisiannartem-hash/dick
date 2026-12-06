import type { Metadata } from "next";

const home = new URL("https://movsisiannartem-hash.github.io/egoshop/");
const shareImage = new URL("ego-signature-share.jpg", home).href;
const shareAlt = "Белый логотип EGO и три футболки из коллекции Counter-Strike на чёрном фоне.";

export function siteMetadata(title: string, description: string, route = ""): Metadata {
  const url = new URL(route, home).href;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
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
}
