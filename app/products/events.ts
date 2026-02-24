import { productCategories } from "@/app/products/data";

export type EventPageConfig = {
  id: string;
  name: string;
  description: string;
  categoryIds: string[];
  variationIds?: string[];
  templateIds?: string[];
};

export const eventPages: EventPageConfig[] = [
  {
    id: "wedding-studio",
    name: "Wedding Studio Pack",
    description: "Event-only storefront with curated square and 4R layouts.",
    categoryIds: ["photo-printing", "gift-set"],
    variationIds: ["4r-10x15", "instagram-large", "gift-set-1"],
    templateIds: ["sunset-classic", "modern-square"],
  },
];

export const getEventPage = (id?: string | null) =>
  eventPages.find((event) => event.id === id) ?? null;

export const getEventCategories = (eventId?: string | null) => {
  const event = getEventPage(eventId);
  if (!event) return [];
  return productCategories
    .filter((category) => event.categoryIds.includes(category.id))
    .map((category) => ({
      ...category,
      products: category.products.map((product) => ({
        ...product,
        variations: event.variationIds
          ? product.variations.filter((variation) => event.variationIds?.includes(variation.id))
          : product.variations,
      })),
    }));
};
