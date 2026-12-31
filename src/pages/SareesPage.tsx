import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  ArrowUpRight,
  ChevronDown,
  Check,
  ImageOff,
} from "lucide-react";

import {
  Link,
  useLocation,
  useSearchParams,
} from "react-router-dom";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";

import {
  usePublishedProducts,
  useActiveProductCategories,
  getProductDetailPath,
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

type SortOption = "newest" | "oldest" | "featured";

type LegacyCategory =
  | "bridal"
  | "occasion"
  | "kanjivaram";

type HeroContent = {
  title: string;
  description: string;
  image: string;
};

type CategoryTab = {
  key: string;
  label: string;
  path: string;
};

/* ==========================================================
   ROUTES
========================================================== */

const SAREES_PATH = "/en/sarees";

const APPOINTMENT_PATH = "/en/appointment";

/* ==========================================================
   HERO CONTENT
========================================================== */

const heroContent = {
  all: {
    title: "Sarees",

    description:
      "Discover a refined selection of bridal and occasion sarees, celebrating graceful draping, timeless colour and Indian craftsmanship.",

    image: "/images/sarees-hero.png",
  },

  bridal: {
    title: "Bridal Sarees",

    description:
      "Timeless elegance and exquisite craftsmanship for the most beautiful moments of your wedding journey.",

    image: "/images/sarees-hero.png",
  },

  occasion: {
    title: "Occasion Sarees",

    description:
      "Beautifully crafted sarees for celebrations, special occasions and unforgettable moments.",

    image: "/images/sarees-hero.png",
  },

  kanjivaram: {
    title: "Kanjivaram Sarees",

    description:
      "Discover the timeless beauty of traditional Kanjivaram sarees, with rich colours, graceful draping and intricate detailing.",

    image: "/images/sarees-hero.png",
  },
} satisfies Record<string, HeroContent>;

/* ==========================================================
   EDITORIAL IMAGE

   Separate from the product images.
========================================================== */

const EDITORIAL_IMAGE =
  "/images/saree-collection.png";

/* ==========================================================
   SORT OPTIONS
========================================================== */

const sortOptions: {
  value: SortOption;
  label: string;
}[] = [
  {
    value: "newest",
    label: "New Arrivals",
  },
  {
    value: "oldest",
    label: "Oldest First",
  },
  {
    value: "featured",
    label: "Featured Pieces",
  },
];

/* ==========================================================
   SHARED STYLES
========================================================== */

const focusClass = `
  focus-visible:outline-2
  focus-visible:outline-offset-4
  focus-visible:outline-[#BD9866]
`;

/* ==========================================================
   CATEGORY HELPERS
========================================================== */

function getLegacyCategoryKey(
  categoryName: string,
): LegacyCategory | null {
  const name = normalizeCategory(categoryName);

  if (
    name === "bridal sarees" ||
    name === "bridal saree"
  ) {
    return "bridal";
  }

  if (
    name === "occasion sarees" ||
    name === "occasion saree" ||
    name === "guest sarees" ||
    name === "guest saree"
  ) {
    return "occasion";
  }

  if (
    name === "kanjivaram sarees" ||
    name === "kanjivaram saree" ||
    name === "kanchipuram sarees" ||
    name === "kanchipuram saree"
  ) {
    return "kanjivaram";
  }

  return null;
}

/* ==========================================================
   RESOLVE ACTIVE CATEGORY
========================================================== */

function resolveActiveCategory(
  categories: AdminCategory[],
  identifier: string,
): AdminCategory | undefined {
  const value = identifier.trim();

  if (!value || value.toLowerCase() === "all") {
    return undefined;
  }

  const normalized = normalizeCategory(value);

  // Match the unique category ID.

  const idMatch = categories.find(
    (category) =>
      category.id.toLowerCase() === value.toLowerCase(),
  );

  if (idMatch) {
    return idMatch;
  }

  // Match the actual admin category name.

  const nameMatch = categories.find(
    (category) =>
      normalizeCategory(category.name) === normalized,
  );

  if (nameMatch) {
    return nameMatch;
  }

  // Support existing Bridal Saree URLs.

  if (normalized === "bridal") {
    return categories.find(
      (category) =>
        getLegacyCategoryKey(category.name) === "bridal",
    );
  }

  // Support existing Occasion Saree URLs.

  if (
    normalized === "occasion" ||
    normalized === "guest"
  ) {
    return categories.find(
      (category) =>
        getLegacyCategoryKey(category.name) === "occasion",
    );
  }

  // Support Kanjivaram category query URLs.

  if (
    normalized === "kanjivaram" ||
    normalized === "kanchipuram"
  ) {
    return categories.find(
      (category) =>
        getLegacyCategoryKey(category.name) === "kanjivaram",
    );
  }

  return undefined;
}

/* ==========================================================
   CATEGORY URL GENERATION
========================================================== */

function getCategoryPath(
  category: AdminCategory,
): string {
  const legacyKey = getLegacyCategoryKey(category.name);

  if (legacyKey === "bridal") {
    return `${SAREES_PATH}/bridal`;
  }

  if (legacyKey === "occasion") {
    return `${SAREES_PATH}/occasion`;
  }

  /*
   * Kanjivaram and newly created categories use their ID.
   * No additional App.tsx route is required.
   */

  return `${SAREES_PATH}?category=${encodeURIComponent(
    category.id,
  )}`;
}

/* ==========================================================
   PRODUCT CREATION DATE
========================================================== */

function getCreationTime(product: Product): number {
  const timestamp = Date.parse(product.createdAt || "");

  return Number.isFinite(timestamp) ? timestamp : 0;
}

/* ==========================================================
   APPOINTMENT BUTTON

   Silk ribbon reveal animation
========================================================== */

type AppointmentButtonProps = {
  light?: boolean;
};

function AppointmentButton({
  light = false,
}: AppointmentButtonProps) {
  return (
    <Link
      to={APPOINTMENT_PATH}
      className={`
        group relative isolate inline-flex min-h-12
        items-center justify-center gap-4 overflow-hidden
        border px-6 py-3.5
        text-[11px] font-medium uppercase
        tracking-[0.15em]
        transition-colors duration-500

        ${focusClass}

        ${
          light
            ? "border-[#FCF7F0] bg-[#FCF7F0] text-[#28190F]!"
            : "border-[#49301F] bg-[#49301F] text-[#FCF7F0]!"
        }

        hover:text-[#28190F]!
        focus-visible:text-[#28190F]!
      `}
    >
      {/* Gold silk ribbon */}

      <span
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-0 -z-10
          origin-left scale-x-0 bg-[#D6B88E]
          transition-transform duration-500 ease-out
          group-hover:scale-x-100
          group-focus-visible:scale-x-100
          motion-reduce:transition-none
        "
      />

      {/* Champagne light reflection */}

      <span
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-y-0 left-0
          -z-10 w-1/3 translate-x-[-200%]
          skew-x-[-20deg]
          bg-white/25
          transition-transform duration-700
          group-hover:translate-x-[400%]
          group-focus-visible:translate-x-[400%]
          motion-reduce:hidden
        "
      />

      <span>Book an Appointment</span>

      <ArrowUpRight
        size={16}
        strokeWidth={1.4}
        aria-hidden="true"
        className="
          transition-transform duration-300
          motion-safe:group-hover:translate-x-0.5
          motion-safe:group-hover:-translate-y-0.5
        "
      />
    </Link>
  );
}

/* ==========================================================
   SORT DROPDOWN

   Opens downwards.
========================================================== */

type SortDropdownProps = {
  value: SortOption;
  onChange: (value: SortOption) => void;
};

function SortDropdown({
  value,
  onChange,
}: SortDropdownProps) {
  const [open, setOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);

  const menuId = useId();

  const reduceMotion = useReducedMotion();

  const selectedLabel =
    sortOptions.find(
      (option) => option.value === value,
    )?.label || "New Arrivals";

  /* Close when clicking outside */

  useEffect(() => {
    if (!open) return;

    function handleOutsideClick(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !dropdownRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener(
      "pointerdown",
      handleOutsideClick,
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick,
      );
    };
  }, [open]);

  return (
    <div
      ref={dropdownRef}
      className="relative z-30 w-full shrink-0 sm:w-51.25"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.preventDefault();

          setOpen(false);

          triggerRef.current?.focus();
        }
      }}
      onBlur={(event) => {
        if (
          event.relatedTarget instanceof Node &&
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          setOpen(false);
        }
      }}
    >
      {/* Dropdown trigger */}

      <button
        ref={triggerRef}
        type="button"
        aria-label={`Sort by: ${selectedLabel}`}
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => {
          setOpen((previous) => !previous);
        }}
        className={`
          flex min-h-11 w-full items-center
          justify-between gap-4
          border bg-[#FCF7F0]
          px-4 py-3 text-left text-sm
          text-[#28190F]!
          transition-colors duration-300

          ${focusClass}

          ${
            open
              ? "border-[#BD9866]"
              : "border-[#D8C9B7] hover:border-[#BD9866]"
          }
        `}
      >
        {selectedLabel}

        <ChevronDown
          size={16}
          strokeWidth={1.5}
          aria-hidden="true"
          className={`
            shrink-0 text-[#87623E]
            transition-transform duration-300
            ${open ? "rotate-180" : ""}
          `}
        />
      </button>

      {/* Dropdown menu */}

      <AnimatePresence>
        {open && (
          <motion.div
            id={menuId}
            role="group"
            aria-label="Sort sarees"
            initial={
              reduceMotion
                ? false
                : {
                    opacity: 0,
                    y: -6,
                    scaleY: 0.96,
                  }
            }
            animate={{
              opacity: 1,
              y: 0,
              scaleY: 1,
            }}
            exit={{
              opacity: 0,
              y: reduceMotion ? 0 : -6,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.22,
            }}
            className="
              absolute left-0 top-full z-50
              mt-2 w-full origin-top
              border border-[#BD9866]/60
              bg-[#FCF7F0] p-1.5
              shadow-[0_12px_30px_rgba(40,25,15,0.13)]
            "
          >
            {sortOptions.map((option) => {
              const selected = option.value === value;

              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    onChange(option.value);

                    setOpen(false);

                    triggerRef.current?.focus();
                  }}
                  className={`
                    flex w-full items-center
                    justify-between gap-3
                    border-l-2 px-3 py-3
                    text-left text-sm text-[#28190F]!
                    transition-colors duration-300

                    ${focusClass}

                    ${
                      selected
                        ? "border-[#BD9866] bg-[#E8DACB]"
                        : "border-transparent hover:border-[#BD9866] hover:bg-[#E8DACB]"
                    }
                  `}
                >
                  {option.label}

                  {selected && (
                    <Check
                      size={15}
                      strokeWidth={1.6}
                      className="text-[#87623E]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ==========================================================
   PRODUCT IMAGE COMPONENT

   Uses actual admin-managed product images.
   No unrelated product image fallback.
========================================================== */

type ProductImageProps = {
  src?: string;
  alt: string;
  eager?: boolean;
};

function ProductImage({
  src,
  alt,
  eager = false,
}: ProductImageProps) {
  const [failedSource, setFailedSource] =
    useState<string | null>(null);

  const unavailable = !src || failedSource === src;

  return (
    <div
      className="
        relative aspect-4/5
        overflow-hidden bg-[#E8DACB]
      "
    >
      {unavailable ? (
        <div
          role="img"
          aria-label={`${alt} — image unavailable`}
          className="
            absolute inset-0
            flex flex-col items-center justify-center
            gap-3 px-4 text-center
            text-[#87623E]!
          "
        >
          <ImageOff
            size={32}
            strokeWidth={1.2}
            aria-hidden="true"
          />

          <span className="font-serif text-sm">
            Image unavailable
          </span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          onError={() => {
            setFailedSource(src);
          }}
          className="
            absolute inset-0 h-full w-full
            object-cover object-center
            transition-transform duration-700 ease-out
            motion-safe:group-hover:scale-[1.06]
            motion-safe:group-focus-visible:scale-[1.06]
          "
        />
      )}
    </div>
  );
}

/* ==========================================================
   SAREE PRODUCT CARD
========================================================== */

type SareeCardProps = {
  product: Product;
  index: number;
};

function SareeCard({
  product,
  index,
}: SareeCardProps) {
  const reduceMotion = useReducedMotion();

  const productImages = getProductImages(product);

  const image = productImages[0];

  const detailPath = getProductDetailPath(product);

  return (
    <motion.article
      initial={
        reduceMotion
          ? false
          : {
              opacity: 0,
              y: 18,
            }
      }
      whileInView={{
        opacity: 1,
        y: 0,
      }}
      viewport={{
        once: true,
        amount: 0.1,
      }}
      transition={{
        duration: reduceMotion ? 0 : 0.55,

        delay: reduceMotion
          ? 0
          : Math.min(index * 0.06, 0.24),
      }}
      className="
        h-full min-w-0
        border border-[#D8C9B7]
        bg-[#FCF7F0]
        transition-shadow duration-500
        hover:shadow-[0_12px_30px_rgba(40,25,15,0.08)]
      "
    >
      <Link
        to={detailPath}
        aria-label={`View ${product.name}`}
        className={`group flex h-full flex-col ${focusClass}`}
      >
        {/* Product image */}

        <div className="relative">
          <ProductImage
            key={image || "unavailable"}
            src={image}
            alt={product.name}
            eager={index < 4}
          />

          {/* Image gradient */}

          <div
            aria-hidden="true"
            className="
              pointer-events-none absolute inset-0
              bg-linear-to-t from-[#28190F]/25
              via-transparent to-transparent
            "
          />

          {/* Featured label */}

          {product.featured && (
            <span
              className="
                absolute left-3 top-3
                bg-[#FCF7F0] px-3 py-1.5
                text-[10px] uppercase
                tracking-[0.12em]
                text-[#49301F]!
              "
            >
              Featured
            </span>
          )}

          {/* Image hover arrow */}

          <span
            aria-hidden="true"
            className="
              absolute bottom-4 right-4
              flex h-10 w-10 items-center
              justify-center rounded-full
              border border-[#FCF7F0]/80
              bg-[#28190F]/35
              text-[#FCF7F0]!
              backdrop-blur-sm
              transition-all duration-500
              group-hover:border-[#D6B88E]
              group-hover:bg-[#D6B88E]
              group-hover:text-[#28190F]!
            "
          >
            <ArrowUpRight
              size={18}
              strokeWidth={1.3}
            />
          </span>
        </div>

        {/* Product content */}

        <div className="flex flex-1 flex-col p-4 sm:p-5">
          {/* Actual registered category */}

          <p
            className="
              text-[10px] font-medium uppercase
              tracking-[0.15em]
              text-[#87623E]!
            "
          >
            {product.category || "Sarees"}
          </p>

          {/* Product name */}

          <h2
            className="
              mt-2 font-display text-[25px]
              leading-tight wrap-break-word
              text-[#28190F]!
              transition-colors duration-300
              group-hover:text-[#87623E]!
            "
          >
            {product.name}
          </h2>

          {/* Product description */}

          {product.description?.trim() && (
            <p
              className="
                mt-3 line-clamp-3 font-display
                text-[15px] leading-[1.7]
                text-[#604531]!
              "
            >
              {product.description}
            </p>
          )}

          {/* Product colour and details link */}

          <div className="mt-auto pt-5">
            <div
              className="
                flex flex-wrap items-center
                justify-between gap-3
                border-t border-[#D8C9B7] pt-4
              "
            >
              {product.color?.trim() && (
                <span
                  className="
                    text-[10px] uppercase
                    tracking-widest
                    text-[#604531]!
                  "
                >
                  {product.color}
                </span>
              )}

              <span
                className="
                  ml-auto inline-flex items-center gap-2
                  text-[10px] font-medium uppercase
                  tracking-[0.12em]
                  text-[#49301F]!
                "
              >
                <span className="relative">
                  View Details

                  <span
                    aria-hidden="true"
                    className="
                      absolute -bottom-1 left-0
                      h-px w-full
                      origin-left scale-x-0
                      bg-[#BD9866]
                      transition-transform duration-300
                      group-hover:scale-x-100
                      group-focus-visible:scale-x-100
                      motion-reduce:transition-none
                    "
                  />
                </span>

                <ArrowUpRight
                  size={13}
                  strokeWidth={1.4}
                  aria-hidden="true"
                  className="
                    transition-transform duration-300
                    motion-safe:group-hover:translate-x-0.5
                    motion-safe:group-hover:-translate-y-0.5
                  "
                />
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}

/* ==========================================================
   MAIN SAREES PAGE
========================================================== */

export default function SareesPage() {
  const { pathname } = useLocation();

  const [searchParams] = useSearchParams();

  const [sort, setSort] =
    useState<SortOption>("newest");

  const reduceMotion = useReducedMotion();

  /* ========================================================
     LIVE ADMIN PRODUCT INTEGRATION
  ======================================================== */

  const publishedProducts =
    usePublishedProducts("sarees");

  /* ========================================================
     LIVE ADMIN CATEGORY INTEGRATION
  ======================================================== */

  const registeredCategories =
    useActiveProductCategories("sarees");

  /* ========================================================
     CATEGORY DISPLAY ORDER

     Uses the order configured in admin.
  ======================================================== */

  const activeCategories = useMemo(() => {
    return [...registeredCategories].sort(
      (a, b) =>
        a.order - b.order ||
        a.name.localeCompare(b.name),
    );
  }, [registeredCategories]);

  /* ========================================================
     CATEGORY ROUTING

     Existing URLs:
     /en/sarees
     /en/sarees/bridal
     /en/sarees/occasion

     Dynamic category URLs:
     /en/sarees?category=category-id
  ======================================================== */

  const pathParts = pathname.split("/").filter(Boolean);

  const pathIdentifier = pathParts[2] || "";

  const queryIdentifier =
    searchParams.get("category") || "";

  const requestedCategory =
    pathIdentifier || queryIdentifier || "all";

  const isAllCategories =
    requestedCategory.trim().toLowerCase() === "all";

  const activeCategory = resolveActiveCategory(
    activeCategories,
    requestedCategory,
  );

  const categoryUnavailable =
    !isAllCategories && !activeCategory;

  const selectedCategoryKey =
    isAllCategories
      ? "all"
      : activeCategory?.id || "unavailable";

  /* ========================================================
     GENERATE CATEGORY TABS
  ======================================================== */

  const categories = useMemo<CategoryTab[]>(() => {
    return [
      {
        key: "all",
        label: "All Sarees",
        path: SAREES_PATH,
      },

      ...activeCategories.map((category) => ({
        key: category.id,

        label: category.name,

        path: getCategoryPath(category),
      })),
    ];
  }, [activeCategories]);

  /* ========================================================
     ACTIVE HERO CONTENT
  ======================================================== */

  const hero = useMemo<HeroContent>(() => {
    if (!activeCategory) {
      return heroContent.all;
    }

    const legacyKey = getLegacyCategoryKey(
      activeCategory.name,
    );

    if (legacyKey) {
      return {
        ...heroContent[legacyKey],

        title: activeCategory.name,
      };
    }

    return {
      title: activeCategory.name,

      description:
        "Discover beautifully selected sarees that celebrate graceful silhouettes, refined detailing and timeless elegance.",

      image: heroContent.all.image,
    };
  }, [activeCategory]);

  /* ========================================================
     FILTER AND SORT PRODUCTS

     Uses actual registered categories.

     No automatic category classification based
     on product names or hardcoded product data.
  ======================================================== */

  const filteredSarees = useMemo(() => {
    if (categoryUnavailable) {
      return [];
    }

    const items = isAllCategories
      ? [...publishedProducts]
      : publishedProducts.filter(
          (product) =>
            normalizeCategory(product.category || "") ===
            normalizeCategory(activeCategory?.name || ""),
        );

    // Oldest products first.

    if (sort === "oldest") {
      return items.sort(
        (a, b) =>
          getCreationTime(a) -
          getCreationTime(b),
      );
    }

    // Featured products first.

    if (sort === "featured") {
      return items.sort(
        (a, b) =>
          Number(Boolean(b.featured)) -
            Number(Boolean(a.featured)) ||
          getCreationTime(b) -
            getCreationTime(a),
      );
    }

    // Newest products first.

    return items.sort(
      (a, b) =>
        getCreationTime(b) -
        getCreationTime(a),
    );
  }, [
    publishedProducts,
    activeCategory,
    isAllCategories,
    categoryUnavailable,
    sort,
  ]);

  /* ========================================================
     RENDER PAGE
  ======================================================== */

  return (
    <main
      lang="en"
      className="
        mc-theme min-h-screen
        bg-[#F8F0E6]!
        text-[#28190F]!
      "
    >
      {/* ====================================================
          HERO SECTION
      ===================================================== */}

      <section
        className="
          relative isolate flex min-h-67.5
          items-center overflow-hidden
          bg-[#28190F]
          sm:min-h-77.5
          lg:min-h-85
        "
      >
        {/* Hero PNG image with fade animation */}

        <AnimatePresence>
          <motion.img
            key={hero.image}
            src={hero.image}
            alt=""
            aria-hidden="true"
            loading="eager"
            fetchPriority="high"
            decoding="async"
            initial={
              reduceMotion
                ? false
                : { opacity: 0 }
            }
            animate={{
              opacity: 1,
            }}
            exit={{
              opacity: 0,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.8,
              ease: "easeInOut",
            }}
            onError={(event) => {
              event.currentTarget.style.visibility =
                "hidden";
            }}
            className="
              pointer-events-none
              absolute inset-0 z-0
              h-full w-full
              object-cover object-center
            "
          />
        </AnimatePresence>

        {/* Chocolate brown gradient */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute inset-0 z-10
          "
          style={{
            background:
              "linear-gradient(90deg, rgba(40,25,15,0.85) 0%, rgba(40,25,15,0.65) 25%, rgba(40,25,15,0.30) 55%, rgba(40,25,15,0.08) 100%)",
          }}
        />

        {/* Hero content */}

        <div
          className="
            relative z-20
            mx-auto w-full max-w-[1600px]
            px-6 py-12 sm:px-10 lg:px-16
          "
        >
          <motion.div
            key={selectedCategoryKey}
            initial={
              reduceMotion
                ? false
                : {
                    opacity: 0,
                    y: 15,
                  }
            }
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.65,
              ease: "easeOut",
            }}
            className="max-w-140"
          >
            <h1
              className="
                font-display text-[38px]
                leading-[1.08] wrap-break-word
                text-[#FCF7F0]!
                sm:text-[46px]
                lg:text-[54px]
              "
            >
              {hero.title}
            </h1>

            <p
              className="
                mt-4 max-w-120
                font-display text-[17px]
                leading-relaxed text-[#FCF7F0]!
                sm:text-lg
              "
            >
              {hero.description}
            </p>

            <div className="mt-6">
              <AppointmentButton light />
            </div>
          </motion.div>
        </div>
      </section>

      {/* ====================================================
          CATEGORY NAVIGATION
      ===================================================== */}

      <section
        className="
          border-b border-[#D8C9B7]
          bg-[#F8F0E6]
        "
      >
        <div
          className="
            mx-auto flex max-w-[1600px]
            flex-col gap-5 px-5 py-5
            sm:px-10 lg:px-12
            xl:flex-row xl:items-center
            xl:justify-between
          "
        >
          {/* Dynamic category options */}

          <nav
            aria-label="Saree categories"
            className="
              flex min-w-0 flex-wrap
              items-center gap-2
            "
          >
            {categories.map((category) => {
              const active =
                selectedCategoryKey === category.key;

              return (
                <Link
                  key={category.key}
                  to={category.path}
                  aria-current={active ? "page" : undefined}
                  className={`
                    relative isolate inline-flex
                    min-h-11 items-center
                    justify-center overflow-hidden
                    border px-4 py-3
                    text-center text-[11px]
                    font-medium uppercase
                    tracking-widest
                    transition-colors duration-300
                    sm:px-5

                    ${focusClass}

                    ${
                      active
                        ? "border-[#49301F] text-[#FCF7F0]!"
                        : "border-[#D8C9B7] text-[#49301F]! hover:border-[#BD9866] hover:bg-[#E8DACB]"
                    }
                  `}
                >
                  {active && (
                    <motion.span
                      layoutId="active-saree-category"
                      aria-hidden="true"
                      className="
                        absolute inset-0 -z-10
                        bg-[#49301F]
                      "
                      transition={{
                        duration: reduceMotion ? 0 : 0.3,
                      }}
                    />
                  )}

                  {category.label}
                </Link>
              );
            })}
          </nav>

          {/* Product count and sort dropdown */}

          <div
            className="
              flex shrink-0 flex-col
              items-start gap-4
              sm:flex-row sm:items-center
              sm:justify-between
            "
          >
            <p
              role="status"
              aria-live="polite"
              className="
                shrink-0 text-sm
                text-[#604531]!
              "
            >
              {filteredSarees.length}{" "}
              {filteredSarees.length === 1
                ? "piece"
                : "pieces"}
            </p>

            <SortDropdown
              value={sort}
              onChange={setSort}
            />
          </div>
        </div>
      </section>

      {/* ====================================================
          PRODUCT COLLECTION
      ===================================================== */}

      <section
        aria-label="Saree collection"
        className="
          mx-auto max-w-[1600px]
          px-5 py-8
          sm:px-10 sm:py-10
          lg:px-12 lg:py-12
        "
      >
        {filteredSarees.length > 0 ? (
          <motion.div
            key={`${selectedCategoryKey}-${sort}`}
            className="
              grid auto-rows-fr
              grid-cols-1 items-stretch gap-5
              min-[480px]:grid-cols-2
              lg:grid-cols-3
              xl:grid-cols-4
            "
          >
            {filteredSarees.map((product, index) => (
              <SareeCard
                key={product.id}
                product={product}
                index={index}
              />
            ))}
          </motion.div>
        ) : (
          <motion.div
            initial={
              reduceMotion
                ? false
                : { opacity: 0 }
            }
            animate={{
              opacity: 1,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.4,
            }}
            className="
              flex min-h-60 flex-col
              items-center justify-center
              border border-[#D8C9B7]
              bg-[#FCF7F0]
              px-6 py-10 text-center
            "
          >
            {/* Empty collection state */}

            <h2
              className="
                font-display text-3xl
                text-[#28190F]!
              "
            >
              {categoryUnavailable
                ? "Category Unavailable"
                : "No Pieces Found"}
            </h2>

            <p
              className="
                mt-3 max-w-md text-sm
                leading-relaxed text-[#604531]!
              "
            >
              {categoryUnavailable
                ? "This category is currently unavailable. Please explore our complete saree collection."
                : isAllCategories
                  ? "There are currently no sarees available in this collection."
                  : "No sarees are currently available in this category. Explore our other pieces."}
            </p>

            <Link
              to={
                isAllCategories
                  ? "/en/collections"
                  : SAREES_PATH
              }
              className={`
                mt-6 inline-flex items-center gap-2
                border-b border-[#BD9866] pb-1
                text-sm text-[#49301F]!
                transition-colors
                hover:text-[#87623E]!

                ${focusClass}
              `}
            >
              {isAllCategories
                ? "Explore Our Collections"
                : "View All Sarees"}

              <ArrowUpRight
                size={15}
                strokeWidth={1.4}
                aria-hidden="true"
              />
            </Link>
          </motion.div>
        )}
      </section>

      {/* ====================================================
          EDITORIAL SECTION
      ===================================================== */}

      <section className="px-5 pb-10 sm:px-10 lg:px-12">
        <div
          className="
            mx-auto grid max-w-[1600px]
            overflow-hidden
            border border-[#D8C9B7]
            bg-[#E8DACB]
            md:grid-cols-2
          "
        >
          {/* Separate editorial PNG image */}

          <div
            className="
              relative min-h-62.5
              overflow-hidden
              bg-[#E8DACB]
              sm:min-h-72.5
              md:min-h-85
            "
          >
            <img
              src={EDITORIAL_IMAGE}
              alt="Muhurtham saree collection"
              loading="lazy"
              decoding="async"
              className="
                absolute inset-0
                h-full w-full
                object-cover object-center
              "
            />
          </div>

          {/* Editorial content */}

          <motion.div
            initial={
              reduceMotion
                ? false
                : {
                    opacity: 0,
                    y: 16,
                  }
            }
            whileInView={{
              opacity: 1,
              y: 0,
            }}
            viewport={{
              once: true,
              amount: 0.15,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.65,
            }}
            className="
              flex flex-col items-start
              justify-center
              px-7 py-10
              sm:px-10 lg:px-14
            "
          >
            <h2
              className="
                font-display text-[32px]
                leading-[1.12]
                text-[#28190F]!
                sm:text-[38px]
              "
            >
              Elegance in Every Drape.
            </h2>

            {/* Gold divider */}

            <div
              aria-hidden="true"
              className="
                mt-5 h-px w-12
                bg-[#BD9866]
              "
            />

            <p
              className="
                mt-5 max-w-110
                font-display text-lg
                leading-relaxed text-[#604531]!
              "
            >
              From intricate embroidery to graceful
              silhouettes, discover sarees that celebrate
              tradition while embracing timeless elegance.
            </p>

            <p
              className="
                mt-3 font-display
                text-base italic
                text-[#604531]!
              "
            >
              Experience the collection in person.
            </p>

            <div className="mt-6">
              <AppointmentButton />
            </div>
          </motion.div>
        </div>
      </section>

      {/* ====================================================
          APPOINTMENT SECTION
      ===================================================== */}

      <section
        className="
          border-t border-[#D8C9B7]
          bg-[#F8F0E6]
          px-6 py-12 text-center
          sm:py-14 lg:py-16
        "
      >
        <motion.div
          initial={
            reduceMotion
              ? false
              : {
                  opacity: 0,
                  y: 15,
                }
          }
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          viewport={{
            once: true,
            amount: 0.2,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.65,
          }}
          className="mx-auto max-w-3xl"
        >
          <h2
            className="
              font-display text-[32px]
              leading-tight text-[#28190F]!
              sm:text-[40px]
            "
          >
            Find the Piece Made for Your Moment.
          </h2>

          <p
            className="
              mx-auto mt-4 max-w-lg
              font-display text-lg
              leading-relaxed text-[#604531]!
            "
          >
            Discover our saree collection through a
            personalised showroom experience.
          </p>

          <div className="mt-6">
            <AppointmentButton />
          </div>
        </motion.div>
      </section>

      {/* Header and Footer are rendered globally in App.tsx. */}
    </main>
  );
}