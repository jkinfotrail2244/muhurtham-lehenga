import {
  useMemo,
  useState,
} from "react";

import {
  useSearchParams,
} from "react-router-dom";

import CollectionShowcase, {
  type SortOption,
} from "../components/collections/CollectionShowcase";

import type {
  CollectionProduct,
} from "../data/collectionCatalog";

import {
  usePublishedProducts,
  useActiveProductCategories,
  getProductSlug,
  getProductImages,
  type Product,
} from "../admin/services/productService";

import {
  normalizeCategory,
  type AdminCategory,
} from "../admin/services/categoryService";

/* ==========================================================
   TYPES
========================================================== */

type CategoryTab = {
  key: string;
  label: string;
};

type LegacyJewelleryCategory =
  | "bridal"
  | "necklaces"
  | "earrings"
  | "bangles"
  | "maang-tikka"
  | "accessories";

/* ==========================================================
   COLLECTION CONFIGURATION
========================================================== */

const COLLECTION = "jewellery";

const HERO_IMAGE =
  "/images/jewellery-hero.png";

/*
 * Use the existing jewellery collection cover image.
 *
 * No jewellery-editorial.png file is required.
 */

const EDITORIAL_IMAGE =
  "/images/jewellery-cover.png";

const DEFAULT_TITLE = "Jewellery";

const DEFAULT_DESCRIPTION =
  "Discover timeless jewellery, thoughtfully selected to complement your most beautiful moments.";

/* ==========================================================
   CATEGORY DESCRIPTIONS
========================================================== */

const descriptions: Record<
  LegacyJewelleryCategory,
  string
> = {
  bridal:
    "Exquisite pieces designed to complete your bridal look with tradition, grace and timeless elegance.",

  necklaces:
    "Beautifully detailed necklaces that bring refined elegance to every celebration.",

  earrings:
    "From delicate accents to statement pieces, discover jewellery made for your moment.",

  bangles:
    "Graceful finishing touches inspired by traditional craftsmanship and contemporary elegance.",

  "maang-tikka":
    "Intricate traditional adornments that beautifully complete your bridal ensemble.",

  accessories:
    "Thoughtfully selected details to complement your individual style.",
};

/* ==========================================================
   CATEGORY COMPATIBILITY

   Preserves existing jewellery category links.

   Category membership is determined by admin,
   not automatically inferred from product names.
========================================================== */

function getLegacyCategoryKey(
  categoryName: string,
): LegacyJewelleryCategory | null {
  const name = normalizeCategory(categoryName);

  switch (name) {
    case "bridal":
    case "bridal jewellery":
    case "bridal jewelry":
      return "bridal";

    case "necklaces":
    case "necklace":
    case "necklace sets":
    case "necklace set":
      return "necklaces";

    case "earrings":
    case "earring":
      return "earrings";

    case "bangles":
    case "bracelets":
    case "bangles & bracelets":
    case "bangles and bracelets":
      return "bangles";

    case "maang tikka":
      return "maang-tikka";

    case "accessories":
    case "accessory":
      return "accessories";

    default:
      return null;
  }
}

/* ==========================================================
   RESOLVE ACTIVE CATEGORY
========================================================== */

function resolveActiveCategory(
  categories: AdminCategory[],
  identifier: string,
): AdminCategory | undefined {
  const value = identifier.trim();

  if (
    !value ||
    value.toLowerCase() === "all"
  ) {
    return undefined;
  }

  /* Match unique admin category ID */

  const idMatch = categories.find(
    (category) =>
      category.id.toLowerCase() ===
      value.toLowerCase(),
  );

  if (idMatch) {
    return idMatch;
  }

  /* Match exact category name */

  const normalized =
    normalizeCategory(value);

  const nameMatch = categories.find(
    (category) =>
      normalizeCategory(category.name) ===
      normalized,
  );

  if (nameMatch) {
    return nameMatch;
  }

  /* Support previous category query URLs */

  const legacyKey =
    getLegacyCategoryKey(value);

  if (!legacyKey) {
    return undefined;
  }

  return categories.find(
    (category) =>
      getLegacyCategoryKey(category.name) ===
      legacyKey,
  );
}

/* ==========================================================
   PRODUCT CREATION DATE
========================================================== */

function getCreationTime(
  product: Product,
): number {
  const timestamp = Date.parse(
    product.createdAt || "",
  );

  return Number.isFinite(timestamp)
    ? timestamp
    : 0;
}

/* ==========================================================
   MAIN JEWELLERY PAGE
========================================================== */

export default function JewelleryPage() {
  const [searchParams, setSearchParams] =
    useSearchParams();

  const [sort, setSort] =
    useState<SortOption>("newest");

  /* ========================================================
     LIVE ADMIN PRODUCT INTEGRATION

     Product service handles:

     - Product visibility
     - Stock availability
     - Category activation
     - Product deletion
     - Collection assignment
     - Product updates
  ======================================================== */

  const publishedProducts =
    usePublishedProducts(COLLECTION);

  /* ========================================================
     LIVE ADMIN CATEGORY INTEGRATION

     Only active categories assigned to Jewellery
     are displayed on the storefront.
  ======================================================== */

  const registeredCategories =
    useActiveProductCategories(COLLECTION);

  /* ========================================================
     CATEGORY DISPLAY ORDER
  ======================================================== */

  const activeCategories = useMemo(() => {
    return [...registeredCategories].sort(
      (a, b) =>
        a.order - b.order ||
        a.name.localeCompare(b.name),
    );
  }, [registeredCategories]);

  /* ========================================================
     RESOLVE ACTIVE CATEGORY FROM URL

     Supported URLs:

     /en/jewellery
     /en/jewellery?category=bridal
     /en/jewellery?category=necklaces
     /en/jewellery?category=earrings
     /en/jewellery?category=bangles
     /en/jewellery?category=maang-tikka
     /en/jewellery?category=accessories

     Newly created categories:

     /en/jewellery?category=category-id
  ======================================================== */

  const requestedCategory =
    searchParams.get("category") || "all";

  const isAllCategories =
    requestedCategory
      .trim()
      .toLowerCase() === "all";

  const activeCategory =
    resolveActiveCategory(
      activeCategories,
      requestedCategory,
    );

  const categoryUnavailable =
    !isAllCategories &&
    !activeCategory;

  const selectedCategoryKey =
    isAllCategories
      ? "all"
      : activeCategory?.id || "unavailable";

  /* ========================================================
     GENERATE DYNAMIC CATEGORY NAVIGATION

     Newly created admin categories automatically appear.
  ======================================================== */

  const categories =
    useMemo<CategoryTab[]>(() => {
      return [
        {
          key: "all",
          label: "All Jewellery",
        },

        ...activeCategories.map(
          (category) => ({
            key: category.id,

            label: category.name,
          }),
        ),
      ];
    }, [activeCategories]);

  /* ========================================================
     DYNAMIC HERO TITLE
  ======================================================== */

  const heroTitle =
    activeCategory?.name ||
    DEFAULT_TITLE;

  /* ========================================================
     DYNAMIC HERO DESCRIPTION
  ======================================================== */

  const heroDescription = useMemo(() => {
    if (!activeCategory) {
      return DEFAULT_DESCRIPTION;
    }

    const legacyKey =
      getLegacyCategoryKey(
        activeCategory.name,
      );

    if (legacyKey) {
      return descriptions[legacyKey];
    }

    /*
     * Default description for newly created categories.
     */

    return "Discover beautifully selected jewellery, celebrating refined craftsmanship, individual style and timeless elegance.";
  }, [activeCategory]);

  /* ========================================================
     FILTER AND SORT PRODUCTS
  ======================================================== */

  const products =
    useMemo<CollectionProduct[]>(() => {
      /*
       * Do not display products belonging to an inactive,
       * deleted or unavailable category.
       */

      if (categoryUnavailable) {
        return [];
      }

      /* Filter products using actual admin category */

      const items =
        isAllCategories
          ? [...publishedProducts]
          : publishedProducts.filter(
              (product) =>
                normalizeCategory(
                  product.category || "",
                ) ===
                normalizeCategory(
                  activeCategory?.name || "",
                ),
            );

      /* Sort oldest products first */

      if (sort === "oldest") {
        items.sort(
          (a, b) =>
            getCreationTime(a) -
            getCreationTime(b),
        );
      }

      /* Sort featured products first */

      else if (sort === "featured") {
        items.sort(
          (a, b) =>
            Number(Boolean(b.featured)) -
              Number(Boolean(a.featured)) ||
            getCreationTime(b) -
              getCreationTime(a),
        );
      }

      /* Sort newest products first */

      else {
        items.sort(
          (a, b) =>
            getCreationTime(b) -
            getCreationTime(a),
        );
      }

      /* ====================================================
         CONVERT ADMIN PRODUCTS TO COLLECTION PRODUCTS
      ===================================================== */

      return items.map((product) => {
        const images =
          getProductImages(product);

        const categoryName =
          product.category || "";

        const registeredCategory =
          activeCategories.find(
            (category) =>
              normalizeCategory(category.name) ===
              normalizeCategory(categoryName),
          );

        return {
          id: product.id,

          slug: getProductSlug(product),

          name: product.name,

          color:
            product.color?.trim() ||
            undefined,

          description:
            product.description?.trim() ||
            "Discover this beautifully selected jewellery piece at our showroom.",

          /*
           * Use the actual admin product image.
           *
           * The editorial cover will never be substituted
           * for an individual product image here.
           */

          image: images[0] || "",

          featured: Boolean(
            product.featured,
          ),

          /*
           * Store the matching dynamic category key
           * and actual registered category label.
           */

          categories: Array.from(
            new Set(
              [
                registeredCategory?.id,
                categoryName,
              ].filter(
                (value): value is string =>
                  typeof value === "string" &&
                  value.length > 0,
              ),
            ),
          ),

          collection: COLLECTION,
        };
      });
    }, [
      publishedProducts,
      activeCategories,
      activeCategory,
      isAllCategories,
      categoryUnavailable,
      sort,
    ]);

  /* ========================================================
     HANDLE CATEGORY CHANGE
  ======================================================== */

  function handleCategoryChange(
    categoryKey: string,
  ) {
    /*
     * Prevent selection of an unknown
     * or inactive category.
     */

    if (
      !categories.some(
        (category) =>
          category.key === categoryKey,
      )
    ) {
      return;
    }

    setSearchParams((previous) => {
      const next =
        new URLSearchParams(previous);

      if (categoryKey === "all") {
        next.delete("category");
      } else {
        next.set(
          "category",
          categoryKey,
        );
      }

      return next;
    });
  }

  /* ========================================================
     RENDER JEWELLERY COLLECTION
  ======================================================== */

  return (
    <CollectionShowcase
      title={heroTitle}

      description={heroDescription}

      heroImage={HERO_IMAGE}

      collectionName="Jewellery"

      products={products}

      categories={categories}

      activeCategory={selectedCategoryKey}

      onCategoryChange={handleCategoryChange}

      sort={sort}

      onSortChange={setSort}

      editorialImage={EDITORIAL_IMAGE}

      editorialTitle="The Art of Adornment."

      editorialDescription="An expression of heritage, individuality and timeless elegance. Discover beautifully selected jewellery to complement your Muhurtham look."

      appointmentTitle="Complete Your Beautiful Moment."

      appointmentDescription="Explore our jewellery collection in person and discover pieces that perfectly complement your outfit."

      jewellery
    />
  );
}