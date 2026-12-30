import {
  ArrowUpRight,
  ChevronDown,
  Check,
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
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  usePublishedProducts,
  getProductSlug,
} from "../admin/services/productService";

/* =========================================================
   TYPES
========================================================= */

type Category = "all" | "bridal" | "occasion";

type SortOption = "newest" | "oldest" | "featured";

type Lehenga = {
  id: number | string;
  slug: string;
  category: Exclude<Category, "all">;
  image: string;
  featured?: boolean;
  name: string;
  description: string;
};

/* =========================================================
   ROUTES
========================================================= */

const ROUTE_PREFIX = "/en";

const LEHENGAS_PATH = `${ROUTE_PREFIX}/lehengas`;

const APPOINTMENT_PATH = `${ROUTE_PREFIX}/appointment`;

/* =========================================================
   CATEGORY DATA
========================================================= */

const categories = [
  {
    key: "all",
    label: "All Lehengas",
    path: LEHENGAS_PATH,
  },
  {
    key: "bridal",
    label: "Bridal Lehengas",
    path: `${LEHENGAS_PATH}/bridal`,
  },
  {
    key: "occasion",
    label: "Guest Lehengas",
    path: `${LEHENGAS_PATH}/occasion`,
  },
] as const;

/* =========================================================
   HERO CONTENT

   Each category has its own PNG background image.
========================================================= */

const categoryContent: Record<
  Category,
  {
    title: string;
    description: string;
    image: string;
  }
> = {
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
};

/* =========================================================
   SORT OPTIONS
========================================================= */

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

/* =========================================================
   SHARED STYLES
========================================================= */

const focusClass =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#BD9866]";

/* =========================================================
   APPOINTMENT BUTTON
========================================================= */

function AppointmentButton({
  light = false,
}: {
  light?: boolean;
}) {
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

        ${focusClass}

        ${
          light
            ? "border-[#F5EFE3] bg-[#F5EFE3] text-[#28190F]!"
            : "border-[#49301F] bg-[#49301F] text-[#F5EFE3]!"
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
          transition-transform duration-550 ease-out
          group-hover:scale-x-100
          group-focus-visible:scale-x-100
          motion-reduce:transition-none
        "
      />

      {/* Silk shimmer */}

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
            group-hover:translate-x-0.5
            group-hover:-translate-y-0.5
            motion-reduce:transition-none
          "
        />
      </span>
    </Link>
  );
}

/* =========================================================
   PREMIUM SORT DROPDOWN

   Opens downwards.
========================================================= */

function SortDropdown({
  value,
  onChange,
}: {
  value: SortOption;
  onChange: (value: SortOption) => void;
}) {
  const id = useId();

  const reduceMotion = useReducedMotion();

  const [open, setOpen] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);

  const buttonRef = useRef<HTMLButtonElement>(null);

  const selectedOption =
    sortOptions.find(
      (option) => option.value === value,
    ) ?? sortOptions[0];

  useEffect(() => {
    if (!open) return;

    function handleOutsideClick(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        rootRef.current &&
        !rootRef.current.contains(event.target)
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
      className="relative z-20 w-full sm:w-52.5"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.preventDefault();
          setOpen(false);
          buttonRef.current?.focus();
        }
      }}
      onBlur={(event) => {
        if (
          event.relatedTarget &&
          !rootRef.current?.contains(
            event.relatedTarget,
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
        aria-expanded={open}
        aria-controls={
          open ? `${id}-options` : undefined
        }
        onClick={() => {
          setOpen((current) => !current);
        }}
        className={`
          flex min-h-12 w-full cursor-pointer
          items-center justify-between gap-3
          border bg-[#F9F4EB]
          px-4 py-3
          text-left font-serif text-base
          transition-colors duration-300

          ${focusClass}

          ${
            open
              ? "border-[#BD9866]"
              : "border-[#B6A795] hover:border-[#BD9866]"
          }
        `}
      >
        <span className="text-[#604531]!">
          {selectedOption.label}
        </span>

        <motion.span
          animate={{
            rotate: open ? 180 : 0,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.25,
          }}
          className="shrink-0 text-[#927044]"
        >
          <ChevronDown
            size={17}
            strokeWidth={1.4}
            aria-hidden="true"
          />
        </motion.span>
      </button>

      {/* Dropdown menu */}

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
              absolute inset-x-0 top-full
              z-50 mt-1.5 origin-top
              border border-[#BD9866]
              bg-[#FBF7EE] p-1.5
              shadow-[0_12px_30px_rgba(40,25,15,0.15)]
            "
          >
            {sortOptions.map((option) => {
              const selected =
                value === option.value;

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
                        ? "border-[#BD9866] bg-[#49301F] text-[#F5EFE3]!"
                        : "border-transparent text-[#49301F]! hover:border-[#BD9866] hover:bg-[#E9DCCB]"
                    }
                  `}
                >
                  {option.label}

                  {selected && (
                    <Check
                      size={15}
                      strokeWidth={1.5}
                      className="text-[#D6B88E]"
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

/* =========================================================
   PRODUCT IMAGE
========================================================= */

function ProductImage({
  src,
  alt,
}: {
  src: string;
  alt: string;
}) {
  const [imageSource, setImageSource] = useState(src);

  const [failed, setFailed] = useState(false);

  const fallbackImage = "/images/lehenga-bridal.png";

  return (
    <div
      className="
        relative aspect-4/5 w-full
        overflow-hidden bg-[#E5D6C3]
      "
    >
      {failed ? (
        <div
          className="
            absolute inset-0
            flex items-center justify-center
            px-4 text-center
            font-serif text-base italic
            text-[#604531]!
          "
        >
          Image coming soon
        </div>
      ) : (
        <img
          src={imageSource}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => {
            if (imageSource !== fallbackImage) {
              setImageSource(fallbackImage);
            } else {
              setFailed(true);
            }
          }}
          className="
            absolute inset-0 h-full w-full
            object-cover object-center
            transition-transform duration-700
            motion-safe:group-hover:scale-[1.045]
            motion-safe:group-focus-visible:scale-[1.045]
          "
        />
      )}
    </div>
  );
}

/* =========================================================
   PRODUCT CARD
========================================================= */

function LehengaCard({
  item,
  index,
}: {
  item: Lehenga;
  index: number;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.article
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
        amount: 0.1,
      }}
      transition={{
        duration: reduceMotion ? 0 : 0.5,
        delay: reduceMotion
          ? 0
          : (index % 4) * 0.07,
      }}
      className="
        group min-w-0
        border border-[#D8C9B7]
        bg-[#F9F4EB]
      "
    >
      <Link
        to={`${LEHENGAS_PATH}/${encodeURIComponent(item.slug)}`}
        className={`group block ${focusClass}`}
        aria-label={`View ${item.name}`}
      >
        {/* Product image */}

        <div className="relative">
          <ProductImage
            key={item.image}
            src={item.image}
            alt={item.name}
          />

          {/* Featured status */}

          {item.featured && (
            <span
              className="
                absolute left-3 top-3
                border border-[#D6B88E]/60
                bg-[#28190F]/85
                px-3 py-1.5
                text-[9px] uppercase
                tracking-[0.13em]
                text-[#F5EFE3]!
              "
            >
              Featured
            </span>
          )}

          {/* Image arrow */}

          <div
            className="
              absolute bottom-3 right-3
              flex h-10 w-10
              items-center justify-center
              rounded-full
              border border-[#F5EFE3]/70
              bg-[#28190F]/30
              text-[#F5EFE3]!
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
              aria-hidden="true"
              className="
                transition-transform duration-300
                group-hover:translate-x-0.5
                group-hover:-translate-y-0.5
              "
            />
          </div>
        </div>

        {/* Product information */}

        <div className="px-4 pb-5 pt-4 sm:px-5">
          <p
            className="
              mb-2 text-[10px] uppercase
              tracking-[0.14em]
              text-[#604531]!
            "
          >
            {item.category === "bridal"
              ? "Bridal Lehenga"
              : "Guest Lehenga"}
          </p>

          <h2
            className="
              font-display text-xl
              font-medium leading-tight
              text-[#28190F]!
              sm:text-[25px]
            "
          >
            {item.name}
          </h2>

          {item.description && (
            <p
              className="
                mt-3 line-clamp-3
                font-serif text-sm leading-relaxed
                text-[#604531]!
              "
            >
              {item.description}
            </p>
          )}

          <div
            className="
              mt-5 flex items-center justify-between
              border-t border-[#D8C9B7]
              pt-4
            "
          >
            <span
              className="
                text-[10px] uppercase
                tracking-[0.12em]
                text-[#49301F]!
              "
            >
              View Details
            </span>

            <ArrowUpRight
              size={15}
              strokeWidth={1.4}
              aria-hidden="true"
              className="
                text-[#927044]
                transition-transform duration-300
                group-hover:translate-x-0.5
                group-hover:-translate-y-0.5
              "
            />
          </div>
        </div>
      </Link>
    </motion.article>
  );
}

/* =========================================================
   MAIN LEHENGAS PAGE
========================================================= */

export default function LehengasPage() {
  const { pathname } = useLocation();

  const [searchParams] = useSearchParams();

  const reduceMotion = useReducedMotion();

  const [sortBy, setSortBy] =
    useState<SortOption>("newest");

  /* =====================================================
     CATEGORY FROM PATH

     Supports:
     /en/lehengas
     /en/lehengas/bridal
     /en/lehengas/occasion

     Also supports previous category query URLs.
  ===================================================== */

  const pathParts = pathname
    .split("/")
    .filter(Boolean);

  const pathCategory =
    pathParts[pathParts.length - 1];

  const queryCategory = searchParams.get("category");

  const activeCategory: Category =
    pathCategory === "bridal"
      ? "bridal"
      : pathCategory === "occasion"
        ? "occasion"
        : queryCategory === "bridal" ||
            queryCategory === "occasion"
          ? queryCategory
          : "all";

  const content = categoryContent[activeCategory];

  /* =====================================================
     LIVE ADMIN PRODUCTS
  ===================================================== */

  const publishedProducts =
    usePublishedProducts("lehengas");

  const lehengas: Lehenga[] = useMemo(() => {
    return publishedProducts.map((product) => {
      const categoryName = String(
        product.category ?? "",
      ).toLowerCase();

      const isOccasion =
        categoryName.includes("occasion") ||
        categoryName.includes("guest") ||
        categoryName.includes("party");

      const category: Exclude<Category, "all"> =
        isOccasion ? "occasion" : "bridal";

      return {
        id: product.id,
        slug: getProductSlug(product),
        category,
        image:
          product.image ||
          "/images/lehenga-bridal.png",
        featured: product.featured,
        name: product.name,
        description: product.description,
      };
    });
  }, [publishedProducts]);

  /* =====================================================
     FILTER AND SORT PRODUCTS
  ===================================================== */

  const filteredLehengas = useMemo(() => {
    let items =
      activeCategory === "all"
        ? [...lehengas]
        : lehengas.filter(
            (item) =>
              item.category === activeCategory,
          );

    if (sortBy === "oldest") {
      items = [...items].reverse();
    }

    if (sortBy === "featured") {
      items = [...items].sort(
        (a, b) =>
          Number(Boolean(b.featured)) -
          Number(Boolean(a.featured)),
      );
    }

    return items;
  }, [activeCategory, lehengas, sortBy]);

  return (
    <main
      lang="en"
      className="
        min-h-[70vh]
        bg-[#F5EFE3]!
        text-[#28190F]!
      "
      style={{
        backgroundColor: "#F5EFE3",
        color: "#28190F",
      }}
    >
      {/* =================================================
          HERO SECTION

          Different PNG image for each category.
          Existing hero dimensions preserved.

          Back navigation is provided by
          CollectionDetailLayout in App.tsx.
      ================================================= */}

      <section
        className="
          relative isolate flex
          min-h-67.5
          items-center overflow-hidden
          bg-[#28190F]!
          sm:min-h-77.5
          lg:min-h-85
        "
      >
        {/* Category-specific hero background */}

        <img
          key={content.image}
          src={content.image}
          alt=""
          fetchPriority="high"
          decoding="async"
          onError={(event) => {
            event.currentTarget.style.visibility =
              "hidden";
          }}
          className="
            pointer-events-none
            absolute inset-0 -z-20
            h-full w-full
            object-cover
            object-[65%_35%]
          "
        />

        {/* Chocolate brown gradient */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute inset-0 -z-10
          "
          style={{
            background:
              "linear-gradient(90deg, rgba(40,25,15,0.94) 0%, rgba(40,25,15,0.70) 35%, rgba(40,25,15,0.28) 65%, rgba(40,25,15,0.08) 100%)",
          }}
        />

        {/* Hero text with fade animation */}

        <motion.div
          key={activeCategory}
          initial={
            reduceMotion
              ? false
              : {
                  opacity: 0,
                  y: 12,
                }
          }
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.6,
          }}
          className="
            mx-auto w-full max-w-360
            px-6 py-10
            sm:px-12
            lg:px-16
          "
        >
          <h1
            className="
              font-display
              text-[38px] font-normal leading-tight
              text-[#F5EFE3]!
              sm:text-[46px]
              lg:text-[54px]
            "
            style={{
              color: "#F5EFE3",
            }}
          >
            {content.title}
          </h1>

          <p
            className="
              mt-4 max-w-105
              font-serif text-lg leading-relaxed
              text-[#F5EFE3]!
            "
          >
            {content.description}
          </p>

          <div className="mt-6">
            <AppointmentButton light />
          </div>
        </motion.div>
      </section>

      {/* =================================================
          CATEGORY FILTER AND SORT
      ================================================= */}

      <section
        className="
          mx-auto max-w-[1440px]
          px-5 pb-6 pt-8
          sm:px-10
          lg:px-14
        "
      >
        <div
          className="
            flex flex-col gap-5
            border-b border-[#D8C9B7]
            pb-5
            lg:flex-row
            lg:items-center
            lg:justify-between
          "
        >
          {/* Category navigation */}

          <nav
            aria-label="Lehenga categories"
            className="
              flex flex-wrap items-center gap-2
              sm:gap-3
            "
          >
            {categories.map((category) => {
              const active =
                activeCategory === category.key;

              return (
                <Link
                  key={category.key}
                  to={category.path}
                  aria-current={
                    active ? "page" : undefined
                  }
                  className={`
                    inline-flex min-h-11
                    items-center justify-center
                    border px-4 py-2.5
                    font-serif text-sm
                    transition-colors duration-300

                    ${focusClass}

                    ${
                      active
                        ? "border-[#49301F] bg-[#49301F] text-[#F5EFE3]!"
                        : "border-[#B6A795] bg-transparent text-[#49301F]! hover:border-[#BD9866] hover:bg-[#EDE0CE]"
                    }
                  `}
                >
                  {category.label}
                </Link>
              );
            })}
          </nav>

          {/* Product count and sort */}

          <div
            className="
              flex flex-col items-start gap-3
              sm:flex-row
              sm:items-center
              sm:justify-between
              lg:justify-end
            "
          >
            <span
              role="status"
              className="
                shrink-0
                font-serif text-sm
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

      {/* =================================================
          PRODUCT COLLECTION GRID
      ================================================= */}

      <section
        className="
          mx-auto max-w-[1440px]
          px-5 pb-12
          sm:px-10
          lg:px-14
          lg:pb-16
        "
      >
        {filteredLehengas.length > 0 ? (
          <div
            className="
              grid grid-cols-1
              items-start gap-5
              min-[480px]:grid-cols-2
              lg:grid-cols-3
              xl:grid-cols-4
              lg:gap-6
            "
          >
            {filteredLehengas.map(
              (item, index) => (
                <LehengaCard
                  key={item.id}
                  item={item}
                  index={index}
                />
              ),
            )}
          </div>
        ) : (
          /* Empty collection state */

          <div
            className="
              flex min-h-60 flex-col
              items-center justify-center
              border border-[#D8C9B7]
              bg-[#F9F4EB]
              px-6 py-10 text-center
            "
          >
            <h2
              className="
                font-display text-3xl
                text-[#28190F]!
              "
            >
              No pieces found
            </h2>

            <p
              className="
                mt-3 max-w-md
                font-serif text-base leading-relaxed
                text-[#604531]!
              "
            >
              {activeCategory === "all"
                ? "Our collection is currently being updated."
                : "Discover more pieces from our complete lehenga collection."}
            </p>

            {activeCategory !== "all" && (
              <Link
                to={LEHENGAS_PATH}
                className={`
                  mt-6 inline-flex min-h-11
                  items-center justify-center
                  border border-[#49301F]
                  px-6 py-3
                  font-serif text-base
                  text-[#49301F]!
                  transition-colors duration-300
                  hover:bg-[#49301F]
                  hover:text-[#F5EFE3]!

                  ${focusClass}
                `}
              >
                View All Lehengas
              </Link>
            )}
          </div>
        )}
      </section>

      {/* =================================================
          EDITORIAL STATEMENT
      ================================================= */}

      <section
        className="
          mx-5 bg-[#EDE0CE]
          px-6 py-10 text-center
          sm:mx-10 sm:px-12
          lg:mx-14 lg:py-12
        "
      >
        <motion.div
          initial={
            reduceMotion
              ? false
              : {
                  opacity: 0,
                  y: 12,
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
            className="
              mx-auto my-5
              h-px w-14
              bg-[#BD9866]
            "
          />

          <p
            className="
              font-serif text-lg leading-relaxed
              text-[#49301F]!
            "
          >
            Every piece is selected with an
            appreciation for detail, proportion
            and timeless Indian craftsmanship —
            creating a collection that feels
            considered today and cherished tomorrow.
          </p>
        </motion.div>
      </section>

      {/* =================================================
          APPOINTMENT CALL TO ACTION
      ================================================= */}

      <section
        className="
          px-6 pb-12 pt-10
          text-center
          sm:pb-16
        "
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
      </section>

      {/* Header and Footer are rendered globally in App.tsx. */}
    </main>
  );
}