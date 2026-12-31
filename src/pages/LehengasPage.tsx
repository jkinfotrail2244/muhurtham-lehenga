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

const LEHENGAS_PATH = "/en/lehengas";
const APPOINTMENT_PATH = "/en/appointment";

/* ==========================================================
   HERO CONTENT
========================================================== */

const heroContent = {
  all: {
    title: "Lehengas",
    description:
      "A considered collection of bridal and occasion lehengas, selected for their craftsmanship and timeless elegance.",
    image: "/images/lehengas-hero.png",
  },

  bridal: {
    title: "Bridal Lehengas",
    description:
      "Exquisite bridal silhouettes, intricate embroidery and timeless craftsmanship for your most beautiful moment.",
    image: "/images/lehengas-hero.png",
  },

  occasion: {
    title: "Guest Lehengas",
    description:
      "Thoughtfully selected occasionwear for weddings, celebrations and unforgettable moments.",
    image: "/images/lehengas-hero.png",
  },
} satisfies Record<string, HeroContent>;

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
    value: "featured",
    label: "Featured",
  },
  {
    value: "oldest",
    label: "Oldest",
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
): "bridal" | "occasion" | null {
  const name = normalizeCategory(categoryName);

  if (
    name === "bridal lehengas" ||
    name === "bridal lehenga"
  ) {
    return "bridal";
  }

  if (
    name === "guest lehengas" ||
    name === "guest lehenga" ||
    name === "occasion lehengas" ||
    name === "occasion lehenga"
  ) {
    return "occasion";
  }

  return null;
}

/* ==========================================================
   RESOLVE SELECTED CATEGORY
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

  // Match category ID.

  const idMatch = categories.find(
    (category) =>
      category.id.toLowerCase() === value.toLowerCase(),
  );

  if (idMatch) {
    return idMatch;
  }

  // Match exact category name.

  const nameMatch = categories.find(
    (category) =>
      normalizeCategory(category.name) === normalized,
  );

  if (nameMatch) {
    return nameMatch;
  }

  // Support existing Bridal Lehenga routes.

  if (normalized === "bridal") {
    return categories.find(
      (category) =>
        getLegacyCategoryKey(category.name) === "bridal",
    );
  }

  // Support existing Guest Lehenga routes.

  if (
    normalized === "occasion" ||
    normalized === "guest"
  ) {
    return categories.find(
      (category) =>
        getLegacyCategoryKey(category.name) === "occasion",
    );
  }

  return undefined;
}

/* ==========================================================
   GENERATE CATEGORY URL
========================================================== */

function getCategoryPath(
  category: AdminCategory,
): string {
  const legacyKey = getLegacyCategoryKey(category.name);

  if (legacyKey === "bridal") {
    return `${LEHENGAS_PATH}/bridal`;
  }

  if (legacyKey === "occasion") {
    return `${LEHENGAS_PATH}/occasion`;
  }

  return `${LEHENGAS_PATH}?category=${encodeURIComponent(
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

   Gold silk ribbon reveal animation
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
        group relative isolate inline-flex
        min-h-12 items-center justify-center
        gap-3 overflow-hidden border
        px-7 py-3
        text-[11px] font-medium uppercase
        tracking-[0.15em]
        transition-colors duration-500
        ${focusClass}
        ${
          light
            ? "border-[#FCF7F0] bg-[#FCF7F0] text-[#28190F]!"
            : "border-[#49301F] bg-[#49301F] text-[#FCF7F0]!"
        }
      `}
    >
      {/* Gold ribbon animation */}

      <span
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-0
          origin-left scale-x-0
          bg-[#D6B88E]
          transition-transform duration-500 ease-out
          group-hover:scale-x-100
          group-focus-visible:scale-x-100
          motion-reduce:transition-none
        "
      />

      {/* Silk reflection */}

      <span
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-y-0 left-0
          w-1/3 translate-x-[-150%]
          skew-x-[-20deg]
          bg-white/30 blur-md
          transition-transform duration-700
          group-hover:translate-x-[420%]
          group-focus-visible:translate-x-[420%]
          motion-reduce:hidden
        "
      />

      <span
        className="
          relative z-10 flex items-center gap-3
          transition-colors duration-300
          group-hover:text-[#28190F]!
          group-focus-visible:text-[#28190F]!
        "
      >
        Book an Appointment

        <ArrowUpRight
          size={15}
          strokeWidth={1.4}
          aria-hidden="true"
          className="
            transition-transform duration-300
            motion-safe:group-hover:translate-x-0.5
            motion-safe:group-hover:-translate-y-0.5
          "
        />
      </span>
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
  const id = useId();

  const reduceMotion = useReducedMotion();

  const [open, setOpen] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);

  const buttonRef = useRef<HTMLButtonElement>(null);

  const selectedLabel =
    sortOptions.find(
      (option) => option.value === value,
    )?.label || "New Arrivals";

  /* Close dropdown when clicking outside */

  useEffect(() => {
    if (!open) return;

    function handleOutsideClick(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !rootRef.current?.contains(event.target)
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
      ref={rootRef}
      className="relative z-30 w-full shrink-0 sm:w-52.5"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.preventDefault();

          setOpen(false);

          buttonRef.current?.focus();
        }
      }}
      onBlur={(event) => {
        if (
          event.relatedTarget instanceof Node &&
          !rootRef.current?.contains(event.relatedTarget)
        ) {
          setOpen(false);
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-label={`Sort by: ${selectedLabel}`}
        aria-expanded={open}
        aria-controls={open ? `${id}-options` : undefined}
        onClick={() => {
          setOpen((current) => !current);
        }}
        className={`
          flex min-h-12 w-full cursor-pointer
          items-center justify-between gap-3
          border bg-[#FCF7F0]
          px-4 py-3
          text-left font-serif text-base
          transition-colors duration-300

          ${focusClass}

          ${
            open
              ? "border-[#BD9866]"
              : "border-[#D8C9B7] hover:border-[#BD9866]"
          }
        `}
      >
        <span className="text-[#604531]!">
          {selectedLabel}
        </span>

        <motion.span
          animate={{
            rotate: open ? 180 : 0,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.25,
          }}
          className="shrink-0 text-[#87623E]"
        >
          <ChevronDown
            size={17}
            strokeWidth={1.4}
            aria-hidden="true"
          />
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id={`${id}-options`}
            role="group"
            aria-label="Sort collection"
            initial={{
              opacity: reduceMotion ? 1 : 0,
              y: reduceMotion ? 0 : -6,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            exit={{
              opacity: 0,
              y: reduceMotion ? 0 : -4,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.2,
            }}
            className="
              absolute inset-x-0 top-full z-50
              mt-1.5 origin-top
              border border-[#BD9866]
              bg-[#FCF7F0] p-1.5
              shadow-[0_12px_30px_rgba(40,25,15,0.15)]
            "
          >
            {sortOptions.map((option) => {
              const selected = value === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    onChange(option.value);

                    setOpen(false);

                    buttonRef.current?.focus();
                  }}
                  className={`
                    flex min-h-11 w-full
                    items-center justify-between gap-3
                    border-l-2 px-3 py-2
                    text-left font-serif text-[15px]
                    transition-colors duration-200

                    ${focusClass}

                    ${
                      selected
                        ? "border-[#BD9866] bg-[#49301F] text-[#FCF7F0]!"
                        : "border-transparent text-[#49301F]! hover:border-[#BD9866] hover:bg-[#E8DACB]"
                    }
                  `}
                >
                  {option.label}

                  {selected && (
                    <Check
                      size={15}
                      strokeWidth={1.5}
                      aria-hidden="true"
                      className="text-[#D6B88E]"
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
   PRODUCT IMAGE

   Uses the actual admin-managed product image.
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
        relative aspect-4/5 w-full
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
            motion-safe:group-hover:scale-[1.045]
            motion-safe:group-focus-visible:scale-[1.045]
          "
        />
      )}
    </div>
  );
}

/* ==========================================================
   LEHENGA PRODUCT CARD
========================================================== */

type LehengaCardProps = {
  product: Product;
  index: number;
};

function LehengaCard({
  product,
  index,
}: LehengaCardProps) {
  const reduceMotion = useReducedMotion();

  const productImages = getProductImages(product);

  const image = productImages[0];

  const detailPath = getProductDetailPath(product);

  return (
    <motion.article
      initial={
        reduceMotion
          ? false
          : { opacity: 0, y: 15 }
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
        duration: reduceMotion ? 0 : 0.5,
        delay: reduceMotion ? 0 : (index % 4) * 0.07,
      }}
      className="
        group h-full min-w-0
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

          {/* Featured product label */}

          {product.featured && (
            <span
              className="
                absolute left-3 top-3
                border border-[#D6B88E]/60
                bg-[#28190F]/85
                px-3 py-1.5 text-[9px]
                uppercase tracking-[0.13em]
                text-[#FCF7F0]!
              "
            >
              Featured
            </span>
          )}

          {/* Product image hover arrow */}

          <span
            aria-hidden="true"
            className="
              absolute bottom-3 right-3
              flex h-10 w-10 items-center justify-center
              rounded-full
              border border-[#FCF7F0]/70
              bg-[#28190F]/35
              text-[#FCF7F0]!
              backdrop-blur-sm
              transition-all duration-300
              group-hover:border-[#D6B88E]
              group-hover:bg-[#D6B88E]
              group-hover:text-[#28190F]!
            "
          >
            <ArrowUpRight
              size={16}
              strokeWidth={1.4}
              className="
                transition-transform duration-300
                motion-safe:group-hover:translate-x-0.5
                motion-safe:group-hover:-translate-y-0.5
              "
            />
          </span>
        </div>

        {/* Product information */}

        <div className="flex flex-1 flex-col px-4 pb-5 pt-4 sm:px-5">
          {/* Live admin category */}

          <p
            className="
              mb-2 text-[10px]
              uppercase tracking-[0.14em]
              text-[#87623E]!
            "
          >
            {product.category || "Lehengas"}
          </p>

          {/* Product name */}

          <h2
            className="
              font-display text-xl
              font-medium leading-tight
              wrap-break-word text-[#28190F]!
              transition-colors duration-300
              group-hover:text-[#87623E]!
              sm:text-[25px]
            "
          >
            {product.name}
          </h2>

          {/* Product description */}

          {product.description?.trim() && (
            <p
              className="
                mt-3 line-clamp-3
                font-serif text-sm leading-relaxed
                text-[#604531]!
              "
            >
              {product.description}
            </p>
          )}

          {/* Card footer */}

          <div className="mt-auto pt-5">
            <div
              className="
                flex items-center justify-between gap-3
                border-t border-[#D8C9B7] pt-4
              "
            >
              {/* Product colour */}

              {product.color?.trim() ? (
                <span
                  className="
                    text-[10px]
                    uppercase tracking-[0.1em]
                    text-[#87623E]!
                  "
                >
                  {product.color}
                </span>
              ) : (
                <span />
              )}

              {/* View Details */}

              <span
                className="
                  inline-flex shrink-0 items-center gap-2
                  text-[10px] uppercase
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
                  size={15}
                  strokeWidth={1.4}
                  aria-hidden="true"
                  className="
                    text-[#87623E]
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
   MAIN LEHENGAS PAGE
========================================================== */

export default function LehengasPage() {
  const { pathname } = useLocation();

  const [searchParams] = useSearchParams();

  const reduceMotion = useReducedMotion();

  const [sortBy, setSortBy] =
    useState<SortOption>("newest");

  /* ========================================================
     LIVE ADMIN PRODUCTS
  ======================================================== */

  const publishedProducts =
    usePublishedProducts("lehengas");

  /* ========================================================
     LIVE ADMIN CATEGORIES
  ======================================================== */

  const registeredCategories =
    useActiveProductCategories("lehengas");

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
     CATEGORY ROUTING

     /en/lehengas
     /en/lehengas/bridal
     /en/lehengas/occasion
     /en/lehengas?category=category-id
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

  const selectedCategoryKey = isAllCategories
    ? "all"
    : activeCategory?.id || "unavailable";

  /* ========================================================
     DYNAMIC CATEGORY NAVIGATION
  ======================================================== */

  const categories = useMemo<CategoryTab[]>(() => {
    return [
      {
        key: "all",
        label: "All Lehengas",
        path: LEHENGAS_PATH,
      },

      ...activeCategories.map((category) => ({
        key: category.id,
        label: category.name,
        path: getCategoryPath(category),
      })),
    ];
  }, [activeCategories]);

  /* ========================================================
     HERO CONTENT
  ======================================================== */

  const content = useMemo<HeroContent>(() => {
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
        "Discover thoughtfully selected silhouettes, beautifully detailed craftsmanship and timeless elegance for your most memorable moments.",

      image: heroContent.all.image,
    };
  }, [activeCategory]);

  /* ========================================================
     FILTER AND SORT LIVE PRODUCTS
  ======================================================== */

  const filteredLehengas = useMemo(() => {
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

    if (sortBy === "oldest") {
      return items.sort(
        (a, b) =>
          getCreationTime(a) - getCreationTime(b),
      );
    }

    if (sortBy === "featured") {
      return items.sort(
        (a, b) =>
          Number(Boolean(b.featured)) -
            Number(Boolean(a.featured)) ||
          getCreationTime(b) - getCreationTime(a),
      );
    }

    return items.sort(
      (a, b) =>
        getCreationTime(b) - getCreationTime(a),
    );
  }, [
    publishedProducts,
    activeCategory,
    isAllCategories,
    categoryUnavailable,
    sortBy,
  ]);

  /* ========================================================
     RENDER PAGE
  ======================================================== */

  return (
    <main
      lang="en"
      className="
        mc-theme min-h-[70vh]
        bg-[#F8F0E6]!
        text-[#28190F]!
      "
    >
      {/* ====================================================
          HERO SECTION
      ===================================================== */}

      <section
        className="
          relative isolate flex
          min-h-67.5 items-center overflow-hidden
          bg-[#28190F]
          sm:min-h-77.5
          lg:min-h-85
        "
      >
        {/* Hero PNG image with fade animation */}

        <motion.img
          key={content.image}
          src={content.image}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          decoding="async"
          initial={
            reduceMotion ? false : { opacity: 0 }
          }
          animate={{ opacity: 1 }}
          transition={{
            duration: reduceMotion ? 0 : 0.8,
          }}
          onError={(event) => {
            event.currentTarget.style.visibility = "hidden";
          }}
          className="
            pointer-events-none
            absolute inset-0 -z-20
            h-full w-full object-cover
            object-[65%_35%]
          "
        />

        {/* Chocolate brown gradient */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background:
              "linear-gradient(90deg, rgba(40,25,15,0.94) 0%, rgba(40,25,15,0.70) 35%, rgba(40,25,15,0.28) 65%, rgba(40,25,15,0.08) 100%)",
          }}
        />

        {/* Hero content */}

        <motion.div
          key={selectedCategoryKey}
          initial={
            reduceMotion
              ? false
              : { opacity: 0, y: 12 }
          }
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.65,
          }}
          className="
            mx-auto w-full max-w-360
            px-6 py-10 sm:px-12 lg:px-16
          "
        >
          <h1
            className="
              font-display text-[38px]
              font-normal leading-tight
              wrap-break-word text-[#FCF7F0]!
              sm:text-[46px]
              lg:text-[54px]
            "
          >
            {content.title}
          </h1>

          <p
            className="
              mt-4 max-w-120
              font-serif text-lg leading-relaxed
              text-[#FCF7F0]!
            "
          >
            {content.description}
          </p>

          <div className="mt-6">
            <AppointmentButton light />
          </div>
        </motion.div>
      </section>

      {/* ====================================================
          CATEGORY FILTER AND SORT
      ===================================================== */}

      <section
        className="
          mx-auto max-w-360
          px-5 pb-6 pt-8
          sm:px-10 lg:px-14
        "
      >
        <div
          className="
            flex flex-col gap-5
            border-b border-[#D8C9B7] pb-5
            xl:flex-row xl:items-center
            xl:justify-between
          "
        >
          {/* Dynamic category tabs */}

          <nav
            aria-label="Lehenga categories"
            className="
              flex min-w-0 flex-wrap
              items-center gap-2 sm:gap-3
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
                    min-h-11 items-center justify-center
                    overflow-hidden border
                    px-4 py-2.5
                    text-center font-serif text-sm
                    transition-colors duration-300

                    ${focusClass}

                    ${
                      active
                        ? "border-[#49301F] bg-[#49301F] text-[#FCF7F0]!"
                        : "border-[#D8C9B7] bg-transparent text-[#49301F]! hover:border-[#BD9866] hover:bg-[#E8DACB]"
                    }
                  `}
                >
                  {category.label}
                </Link>
              );
            })}
          </nav>

          {/* Product count and sort dropdown */}

          <div
            className="
              flex shrink-0 flex-col items-start gap-3
              sm:flex-row sm:items-center
              sm:justify-between xl:justify-end
            "
          >
            <span
              role="status"
              aria-live="polite"
              className="
                shrink-0 font-serif text-sm
                text-[#604531]!
              "
            >
              {filteredLehengas.length}{" "}
              {filteredLehengas.length === 1
                ? "piece"
                : "pieces"}
            </span>

            <SortDropdown
              value={sortBy}
              onChange={setSortBy}
            />
          </div>
        </div>
      </section>

      {/* ====================================================
          PRODUCT COLLECTION GRID
      ===================================================== */}

      <section
        aria-label="Lehenga collection"
        className="
          mx-auto max-w-360
          px-5 pb-12
          sm:px-10
          lg:px-14 lg:pb-16
        "
      >
        {filteredLehengas.length > 0 ? (
          <div
            className="
              grid auto-rows-fr grid-cols-1
              items-stretch gap-5
              min-[480px]:grid-cols-2
              lg:grid-cols-3
              xl:grid-cols-4
              lg:gap-6
            "
          >
            {filteredLehengas.map((product, index) => (
              <LehengaCard
                key={product.id}
                product={product}
                index={index}
              />
            ))}
          </div>
        ) : (
          <motion.div
            initial={
              reduceMotion ? false : { opacity: 0 }
            }
            animate={{ opacity: 1 }}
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
            {/* Empty collection message */}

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
                mt-3 max-w-md
                font-serif text-base leading-relaxed
                text-[#604531]!
              "
            >
              {categoryUnavailable
                ? "This category is currently unavailable. Please explore our complete lehenga collection."
                : isAllCategories
                  ? "There are currently no pieces available in this collection."
                  : "Discover more pieces from our complete lehenga collection."}
            </p>

            {!isAllCategories && (
              <Link
                to={LEHENGAS_PATH}
                className={`
                  mt-6 inline-flex min-h-11
                  items-center justify-center gap-3
                  border border-[#49301F]
                  px-6 py-3 font-serif text-base
                  text-[#49301F]!
                  transition-colors duration-300
                  hover:bg-[#49301F]
                  hover:text-[#FCF7F0]!

                  ${focusClass}
                `}
              >
                View All Lehengas

                <ArrowUpRight
                  size={15}
                  strokeWidth={1.4}
                  aria-hidden="true"
                />
              </Link>
            )}
          </motion.div>
        )}
      </section>

      {/* ====================================================
          EDITORIAL STATEMENT
      ===================================================== */}

      <section className="mx-auto max-w-360 px-5 sm:px-10 lg:px-14">
        <div
          className="
            border border-[#D8C9B7]
            bg-[#E8DACB]
            px-6 py-10 text-center
            sm:px-12 lg:py-12
          "
        >
          <motion.div
            initial={
              reduceMotion
                ? false
                : { opacity: 0, y: 12 }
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
              duration: reduceMotion ? 0 : 0.55,
            }}
            className="mx-auto max-w-190"
          >
            <h2
              className="
                font-display text-3xl
                font-normal leading-tight
                text-[#28190F]!
                sm:text-4xl
              "
            >
              Elegance that lives beyond the occasion.
            </h2>

            <div
              aria-hidden="true"
              className="mx-auto my-5 h-px w-14 bg-[#BD9866]"
            />

            <p
              className="
                font-serif text-lg leading-relaxed
                text-[#49301F]!
              "
            >
              Every piece is selected with an appreciation
              for detail, proportion and timeless Indian
              craftsmanship — creating a collection that
              feels considered today and cherished tomorrow.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ====================================================
          APPOINTMENT CALL TO ACTION
      ===================================================== */}

      <section
        className="
          px-6 pb-12 pt-10 text-center
          sm:pb-16 sm:pt-14
        "
      >
        <motion.div
          initial={
            reduceMotion
              ? false
              : { opacity: 0, y: 12 }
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
            duration: reduceMotion ? 0 : 0.6,
          }}
          className="mx-auto max-w-3xl"
        >
          <h2
            className="
              font-display text-3xl
              font-normal leading-tight
              text-[#28190F]!
              sm:text-4xl
            "
          >
            Find the piece made for your moment.
          </h2>

          <div className="mt-6">
            <AppointmentButton />
          </div>
        </motion.div>
      </section>

      {/* Header and Footer are rendered globally in App.tsx. */}
    </main>
  );
}