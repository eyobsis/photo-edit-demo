export type ProductVariation = {
  id: string;
  name: string;
  ratio: string;
  sizeLabel: string;
  price: number;
  description: string;
  templateIds: string[];
  isAccessory?: boolean;
  bundleSteps?: BundleStep[];
};

export type BundleStep = {
  id: string;
  label: string;
  templateId: string;
  ratio: string;
  requiredCount: number;
};

export type Product = {
  id: string;
  name: string;
  description: string;
  variations: ProductVariation[];
};

export type ProductCategory = {
  id: string;
  name: string;
  description: string;
  products: Product[];
};

const ratioTemplateMap: Record<string, string[]> = {
  "3:2": ["sunset-classic", "aurora-film", "brand-wall"],
  "1:1": ["modern-square", "metro-quad"],
  "3:4": ["strip-triple", "halo-duo", "midnight-neon", "festival-strip"],
  "4:5": ["story-bright", "halo-duo"],
};

const variation = (
  id: string,
  name: string,
  ratio: string,
  sizeLabel: string,
  price: number,
  description: string,
  templateOverride?: string[],
  isAccessory?: boolean,
  bundleSteps?: BundleStep[],
): ProductVariation => ({
  id,
  name,
  ratio,
  sizeLabel,
  price,
  description,
  templateIds: templateOverride ?? ratioTemplateMap[ratio] ?? [],
  isAccessory,
  bundleSteps,
});

const photoPrintSizes = [
  variation("4r-10x15", "4R", "3:2", "10×15 cm", 12, "Classic borderless glossy print."),
  variation("polaroid-large", "Polaroid Large", "3:2", "7.5×10 cm", 15, "Instant film vibe with soft matte edge."),
  variation("polaroid-square", "Polaroid Square", "1:1", "7.5×9 cm", 15, "Square crop with bold frame."),
  variation("polaroid-mini", "Polaroid Mini", "3:4", "5×7.5 cm", 10, "Mini portrait ratio."),
  variation("instax-mini", "Instax Mini", "3:4", "6×9 cm", 12, "Compact portrait card."),
  variation("instagram-large", "Instagram Large", "1:1", "7.5×7.5 cm", 14, "Social square favorite."),
  variation("instagram-mini", "Instagram Mini", "1:1", "5×5 cm", 9, "Pocket-sized square."),
];

const magnetSizes = [
  variation("magnet-4r", "Magnet 4R", "3:2", "10×15 cm", 18, "Flexible magnet sheet with protective laminate."),
  variation("magnet-polaroid", "Magnet Polaroid", "3:2", "7.5×10 cm", 17, "Matte magnetic finish."),
  variation("magnet-polaroid-square", "Magnet Square", "1:1", "7.5×9 cm", 17, "Square magnet for lockers."),
  variation("magnet-polaroid-mini", "Magnet Mini", "3:4", "5×7.5 cm", 15, "Mini portrait magnet."),
  variation("magnet-instax", "Magnet Instax", "3:4", "6×9 cm", 16, "Instax magnet for fridges."),
  variation("magnet-ig-large", "Magnet IG Large", "1:1", "7.5×7.5 cm", 16, "Square magnet."),
  variation("magnet-ig-mini", "Magnet IG Mini", "1:1", "5×5 cm", 14, "Mini square magnet."),
  variation("magnet-portrait", "Magnet Portrait", "4:5", "8×10 cm", 18, "Tall portrait magnet."),
  variation("magnet-wide", "Magnet Wide", "3:2", "13×18 cm", 20, "Panorama magnet."),
];

export const productCategories: ProductCategory[] = [
  {
    id: "photo-printing",
    name: "Photo Printing",
    description: "Everyday prints and Insta-friendly cuts.",
    products: [
      {
        id: "standard-print",
        name: "Photo Printing",
        description: "Flexible print sizes for classic photo orders.",
        variations: photoPrintSizes,
      },
    ],
  },
  {
    id: "special-theme",
    name: "Special Theme",
    description: "Seasonal frame sets using the same sizes.",
    products: [
      {
        id: "theme-collection",
        name: "Special Theme Prints",
        description: "Holiday-inspired and event-ready borders.",
        variations: photoPrintSizes.map((item) => ({
          ...item,
          id: `${item.id}-theme`,
          name: `${item.name} (Theme)`
        })),
      },
    ],
  },
  {
    id: "photo-magnet",
    name: "Photo Magnet",
    description: "Nine magnet variations based on print sizes.",
    products: [
      {
        id: "magnet-collection",
        name: "Photo Magnet",
        description: "Flexible magnets for fridges and lockers.",
        variations: magnetSizes,
      },
    ],
  },
  {
    id: "photo-keychain",
    name: "Photo Keychain",
    description: "Pocket-friendly keepsakes.",
    products: [
      {
        id: "keychain",
        name: "Photo Keychain",
        description: "Carry your favorite moments.",
        variations: [
          variation("keychain-rect", "Rectangle Keychain", "3:2", "3×4.5 cm", 25, "Acrylic rectangle."),
          variation("keychain-round", "Round Keychain", "1:1", "4 cm", 25, "Circular acrylic."),
          variation(
            "keychain-strip",
            "Strip Keychain",
            "3:4",
            "2.5×7.5 cm",
            25,
            "Vertical strip with three photo slots.",
            ["strip-triple"],
          ),
        ],
      },
    ],
  },
  {
    id: "gift-set",
    name: "Gift Set / Combo",
    description: "Bundled prints with guided steps.",
    products: [
      {
        id: "gift-set",
        name: "Gift Sets",
        description: "Multiple sizes in one order.",
        variations: [
          variation(
            "gift-set-1",
            "Gift Set 1",
            "Mixed",
            "5× 4R + 5× Instagram Large",
            120,
            "Step 1: 4R uploads, Step 2: Instagram uploads.",
            ["sunset-classic", "modern-square"],
            false,
            [
              { id: "step-4r", label: "4R Prints", templateId: "sunset-classic", ratio: "3:2", requiredCount: 5 },
              { id: "step-ig", label: "Instagram Large", templateId: "modern-square", ratio: "1:1", requiredCount: 5 },
            ],
          ),
          variation(
            "gift-set-2",
            "Gift Set 2",
            "Mixed",
            "10× 4R + 10× Instagram Large",
            220,
            "Guided two-step bundle workflow.",
            ["sunset-classic", "modern-square"],
            false,
            [
              { id: "step-4r", label: "4R Prints", templateId: "sunset-classic", ratio: "3:2", requiredCount: 10 },
              { id: "step-ig", label: "Instagram Large", templateId: "modern-square", ratio: "1:1", requiredCount: 10 },
            ],
          ),
        ],
      },
    ],
  },
  {
    id: "accessories",
    name: "Accessories",
    description: "Add-ons that require no customization.",
    products: [
      {
        id: "accessories",
        name: "Accessories",
        description: "Frames, albums, and display add-ons.",
        variations: [
          variation("wooden-frame", "Wooden Frame", "N/A", "Assorted", 35, "Natural wood display frame.", [], true),
          variation("acrylic-frame", "Acrylic Frame", "N/A", "Assorted", 45, "Clear acrylic stand.", [], true),
          variation("albums", "Photo Album", "N/A", "20 pages", 60, "Linen bound album.", [], true),
          variation("rope", "Photo Rope", "N/A", "2 m", 12, "Rope + clips.", [], true),
        ],
      },
    ],
  },
];

export const getVariationById = (id?: string | null) => {
  if (!id) return null;
  for (const category of productCategories) {
    for (const product of category.products) {
      const variation = product.variations.find((item) => item.id === id);
      if (variation) {
        return { category, product, variation };
      }
    }
  }
  return null;
};
