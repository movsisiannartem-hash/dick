export type Product = Readonly<{
  id: string;
  title: string;
  image: string;
  smallImage: string;
  mediumImage: string;
  largeImage: string;
  slug: string;
  player: string;
  price: number;
  frontImage: string;
}>;

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const frontImage = `${basePath}/signature/ego-front.webp`;

function shirt(id: string, title: string, slug: string, player: string): Product {
  return {
    id,
    title,
    player,
    price: 2000,
    frontImage,
    image: `${basePath}/signature/${slug}-1280.webp`,
    smallImage: `${basePath}/signature/${slug}-640.webp`,
    mediumImage: `${basePath}/signature/${slug}-960.webp`,
    largeImage: `${basePath}/signature/${slug}-1920.webp`,
    slug,
  };
}

export const products = [
  shirt("fut9", "BORN TO WIN", "born-to-win", "s1mple"),
  shirt("fut4", "PROVE BY ACTIONS", "prove-by-actions", "kyousuke"),
  shirt("fut3", "BUT ONE DAY", "but-one-day", "m0NESY"),
  shirt("fut6", "NO COMMENTS", "no-comments", "zont1x"),
  shirt("fut7", "WATCH DEMO", "watch-demo", "deko"),
  shirt("fut5", "I JUST F**KING DESTROYED THEM", "destroyed-them", "donk"),
  shirt("fut8", "LIMITLESS POTENTIAL", "limitless-potential", "molodoy"),
  shirt("fut1", "WORDS / ACTIONS", "words-actions", "kyousuke"),
  shirt("fut2", "BORN TO SHINE", "born-to-shine", "m0NESY"),
] as const;

export const initialProductIndex = 1;
