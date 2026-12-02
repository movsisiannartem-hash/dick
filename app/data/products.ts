export type Product = Readonly<{
  id: string;
  title: string;
  image: string;
  smallImage: string;
  largeImage: string;
  slug: string;
}>;

function shirt(id: string, title: string, slug: string): Product {
  return {
    id,
    title,
    image: `/signature/${slug}-1280.webp`,
    smallImage: `/signature/${slug}-640.webp`,
    largeImage: `/signature/${slug}-1920.webp`,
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
