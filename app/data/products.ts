export type Product = Readonly<{
  id: string;
  title: string;
  image: string;
  smallImage: string;
  mediumImage: string;
  largeImage: string;
  slug: string;
}>;

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

function shirt(id: string, title: string, slug: string): Product {
  return {
    id,
    title,
    image: `${basePath}/signature/${slug}-1280.webp`,
    smallImage: `${basePath}/signature/${slug}-640.webp`,
    mediumImage: `${basePath}/signature/${slug}-960.webp`,
    largeImage: `${basePath}/signature/${slug}-1920.webp`,
    slug,
  };
}

export const products = [
  shirt("fut9", "BORN TO WIN", "born-to-win"),
  shirt("fut4", "PROVE BY ACTIONS", "prove-by-actions"),
  shirt("fut3", "BUT ONE DAY", "but-one-day"),
  shirt("fut6", "NO COMMENTS", "no-comments"),
  shirt("fut7", "WATCH DEMO", "watch-demo"),
  shirt("fut5", "I JUST F**KING DESTROYED THEM", "destroyed-them"),
  shirt("fut8", "LIMITLESS POTENTIAL", "limitless-potential"),
  shirt("fut1", "WORDS / ACTIONS", "words-actions"),
  shirt("fut2", "BORN TO SHINE", "born-to-shine"),
] as const;

export const initialProductIndex = 1;
