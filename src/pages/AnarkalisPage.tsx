import {
  useMemo,
  useState,
} from "react";

import { useSearchParams } from "react-router-dom";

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

/* ==========================================================
   COLLECTION CONFIGURATION
========================================================== */

const COLLECTION = "anarkalis";

const HERO_IMAGE =
  "/images/anarkali-hero.png";

const EDITORIAL_IMAGE =
  "/images/anarkali-cover.png";

const DEFAULT_TITLE =
  "The Anarkali Collection";

const DEFAULT_DESCRIPTION =
  "Discover graceful silhouettes, intricate craftsmanship and timeless elegance, thoughtfully selected for your most beautiful moments.";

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
   CATEGORY RESOLUTION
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

  /* Match category ID */

  const idMatch = categories.find(
    (category) =>
      category.id.toLowerCase() ===
      value.toLowerCase(),
  );

  if (idMatch) {
    return idMatch;
  }

  /* Match category name */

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

  /* Support previous Anarkali category URLs */

  if (
    normalized === "anarkali" ||
    normalized === "anarkalis"
  ) {
    return categories.find((category) => {
      const name = normalizeCategory(
        category.name,
      );

      return (
        name === "anarkali" ||
        name === "anarkalis"
      );
    });
  }

  return undefined;
}

/* ==========================================================
   MAIN ANARKALIS PAGE
========================================================== */

export default function AnarkalisPage() {
  const [sort, setSort] =
    useState<SortOption>("newest");

  const [searchParams, setSearchParams] =
    useSearchParams();

  /* ========================================================
     LIVE ADMIN PRODUCT INTEGRATION

     Only published, active and available products
     are returned by the product service.
  ======================================================== */

  const publishedProducts =
    usePublishedProducts(COLLECTION);

  /* ========================================================
     LIVE ADMIN CATEGORY INTEGRATION

     Only active categories assigned to Anarkalis
     are displayed on this page.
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
     RESOLVE CATEGORY FROM URL

     /en/anarkalis
     /en/anarkalis?category=category-id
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
     GENERATE DYNAMIC CATEGORY TABS
  ======================================================== */

  const categories =
    useMemo<CategoryTab[]>(() => {
      return [
        {
          key: "all",
          label: "All Anarkalis",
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
     DYNAMIC HERO CONTENT
  ======================================================== */

  const heroTitle =
    activeCategory?.name ||
    DEFAULT_TITLE;

  const heroDescription =
    activeCategory
      ? "Discover beautifully selected Anarkalis, celebrating graceful silhouettes, intricate detailing and timeless elegance."
      : DEFAULT_DESCRIPTION;

  /* ========================================================
     FILTER AND SORT PRODUCTS
  ======================================================== */

  const products =
    useMemo<CollectionProduct[]>(() => {
      /*
       * Do not display products from an unavailable
       * or inactive category.
       */

      if (categoryUnavailable) {
        return [];
      }

      /* Filter using the actual admin category */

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

        return {
          id: product.id,

          slug: getProductSlug(product),

          name: product.name,

          color:
            product.color?.trim() ||
            undefined,

          /*
           * Only the actual product image is used.
           * No unrelated collection or product photograph
           * is introduced as a fallback.
           */

          image: images[0] || "",

          description:
            product.description?.trim() ||
            "Discover this beautifully selected Anarkali at our showroom.",

          featured: Boolean(
            product.featured,
          ),

          /*
           * Store the actual category configured in admin.
           * No hardcoded "anarkali" category.
           */

          categories: categoryName
            ? [categoryName]
            : [],

          collection: COLLECTION,
        };
      });
    }, [
      publishedProducts,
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
     RENDER COLLECTION PAGE
  ======================================================== */

  return (
    <CollectionShowcase
      title={heroTitle}

      description={heroDescription}

      heroImage={HERO_IMAGE}

      collectionName="Anarkalis"

      products={products}

      categories={categories}

      activeCategory={selectedCategoryKey}

      onCategoryChange={handleCategoryChange}

      sort={sort}

      onSortChange={setSort}

      editorialImage={EDITORIAL_IMAGE}

      editorialTitle="Elegance in Motion."

      editorialDescription="Thoughtfully selected for celebrations, intimate gatherings and life's unforgettable moments. Discover flowing silhouettes and beautifully detailed craftsmanship."

      appointmentTitle="Your Next Beautiful Moment Awaits."

      appointmentDescription="Visit our showroom to explore the Anarkali collection and discover the Muhurtham experience in person."
    />
  );
}