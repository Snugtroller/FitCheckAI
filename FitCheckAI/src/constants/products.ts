export type Product = {
  id: string;
  brand: string;
  name: string;
  price: number;
  description: string;
  image: string;
  colors: string[];
  sizes: string[];
};

// Keep IDs in sync with Backend/app/catalogue.py
export const products: Product[] = [
  {
    id: "1",
    brand: "FITCHECK COLLECTION",
    name: "Wide-leg tailored pants",
    price: 2499,
    description:
      "A refined everyday essential. Designed with a relaxed silhouette, high waist and a clean tailored finish.",
    image:
      "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=1000",
    colors: ["#292821", "#C5B8A5", "#77766D"],
    sizes: ["XS", "S", "M", "L", "XL"],
  },
  {
    id: "2",
    brand: "FITCHECK COLLECTION",
    name: "Relaxed linen shirt",
    price: 1799,
    description:
      "An effortless relaxed-fit shirt made for everyday styling. A versatile addition to your wardrobe.",
    image:
      "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=1000",
    colors: ["#E8E0D2", "#292821", "#A6B5A0"],
    sizes: ["XS", "S", "M", "L", "XL"],
  },
  {
    id: "3",
    brand: "FITCHECK COLLECTION",
    name: "Soft drape trousers",
    price: 2199,
    description:
      "Flowing trousers with a relaxed drape and a minimal silhouette. Made for versatile styling.",
    image:
      "https://images.unsplash.com/photo-1506629905607-d9e297d5e7b5?w=1000",
    colors: ["#292821", "#B7A48D", "#D8D0C4"],
    sizes: ["XS", "S", "M", "L", "XL"],
  },
  {
    id: "4",
    brand: "FITCHECK COLLECTION",
    name: "Minimal midi dress",
    price: 2999,
    description:
      "A timeless midi dress with a minimal design. An easy choice for both casual and elevated looks.",
    image:
      "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=1000",
    colors: ["#292821", "#A58B78", "#E8DDD0"],
    sizes: ["XS", "S", "M", "L", "XL"],
  },
];

export function findProduct(id?: string) {
  return products.find((p) => p.id === id);
}
