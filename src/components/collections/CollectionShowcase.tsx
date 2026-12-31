import {
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import {
  ArrowUpRight,
  ArrowLeft,
  ChevronDown,
  Check,
  Diamond,
  ImageOff,
} from "lucide-react";

import { Link } from "react-router-dom";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";

import type {
  CollectionProduct,
} from "../../data/collectionCatalog";

/* ==========================================================
   SHARED TYPES
========================================================== */

export type SortOption =
  | "newest"
  | "oldest"
  | "featured";

type CategoryOption = {
  key: string;
  label: string;
};

type CollectionShowcaseProps = {
  title: string;
  description: string;
  heroImage: string;

  products: CollectionProduct[];
  collectionName: string;

  categories?: CategoryOption[];
  activeCategory?: string;
  onCategoryChange?: (category: string) => void;

  sort: SortOption;
  onSortChange: (sort: SortOption) => void;

  editorialImage?: string;
  editorialTitle: string;
  editorialDescription: string;

  appointmentTitle: string;
  appointmentDescription: string;

  jewellery?: boolean;
};

/* ==========================================================
   SHARED STYLES
========================================================== */

const focusClass = `
  focus-visible:outline-2
  focus-visible:outline-offset-4
  focus-visible:outline-[#BD9866]
`;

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
      to="/en/appointment"
      className={`
        group relative isolate inline-flex
        min-h-12 items-center justify-center
        gap-4 overflow-hidden border
        px-6 py-3.5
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
      {/* Gold ribbon animation */}

      <span
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-0 -z-10
          origin-left scale-x-0
          bg-[#D6B88E]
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
          shrink-0 transition-transform duration-300
          motion-safe:group-hover:translate-x-0.5
          motion-safe:group-hover:-translate-y-0.5
        "
      />
    </Link>
  );
}

/* ==========================================================
   SAFE IMAGE COMPONENT

   Reacts correctly when an image is changed in admin.

   Missing images never display another product's photograph.
========================================================== */

type SafeImageProps = {
  src?: string;
  alt: string;
  className?: string;
  eager?: boolean;
};

function SafeImage({
  src,
  alt,
  className = "",
  eager = false,
}: SafeImageProps) {
  const [failedSource, setFailedSource] =
    useState<string | null>(null);

  const unavailable =
    !src || failedSource === src;

  if (unavailable) {
    return (
      <div
        role="img"
        aria-label={`${alt} — image unavailable`}
        className={`
          flex flex-col items-center justify-center
          gap-3 bg-[#E8DACB]
          px-5 text-center
          text-[#87623E]!
          ${className}
        `}
      >
        <ImageOff
          size={30}
          strokeWidth={1.2}
          aria-hidden="true"
        />

        <span className="text-sm">
          Image unavailable
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      draggable={false}
      onError={() => {
        setFailedSource(src);
      }}
      className={className}
    />
  );
}

/* ==========================================================
   CUSTOM SORT DROPDOWN

   Always opens downwards.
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

  /* Close dropdown when clicking outside */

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
      className="relative z-30 w-full shrink-0 sm:w-52.5"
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
            aria-label="Sort collection"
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
              const selected =
                option.value === value;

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
                    text-left text-sm
                    text-[#28190F]!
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
                      aria-hidden="true"
                      className="text-[#87623E]"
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
   PRODUCT CARD
========================================================== */

type ProductCardProps = {
  product: CollectionProduct;
  index: number;
  jewellery: boolean;
  collectionName: string;
  categories: CategoryOption[];
};

function ProductCard({
  product,
  index,
  jewellery,
  collectionName,
  categories,
}: ProductCardProps) {
  const reduceMotion = useReducedMotion();

  /* ========================================================
     PRODUCT DETAIL URL

     Both Jewellery and Anarkalis use the registered slug.

     Product ID remains a fallback for older product data.
  ======================================================== */

  const identifier =
    product.slug?.trim() ||
    String(product.id);

  const productPath =
    `/en/${product.collection}/${encodeURIComponent(identifier)}`;

  /* ========================================================
     RESOLVE PRODUCT CATEGORY LABEL

     Match the actual admin category ID or name.

     Never display an internal category ID to the customer.
  ======================================================== */

  const matchingCategory = categories.find(
    (category) =>
      category.key !== "all" &&
      product.categories.some(
        (value) =>
          value === category.key ||
          value.trim().toLowerCase() ===
            category.label.trim().toLowerCase(),
      ),
  );

  const categoryLabel =
    matchingCategory?.label ||
    collectionName;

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
          : Math.min(index * 0.07, 0.24),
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
        to={productPath}
        aria-label={`View ${product.name}`}
        className={`group flex h-full flex-col ${focusClass}`}
      >
        {/* ==================================================
            PRODUCT IMAGE

            Jewellery: landscape 3:2
            Anarkalis: portrait 4:5
        =================================================== */}

        <div
          className={`
            relative w-full overflow-hidden
            bg-[#E8DACB]

            ${
              jewellery
                ? "aspect-3/2"
                : "aspect-4/5"
            }
          `}
        >
          <SafeImage
            key={product.image || "unavailable"}
            src={product.image}
            alt={product.name}
            eager={index < 4}
            className={`
              absolute inset-0
              block h-full w-full
              object-center
              transition-transform duration-700 ease-out

              ${
                jewellery
                  ? "object-cover motion-safe:group-hover:scale-[1.04]"
                  : "object-contain"
              }
            `}
          />

          {/* Featured product label */}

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

          {/* Product detail hover arrow */}

          <span
            aria-hidden="true"
            className="
              absolute bottom-4 right-4
              flex h-10 w-10 items-center justify-center
              rounded-full
              border border-[#FCF7F0]/80
              bg-[#28190F]/40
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
              strokeWidth={1.4}
              className="
                transition-transform duration-300
                motion-safe:group-hover:translate-x-0.5
                motion-safe:group-hover:-translate-y-0.5
              "
            />
          </span>
        </div>

        {/* ==================================================
            PRODUCT INFORMATION
        =================================================== */}

        <div className="flex flex-1 flex-col p-4 sm:p-5">
          {/* Live category label */}

          <p
            className="
              text-[10px] font-medium uppercase
              tracking-[0.15em]
              text-[#87623E]!
            "
          >
            {categoryLabel}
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
                mt-3 line-clamp-3
                font-display text-[15px]
                leading-relaxed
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
                border-t border-[#D8C9B7]
                pt-4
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

                  {/* Animated gold underline */}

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
   MAIN COLLECTION SHOWCASE COMPONENT
========================================================== */

export default function CollectionShowcase({
  title,
  description,
  heroImage,
  products,
  collectionName,

  categories = [],
  activeCategory = "all",
  onCategoryChange,

  sort,
  onSortChange,

  editorialImage,
  editorialTitle,
  editorialDescription,

  appointmentTitle,
  appointmentDescription,

  jewellery = false,
}: CollectionShowcaseProps) {
  const reduceMotion = useReducedMotion();

  /* ========================================================
     EDITORIAL IMAGE

     Respect the image supplied by the collection page.

     Jewellery:
     /images/jewellery-collection.png

     Anarkalis:
     /images/anarkali-editorial.png

     Only use heroImage when no editorial image is supplied.
  ======================================================== */

  const resolvedEditorialImage =
    editorialImage?.trim() ||
    heroImage;

  /* ========================================================
     CATEGORY STATE
  ======================================================== */

  const hasCategories =
    categories.length > 0 &&
    Boolean(onCategoryChange);

  const categoryUnavailable =
    hasCategories &&
    activeCategory !== "all" &&
    !categories.some(
      (category) =>
        category.key === activeCategory,
    );

  /* ========================================================
     SHARED FADE ANIMATION
  ======================================================== */

  const reveal = {
    initial: {
      opacity: reduceMotion ? 1 : 0,
      y: reduceMotion ? 0 : 16,
    },

    whileInView: {
      opacity: 1,
      y: 0,
    },

    viewport: {
      once: true,
      amount: 0.1,
    },

    transition: {
      duration: reduceMotion ? 0 : 0.65,
    },
  };

  /* ========================================================
     PRODUCT DATA

     Products supplied by the collection page are already
     filtered and sorted using the admin product service.

     Do not filter them again or introduce static products.
  ======================================================== */

  const visibleProducts =
    categoryUnavailable ? [] : products;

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

        <motion.img
          key={heroImage}
          src={heroImage}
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
          transition={{
            duration: reduceMotion ? 0 : 0.8,
          }}
          onError={(event) => {
            event.currentTarget.style.visibility =
              "hidden";
          }}
          className="
            pointer-events-none
            absolute inset-0 z-0
            h-full w-full
            object-cover object-[65%_center]
          "
        />

        {/* Chocolate brown gradient */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute inset-0 z-10
          "
          style={{
            background:
              "linear-gradient(90deg, rgba(40,25,15,0.88) 0%, rgba(40,25,15,0.65) 30%, rgba(40,25,15,0.28) 60%, rgba(40,25,15,0.08) 100%)",
          }}
        />

        {/* Hero content */}

        <div
          className="
            relative z-20
            mx-auto w-full max-w-[1600px]
            px-6 py-12
            sm:px-10 lg:px-16
          "
        >
          <motion.div
            key={`${title}-${activeCategory}`}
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
            }}
            className="max-w-140"
          >
            <h1
              className="
                font-display text-[38px]
                leading-[1.08]
                wrap-break-word
                text-[#FCF7F0]!
                sm:text-[46px]
                lg:text-[54px]
              "
            >
              {title}
            </h1>

            <p
              className="
                mt-4 max-w-120
                font-display text-[17px]
                leading-relaxed
                text-[#FCF7F0]!
                sm:text-lg
              "
            >
              {description}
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
            mx-auto max-w-[1600px]
            px-5 py-5
            sm:px-10 lg:px-12
          "
        >
          {/* Dynamic admin-managed category tabs */}

          {hasCategories && (
            <nav
              aria-label={`${collectionName} categories`}
              className="
                flex flex-wrap items-center gap-2
              "
            >
              {categories.map((category) => {
                const active =
                  activeCategory === category.key;

                return (
                  <button
                    key={category.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      onCategoryChange?.(category.key);
                    }}
                    className={`
                      inline-flex min-h-11
                      items-center justify-center
                      border px-4 py-3
                      text-center text-[11px]
                      uppercase tracking-widest
                      transition-colors duration-300

                      ${focusClass}

                      ${
                        active
                          ? "border-[#49301F] bg-[#49301F] text-[#FCF7F0]!"
                          : "border-[#D8C9B7] text-[#49301F]! hover:border-[#BD9866] hover:bg-[#E8DACB]"
                      }
                    `}
                  >
                    {category.label}
                  </button>
                );
              })}
            </nav>
          )}

          {/* Collection heading and sorting */}

          <div
            className={`
              flex flex-wrap items-center
              justify-between gap-4

              ${
                hasCategories
                  ? "mt-4 border-t border-[#D8C9B7]/60 pt-4"
                  : ""
              }
            `}
          >
            {!hasCategories && (
              <h2
                className="
                  font-display text-[27px]
                  text-[#28190F]!
                "
              >
                Explore {collectionName}
              </h2>
            )}

            {/* Product count and sort */}

            <div
              className="
                ml-auto flex w-full flex-col
                items-start gap-4
                sm:w-auto sm:flex-row
                sm:items-center sm:justify-end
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
                {visibleProducts.length}{" "}
                {visibleProducts.length === 1
                  ? "piece"
                  : "pieces"}
              </p>

              <SortDropdown
                value={sort}
                onChange={onSortChange}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================
          PRODUCT COLLECTION GRID

          One product: centered.
          Two products: centered equal-sized cards.
          More products: responsive grid.
      ===================================================== */}

      <section
        aria-label={`${collectionName} collection`}
        className="
          mx-auto max-w-[1600px]
          px-5 py-8
          sm:px-10 sm:py-10
          lg:px-12 lg:py-12
        "
      >
        {visibleProducts.length > 0 ? (
          <div
            key={`${activeCategory}-${sort}`}
            className={`
              mx-auto grid auto-rows-fr
              grid-cols-1 items-stretch gap-5

              ${
                visibleProducts.length === 1
                  ? "max-w-105"
                  : visibleProducts.length === 2
                    ? "max-w-215 min-[480px]:grid-cols-2"
                    : visibleProducts.length === 3
                      ? "max-w-330 min-[480px]:grid-cols-2 lg:grid-cols-3"
                      : "min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              }
            `}
          >
            {visibleProducts.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                index={index}
                jewellery={jewellery}
                collectionName={collectionName}
                categories={categories}
              />
            ))}
          </div>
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

            <Diamond
              size={30}
              strokeWidth={1.2}
              className="mb-4 text-[#BD9866]"
              aria-hidden="true"
            />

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
                text-sm leading-relaxed
                text-[#604531]!
              "
            >
              {categoryUnavailable
                ? "This category is currently unavailable. Please explore our complete collection."
                : "Contact our showroom to discover available pieces and receive personalised styling advice."}
            </p>

            <div className="mt-6">
              {activeCategory !== "all" &&
              onCategoryChange ? (
                <button
                  type="button"
                  onClick={() => {
                    onCategoryChange("all");
                  }}
                  className={`
                    border-b border-[#BD9866]
                    pb-1 text-sm text-[#49301F]!
                    transition-colors
                    hover:text-[#87623E]!

                    ${focusClass}
                  `}
                >
                  View All {collectionName}
                </button>
              ) : (
                <AppointmentButton />
              )}
            </div>
          </motion.div>
        )}
      </section>

      {/* ====================================================
          EDITORIAL SECTION

          Uses the actual image supplied by each page.

          No forced Jewellery hero-image override.
          Equal-height columns on desktop.
      ===================================================== */}

      <section className="px-5 pb-10 sm:px-10 lg:px-12">
        <motion.div
          {...reveal}
          className={`
            mx-auto grid w-full max-w-275
            items-stretch overflow-hidden
            border border-[#D8C9B7]
            bg-[#E8DACB]

            ${
              jewellery
                ? "md:grid-cols-2"
                : "md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
            }
          `}
        >
          {/* Editorial image */}

          <div
            className="
              relative min-w-0
              aspect-3/2
              overflow-hidden
              bg-[#E8DACB]
              md:aspect-auto md:min-h-85
            "
          >
            <SafeImage
              key={resolvedEditorialImage}
              src={resolvedEditorialImage}
              alt={`${collectionName} collection`}
              className="
                absolute inset-0
                block h-full w-full
                object-cover object-center
              "
            />
          </div>

          {/* Editorial content */}

          <div
            className="
              flex min-w-0 flex-col
              items-start justify-center
              bg-[#E8DACB]
              px-6 py-8
              sm:px-8
              lg:px-10
            "
          >
            <h2
              className="
                font-display text-[30px]
                leading-[1.12]
                text-[#28190F]!
                sm:text-[34px]
                xl:text-[36px]
              "
            >
              {editorialTitle}
            </h2>

            {/* Gold divider */}

            <div
              aria-hidden="true"
              className="
                mt-4 h-px w-12
                bg-[#BD9866]
              "
            />

            <p
              className="
                mt-4 font-display text-[17px]
                leading-[1.6]
                text-[#604531]!
              "
            >
              {editorialDescription}
            </p>

            <div className="mt-6">
              <AppointmentButton />
            </div>
          </div>
        </motion.div>
      </section>

      {/* ====================================================
          FINAL APPOINTMENT SECTION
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
          {...reveal}
          className="mx-auto max-w-3xl"
        >
          <h2
            className="
              font-display text-[32px]
              leading-tight
              text-[#28190F]!
              sm:text-[40px]
            "
          >
            {appointmentTitle}
          </h2>

          <p
            className="
              mx-auto mt-4 max-w-lg
              font-display text-lg leading-relaxed
              text-[#604531]!
            "
          >
            {appointmentDescription}
          </p>

          {/* Appointment and collection buttons */}

          <div
            className="
              mt-6 flex flex-wrap
              items-center justify-center gap-3
            "
          >
            <AppointmentButton />

            <Link
              to="/en/collections"
              className={`
                group inline-flex min-h-12
                items-center justify-center gap-3
                border border-[#49301F]
                px-6 py-3.5
                text-[11px] uppercase
                tracking-[0.12em]
                text-[#49301F]!
                transition-colors duration-300
                hover:bg-[#E8DACB]

                ${focusClass}
              `}
            >
              <ArrowLeft
                size={15}
                strokeWidth={1.4}
                aria-hidden="true"
                className="
                  transition-transform duration-300
                  motion-safe:group-hover:-translate-x-0.5
                "
              />

              View All Collections
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Header and Footer are rendered globally in App.tsx. */}
    </main>
  );
}