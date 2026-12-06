import { Hero } from "./components/Hero";
import { siteMetadata } from "./data/siteMetadata";

export const metadata = siteMetadata(
  "EGO — Counter-Strike Collection",
  "Коллекция футболок EGO, посвящённая Counter-Strike.",
);

export default function Home() {
  return <Hero />;
}
