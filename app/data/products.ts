export const shirtSizes = ["XS", "S", "M", "L", "XL", "XXL", "3XL", "4XL", "5XL", "6XL"] as const;
export type ShirtSize = (typeof shirtSizes)[number];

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
  backThumbnail: string;
  frontThumbnail: string;
  sizes: readonly ShirtSize[];
  description?: string;
  care?: string;
  delivery?: string;
  additionalPhotos?: readonly { src: string; thumbnail: string; label: string }[];
}>;

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const frontImage = `${basePath}/signature/ego-front.webp`;

export const storefrontHome = `${basePath}/`;
export const sizeChartImage = `${basePath}/signature/size-chart.png`;
export const priceFormat = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  maximumFractionDigits: 0,
});

export function productHref(slug: string) {
  return `${storefrontHome}products/${slug}/`;
}

function shirt(id: string, title: string, slug: string, player: string): Product {
  return {
    id,
    title,
    player,
    price: 2000,
    frontImage,
    frontThumbnail: `${basePath}/signature/ego-front-thumb.webp`,
    backThumbnail: `${basePath}/signature/${slug}-thumb.webp`,
    sizes: shirtSizes,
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
