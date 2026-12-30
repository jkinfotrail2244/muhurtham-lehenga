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

const focusClass =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold";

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
   SILK RIBBON REVEAL ANIMATION
========================================================== */

function AppointmentButton({
  light = false,
}: {
  light?: boolean;
}) {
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
            ? "border-ivory bg-ivory text-ink!"
            : "border-brown-deep bg-brown-deep text-warm-white!"
        }

        hover:text-ink!
        focus-visible:text-ink!
      `}
    >
      {/* Gold ribbon animation */}

      <span
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-0 -z-10

          origin-left scale-x-0
          bg-gold-light

          transition-transform duration-500

          group-hover:scale-x-100
          group-focus-visible:scale-x-100

          motion-reduce:transition-none
        "
      />

      {/* Champagne light reflection */}

      <span
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-y-0
          left-0 -z-10 w-1/3

          translate-x-[-200%]
          skew-x-[-20deg]

          bg-white/25

          transition-transform duration-700

          group-hover:translate-x-[400%]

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
========================================================== */

type SafeImageProps = {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
  fallbackSrc?: string;
};

function SafeImage({
  src,
  alt,
  className = "",
  eager = false,
  fallbackSrc,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  const [useFallback, setUseFallback] =
    useState(false);

  const currentSource =
    useFallback && fallbackSrc
      ? fallbackSrc
      : src;

  if (failed) {
    return (
      <div
        role="img"
        aria-label={`${alt} — Image unavailable`}
        className={`
          flex min-h-40
          items-center justify-center

          bg-beige px-5

          text-center text-sm text-muted

          ${className}
        `}
      >
        Image unavailable
      </div>
    );
  }

  return (
    <img
      key={currentSource}
      src={currentSource}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => {
        if (
          fallbackSrc &&
          fallbackSrc !== src &&
          !useFallback
        ) {
          setUseFallback(true);
          return;
        }

        setFailed(true);
      }}
      className={className}
    />
  );
}

/* ==========================================================
   CUSTOM SORT DROPDOWN
   ALWAYS OPENS DOWNWARD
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

  const containerRef =
    useRef<HTMLDivElement>(null);

  const buttonRef =
    useRef<HTMLButtonElement>(null);

  const menuId = useId();

  const reduceMotion = useReducedMotion();

  /* Close dropdown when clicking outside */

  useEffect(() => {
    if (!open) return;

    function handleOutsideClick(
      event: PointerEvent,
    ) {
      if (
        event.target instanceof Node &&
        !containerRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);

        buttonRef.current?.focus();
      }
    }

    document.addEventListener(
      "pointerdown",
      handleOutsideClick,
    );

    document.addEventListener(
      "keydown",
      handleEscape,
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick,
      );

      document.removeEventListener(
        "keydown",
        handleEscape,
      );
    };
  }, [open]);

  const selected = sortOptions.find(
    (option) => option.value === value,
  );

  return (
    <div
      ref={containerRef}
      className="
        relative z-30
        w-full sm:w-51.25
      "
      onBlur={(event) => {
        if (
          !event.currentTarget.contains(
            event.relatedTarget as Node | null,
          )
        ) {
          setOpen(false);
        }
      }}
    >
      {/* Dropdown trigger */}

      <button
        ref={buttonRef}
        type="button"
        aria-label={`Sort by: ${selected?.label}`}
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() =>
          setOpen((current) => !current)
        }
        className={`
          flex min-h-11 w-full
          items-center justify-between

          gap-4 border bg-soft-white
          px-4 py-3

          text-left text-sm text-ink!

          transition-colors duration-300

          ${focusClass}

          ${
            open
              ? "border-gold"
              : "border-border hover:border-gold"
          }
        `}
      >
        {selected?.label}

        <ChevronDown
          size={16}
          strokeWidth={1.5}
          aria-hidden="true"
          className={`
            text-gold-dark
            transition-transform duration-300

            ${open ? "rotate-180" : ""}
          `}
        />
      </button>

      {/* Dropdown options */}

      <AnimatePresence>
        {open && (
          <motion.div
            id={menuId}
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

              border border-gold/60

              bg-soft-white p-1.5

              shadow-[0_12px_30px_rgba(45,27,17,0.13)]
            "
          >
            {sortOptions.map((option) => {
              const active =
                value === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    onChange(option.value);

                    setOpen(false);

                    buttonRef.current?.focus();
                  }}
                  className={`
                    flex w-full items-center
                    justify-between gap-3

                    border-l-2 px-3 py-3

                    text-left text-sm text-ink!

                    transition-colors duration-300

                    ${focusClass}

                    ${
                      active
                        ? "border-gold bg-beige"
                        : "border-transparent hover:border-gold hover:bg-beige"
                    }
                  `}
                >
                  {option.label}

                  {active && (
                    <Check
                      size={15}
                      strokeWidth={1.6}
                      className="text-gold-dark"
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
   COLLECTION PRODUCT CARD
========================================================== */

type ProductCardProps = {
  product: CollectionProduct;
  index: number;
  jewellery: boolean;
  collectionName: string;
};

function ProductCard({
  product,
  index,
  jewellery,
  collectionName,
}: ProductCardProps) {
  const reduceMotion = useReducedMotion();

  /* ========================================================
     PRODUCT DETAIL ROUTING

     Jewellery uses the registered product ID.
     Anarkali uses the product slug.
  ======================================================== */

  const identifier =
    product.collection === "jewellery"
      ? String(product.id)
      : product.slug || String(product.id);

  const productPath =
    `/en/${product.collection}/${encodeURIComponent(identifier)}`;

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

        border border-border
        bg-soft-white

        transition-shadow duration-500

        hover:shadow-[0_12px_30px_rgba(45,27,17,0.08)]
      "
    >
      <Link
        to={productPath}
        className={`
          group flex h-full flex-col

          ${focusClass}
        `}
      >
        {/* ==================================================
            PRODUCT IMAGE

            Jewellery — 3:2 landscape.
            Anarkali — 4:5 portrait.

            Jewellery fills its entire image container.
        =================================================== */}

        <div
          className={`
            relative w-full overflow-hidden

            bg-beige

            ${
              jewellery
                ? "aspect-[3/2]"
                : "aspect-4/5"
            }
          `}
        >
          <SafeImage
            key={product.image}
            src={product.image}
            alt={product.name}
            eager={index < 4}
            className={`
              absolute inset-0

              block h-full w-full

              ${
                jewellery
                  ? "object-cover"
                  : "object-contain"
              }

              object-center
            `}
          />

          {/* Featured product label */}

          {product.featured && (
            <span
              className="
                absolute left-3 top-3

                bg-ivory px-3 py-1.5

                text-[10px] uppercase
                tracking-[0.12em]

                text-brown!
              "
            >
              Featured
            </span>
          )}

          {/* Product detail arrow */}

          <span
            aria-hidden="true"
            className="
              absolute bottom-4 right-4

              flex h-10 w-10
              items-center justify-center

              rounded-full

              border border-ivory/80

              bg-brown-deep/40
              text-warm-white!

              backdrop-blur-sm

              transition-all duration-500

              group-hover:border-gold-light
              group-hover:bg-gold-light
              group-hover:text-ink!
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
          <p
            className="
              text-[10px] font-medium uppercase
              tracking-[0.15em]
              text-gold-dark!
            "
          >
            {collectionName}
          </p>

          <h2
            className="
              mt-2 font-display

              text-[25px] leading-tight
              text-ink!

              transition-colors duration-300

              group-hover:text-gold-dark!
            "
          >
            {product.name}
          </h2>

          <p
            className="
              mt-3 line-clamp-3

              font-display text-[15px]
              leading-relaxed

              text-muted!
            "
          >
            {product.description}
          </p>

          {/* Product colour and detail navigation */}

          <div className="mt-auto pt-5">
            <div
              className="
                flex flex-wrap items-center
                justify-between gap-3

                border-t border-border pt-4
              "
            >
              {product.color && (
                <span
                  className="
                    text-[10px] uppercase
                    tracking-widest
                    text-muted!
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

                  text-brown!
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

                      bg-gold

                      transition-transform duration-300

                      group-hover:scale-x-100
                      group-focus-visible:scale-x-100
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
   MAIN COLLECTION SHOWCASE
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
     EDITORIAL IMAGE CONFIGURATION

     Jewellery automatically uses its hero cover image.

     Other collections use the specified editorial image.

     If an editorial image is not provided,
     the existing hero image is used.
  ======================================================== */

  const resolvedEditorialImage = jewellery
    ? heroImage
    : editorialImage || heroImage;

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

  return (
    <main
      className="
        mc-theme min-h-screen
        bg-ivory text-ink
      "
    >
      {/* ====================================================
          HERO SECTION
          PNG BACKGROUND IMAGE
      ===================================================== */}

      <section
        className="
          relative isolate flex min-h-67.5

          items-center overflow-hidden

          bg-brown-deep

          sm:min-h-77.5
          lg:min-h-85
        "
      >
        {/* Hero background fade animation */}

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
              : {
                  opacity: 0,
                }
          }
          animate={{
            opacity: 1,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.6,
          }}
          onError={(event) => {
            event.currentTarget.style.visibility =
              "hidden";
          }}
          className="
            pointer-events-none
            absolute inset-0 z-0

            h-full w-full

            object-cover
            object-[65%_center]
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
            background: `
              linear-gradient(
                90deg,
                rgba(45,27,17,0.88) 0%,
                rgba(45,27,17,0.65) 30%,
                rgba(45,27,17,0.28) 60%,
                rgba(45,27,17,0.08) 100%
              )
            `,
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
            key={title}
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

                text-warm-white!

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

                text-warm-white!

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
          border-b border-border
          bg-ivory
        "
      >
        <div
          className="
            mx-auto max-w-[1600px]

            px-5 py-5
            sm:px-10 lg:px-12
          "
        >
          {/* Category tabs */}

          {categories.length > 0 && (
            <nav
              aria-label="Collection categories"
              className="flex flex-wrap items-center gap-2"
            >
              {categories.map((category) => {
                const active =
                  activeCategory === category.key;

                return (
                  <button
                    key={category.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      onCategoryChange?.(category.key)
                    }
                    className={`
                      inline-flex min-h-11
                      items-center justify-center

                      border px-4 py-3

                      text-[11px] uppercase
                      tracking-widest

                      transition-colors duration-300

                      ${focusClass}

                      ${
                        active
                          ? "border-brown-deep bg-brown-deep text-warm-white!"
                          : "border-border text-brown! hover:border-gold hover:bg-beige"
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
                categories.length > 0
                  ? "mt-4 border-t border-border/60 pt-4"
                  : ""
              }
            `}
          >
            {categories.length === 0 && (
              <h2
                className="
                  font-display text-[27px]
                  text-ink!
                "
              >
                Explore {collectionName}
              </h2>
            )}

            <div
              className="
                ml-auto flex w-full flex-wrap

                items-center justify-between gap-4

                sm:w-auto sm:justify-end
              "
            >
              {/* Product count */}

              <p
                aria-live="polite"
                className="text-sm text-muted!"
              >
                {products.length}{" "}
                {products.length === 1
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
          PRODUCT GRID

          One product: Centred single card.
          Two products: Centred equal-sized cards.
          More products: Responsive grid.
      ===================================================== */}

      <section
        className="
          mx-auto max-w-[1600px]

          px-5 py-8
          sm:px-10 sm:py-10
          lg:px-12 lg:py-12
        "
      >
        {products.length > 0 ? (
          <div
            key={`${activeCategory}-${sort}`}
            className={`
              mx-auto grid auto-rows-fr

              grid-cols-1 gap-5

              ${
                products.length === 1
                  ? "max-w-[420px]"
                  : products.length === 2
                    ? "max-w-[860px] min-[480px]:grid-cols-2"
                    : "min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              }
            `}
          >
            {products.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                index={index}
                jewellery={jewellery}
                collectionName={collectionName}
              />
            ))}
          </div>
        ) : (
          /* Empty collection state */

          <div
            className="
              flex min-h-60 flex-col

              items-center justify-center

              border border-border
              bg-soft-white

              px-6 py-10 text-center
            "
          >
            <Diamond
              size={30}
              strokeWidth={1.2}
              className="mb-4 text-gold"
              aria-hidden="true"
            />

            <h2
              className="
                font-display text-3xl
                text-ink!
              "
            >
              No Pieces Found
            </h2>

            <p
              className="
                mt-3 max-w-sm

                text-sm leading-relaxed
                text-muted!
              "
            >
              Contact our showroom to discover
              available pieces and receive
              personalised styling advice.
            </p>

            <div className="mt-6">
              {activeCategory !== "all" &&
              onCategoryChange ? (
                <button
                  type="button"
                  onClick={() =>
                    onCategoryChange("all")
                  }
                  className={`
                    border-b border-gold
                    pb-1 text-sm text-brown!

                    ${focusClass}
                  `}
                >
                  View All {collectionName}
                </button>
              ) : (
                <AppointmentButton />
              )}
            </div>
          </div>
        )}
      </section>

      {/* ====================================================
          CORRECTED EDITORIAL SECTION

          Jewellery:
          Uses the existing Jewellery hero cover.

          Anarkali:
          Uses its separate editorial image.

          Equal-height image and content.
          No empty beige strips.
          No uneven bottom edges.
      ===================================================== */}

      <section
        className="
          px-5 pb-10
          sm:px-10 lg:px-12
        "
      >
        <motion.div
          {...reveal}
          className={`
            mx-auto grid w-full max-w-[1100px]

            items-stretch overflow-hidden

            bg-beige

            ${
              jewellery
                ? "xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
                : "xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
            }
          `}
        >
          {/* ==================================================
              EDITORIAL IMAGE

              Fills the complete left column.

              Mobile: Natural landscape proportions.
              Desktop: Matches the text container height.
          =================================================== */}

          <div
            className="
              relative min-w-0

              aspect-[3/2]

              overflow-hidden

              bg-beige

              xl:aspect-auto
              xl:min-h-[340px]
            "
          >
            <SafeImage
              key={`${resolvedEditorialImage}-${heroImage}`}
              src={resolvedEditorialImage}
              fallbackSrc={heroImage}
              alt={`${collectionName} collection`}
              className="
                absolute inset-0

                block h-full w-full

                object-cover object-center
              "
            />
          </div>

          {/* ==================================================
              EDITORIAL CONTENT
          =================================================== */}

          <div
            className="
              flex min-w-0 flex-col

              items-start justify-center

              bg-beige

              px-6 py-8

              sm:px-8

              xl:px-10 xl:py-8
            "
          >
            <h2
              className="
                font-display text-[30px]

                leading-[1.12]
                text-ink!

                sm:text-[34px]
                xl:text-[36px]
              "
            >
              {editorialTitle}
            </h2>

            {/* Gold divider */}

            <div
              aria-hidden="true"
              className="mt-4 h-px w-12 bg-gold"
            />

            <p
              className="
                mt-4

                font-display text-[17px]

                leading-[1.6]
                text-muted!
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
          border-t border-border

          bg-ivory

          px-6 py-12

          text-center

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

              leading-tight text-ink!

              sm:text-[40px]
            "
          >
            {appointmentTitle}
          </h2>

          <p
            className="
              mx-auto mt-4 max-w-lg

              font-display text-lg

              leading-relaxed
              text-muted!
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

                border border-brown-deep

                px-6 py-3.5

                text-[11px] uppercase
                tracking-[0.12em]

                text-brown-deep!

                transition-colors duration-300

                hover:bg-beige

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
    </main>
  );
}