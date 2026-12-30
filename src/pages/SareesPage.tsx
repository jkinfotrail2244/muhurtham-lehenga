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
  getProductSlug,
} from "../admin/services/productService";

/* ==========================================================
   TYPES
========================================================== */

type SareeCategory = "all" | "bridal" | "occasion";

type SortOption = "newest" | "oldest" | "featured";

type SareeItem = {
  id: string | number;
  slug: string;
  category: Exclude<SareeCategory, "all">;
  image: string;
  name: string;
  description: string;
  color: string;
  featured: boolean;
};

/* ==========================================================
   CATEGORY CONFIGURATION
========================================================== */

const categories: {
  key: SareeCategory;
  label: string;
  path: string;
}[] = [
  {
    key: "all",
    label: "All Sarees",
    path: "/en/sarees",
  },
  {
    key: "bridal",
    label: "Bridal Sarees",
    path: "/en/sarees/bridal",
  },
  {
    key: "occasion",
    label: "Occasion Sarees",
    path: "/en/sarees/occasion",
  },
];

/* ==========================================================
   HERO CONTENT

   Each category has its own PNG background image.
========================================================== */

const heroContent: Record<
  SareeCategory,
  {
    title: string;
    description: string;
    image: string;
  }
> = {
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
};

/* ==========================================================
   PRODUCT COLOURS
========================================================== */

const productColors: Record<string, string> = {
  "royal-red": "Rich Red",
  "ivory-gold": "Ivory Gold",
  "blush-rose": "Blush Rose",
  "emerald-grace": "Emerald",
  "champagne-drape": "Champagne",
  "midnight-blue": "Midnight Blue",
};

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
   SILK RIBBON ANIMATION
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
        group relative isolate inline-flex min-h-12
        items-center justify-center gap-4 overflow-hidden
        border px-6 py-3.5 text-[11px] font-medium uppercase
        tracking-[0.15em] transition-colors duration-500
        focus-visible:outline-2
        focus-visible:outline-offset-4

        ${
          light
            ? "border-[#F5EFE3] bg-[#F5EFE3] text-[#28190F]!"
            : "border-[#49301F] bg-[#49301F] text-[#F5EFE3]!"
        }

        hover:text-[#28190F]!
        focus-visible:text-[#28190F]!
      `}
    >
      {/* Animated silk ribbon */}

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
          -z-10 w-1/3 translate-x-[-200%] skew-x-[-20deg]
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
          transition-transform duration-300
          motion-safe:group-hover:translate-x-0.5
          motion-safe:group-hover:-translate-y-0.5
        "
      />
    </Link>
  );
}

/* ==========================================================
   CUSTOM LUXURY SORT DROPDOWN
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

  const selectedOption = sortOptions.find(
    (option) => option.value === value,
  );

  /* Close when clicking outside */

  useEffect(() => {
    if (!open) return;

    const handleOutsideClick = (
      event: PointerEvent,
    ) => {
      if (
        event.target instanceof Node &&
        !dropdownRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    const handleEscape = (
      event: KeyboardEvent,
    ) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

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

  return (
    <div
      ref={dropdownRef}
      className="relative z-30 w-full sm:w-51.25"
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
        ref={triggerRef}
        type="button"
        aria-label={`Sort by: ${selectedOption?.label}`}
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((previous) => !previous)}
        className={`
          flex min-h-11 w-full items-center
          justify-between gap-4 border bg-[#F9F4EB]
          px-4 py-3 text-left text-sm
          text-[#28190F]! transition-colors duration-300
          focus-visible:outline-2
          focus-visible:outline-offset-2

          ${
            open
              ? "border-[#BD9866]"
              : "border-[#D8C9B7] hover:border-[#BD9866]"
          }
        `}
      >
        {selectedOption?.label}

        <ChevronDown
          size={16}
          strokeWidth={1.5}
          aria-hidden="true"
          className={`
            text-[#87623E]
            transition-transform duration-300
            ${open ? "rotate-180" : ""}
          `}
        />
      </button>

      {/* Dropdown opens downward */}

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
              absolute left-0 top-full z-50 mt-2 w-full
              origin-top border border-[#BD9866]/60
              bg-[#F9F4EB] p-1.5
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
                    flex w-full items-center justify-between
                    gap-3 border-l-2 px-3 py-3
                    text-left text-sm text-[#28190F]!
                    transition-colors duration-300
                    focus-visible:outline-1

                    ${
                      selected
                        ? "border-[#BD9866] bg-[#EDE0CE]"
                        : "border-transparent hover:border-[#BD9866] hover:bg-[#EDE0CE]"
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
   SAREE PRODUCT CARD
========================================================== */

type SareeCardProps = {
  item: SareeItem;
  index: number;
};

function SareeCard({
  item,
  index,
}: SareeCardProps) {
  const reduceMotion = useReducedMotion();

  const categoryLabel =
    item.category === "bridal"
      ? "Bridal Saree"
      : "Occasion Saree";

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
        h-full min-w-0 border border-[#D8C9B7]
        bg-[#F9F4EB] transition-shadow duration-500
        hover:shadow-[0_12px_30px_rgba(40,25,15,0.08)]
      "
    >
      <Link
        to={`/en/sarees/${encodeURIComponent(item.slug)}`}
        className="
          group flex h-full flex-col
          focus-visible:outline-2
          focus-visible:outline-offset-4
        "
      >
        {/* Product image */}

        <div
          className="
            relative aspect-4/5
            overflow-hidden bg-[#EDE0CE]
          "
        >
          <img
            src={item.image}
            alt={item.name}
            loading={index < 4 ? "eager" : "lazy"}
            decoding="async"
            className="
              h-full w-full object-cover object-center
              transition-transform duration-700 ease-out
              motion-safe:group-hover:scale-[1.06]
              motion-safe:group-focus-visible:scale-[1.06]
            "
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

          {item.featured && (
            <span
              className="
                absolute left-3 top-3
                bg-[#F5EFE3] px-3 py-1.5
                text-[10px] uppercase
                tracking-[0.12em] text-[#49301F]!
              "
            >
              Featured
            </span>
          )}

          {/* Animated arrow */}

          <span
            aria-hidden="true"
            className="
              absolute bottom-4 right-4 flex
              h-10 w-10 items-center justify-center
              rounded-full border border-[#F5EFE3]/80
              bg-[#28190F]/35 text-[#F5EFE3]!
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
          <p
            className="
              text-[10px] font-medium uppercase
              tracking-[0.15em] text-[#87623E]!
            "
          >
            {categoryLabel}
          </p>

          <h2
            className="
              mt-2 font-display text-[25px]
              leading-tight text-[#28190F]!
              transition-colors duration-300
              group-hover:text-[#87623E]!
            "
          >
            {item.name}
          </h2>

          <p
            className="
              mt-3 line-clamp-3 font-display
              text-[15px] leading-[1.7]
              text-[#604531]!
            "
          >
            {item.description}
          </p>

          {/* Colour and View Details */}

          <div className="mt-auto pt-5">
            <div
              className="
                flex flex-wrap items-center justify-between
                gap-3 border-t border-[#D8C9B7] pt-4
              "
            >
              {item.color && (
                <span
                  className="
                    text-[10px] uppercase tracking-widest
                    text-[#604531]!
                  "
                >
                  {item.color}
                </span>
              )}

              <span
                className="
                  ml-auto inline-flex items-center gap-2
                  text-[10px] font-medium uppercase
                  tracking-[0.12em] text-[#49301F]!
                "
              >
                <span className="relative">
                  View Details

                  <span
                    aria-hidden="true"
                    className="
                      absolute -bottom-1 left-0 h-px w-full
                      origin-left scale-x-0 bg-[#BD9866]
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
   MAIN SAREES PAGE
========================================================== */

export default function SareesPage() {
  const { pathname } = useLocation();

  const [searchParams] = useSearchParams();

  const [sort, setSort] =
    useState<SortOption>("newest");

  const reduceMotion = useReducedMotion();

  /* ========================================================
     CATEGORY ROUTING

     Supports category paths and previous query URLs.
  ======================================================== */

  const pathCategory = pathname
    .split("/")
    .filter(Boolean)
    .pop();

  const queryCategory =
    searchParams.get("category");

  const activeCategory: SareeCategory =
    pathCategory === "bridal" ||
    pathCategory === "occasion"
      ? pathCategory
      : queryCategory === "bridal" ||
          queryCategory === "occasion"
        ? queryCategory
        : "all";

  const hero = heroContent[activeCategory];

  /* ========================================================
     ADMIN PRODUCT INTEGRATION
  ======================================================== */

  const publishedProducts =
    usePublishedProducts("sarees");

  const sarees = useMemo<SareeItem[]>(() => {
    return publishedProducts.map((product) => {
      const slug = getProductSlug(product);

      const category = (
        product.category || ""
      ).toLowerCase();

      const name = (
        product.name || ""
      ).toLowerCase();

      const isBridal =
        category.includes("bridal") ||
        name.includes("royal red") ||
        name.includes("ivory gold");

      return {
        id: product.id,

        slug,

        category: isBridal
          ? "bridal"
          : "occasion",

        image:
          product.image || "/images/saree-1.png",

        name: product.name,

        description:
          product.description ||
          "Discover this beautifully crafted saree at our showroom.",

        color: productColors[slug] || "",

        featured: Boolean(product.featured),
      };
    });
  }, [publishedProducts]);

  /* ========================================================
     FILTERING AND SORTING
  ======================================================== */

  const filteredSarees = useMemo(() => {
    const items =
      activeCategory === "all"
        ? [...sarees]
        : sarees.filter(
            (item) =>
              item.category === activeCategory,
          );

    if (sort === "oldest") {
      return items.reverse();
    }

    if (sort === "featured") {
      return items.sort(
        (a, b) =>
          Number(b.featured) -
          Number(a.featured),
      );
    }

    return items;
  }, [sarees, activeCategory, sort]);

  return (
    <main
      className="
        mc-theme min-h-screen
        bg-[#F5EFE3] text-[#28190F]
      "
    >
      {/* ====================================================
          HERO SECTION
          CATEGORY SPECIFIC PNG BACKGROUND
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
        {/* Category-specific hero background image */}

        <AnimatePresence initial={false}>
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
              duration: reduceMotion ? 0 : 0.6,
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

        {/* Premium chocolate brown gradient */}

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
                rgba(40, 25, 15, 0.85) 0%,
                rgba(40, 25, 15, 0.65) 25%,
                rgba(40, 25, 15, 0.30) 55%,
                rgba(40, 25, 15, 0.08) 100%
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
            key={activeCategory}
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
            {/* Hero title */}

            <h1
              className="
                font-display text-[38px]
                leading-[1.08]
                text-[#F5EFE3]!
                sm:text-[46px]
                lg:text-[54px]
              "
            >
              {hero.title}
            </h1>

            {/* Hero description */}

            <p
              className="
                mt-4 max-w-120
                font-display text-[17px]
                leading-relaxed
                text-[#F5EFE3]!
                sm:text-lg
              "
            >
              {hero.description}
            </p>

            {/* Appointment button */}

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
          bg-[#F5EFE3]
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
          {/* Category options */}

          <nav
            aria-label="Saree categories"
            className="flex flex-wrap items-center gap-2"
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
                    relative isolate inline-flex
                    min-h-11 items-center justify-center
                    overflow-hidden border px-4 py-3
                    text-[11px] font-medium uppercase
                    tracking-widest
                    transition-colors duration-300
                    focus-visible:outline-2
                    focus-visible:outline-offset-2
                    sm:px-5

                    ${
                      active
                        ? "border-[#49301F] text-[#F5EFE3]!"
                        : "border-[#D8C9B7] text-[#49301F]! hover:border-[#BD9866] hover:bg-[#EDE0CE]"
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
                        duration:
                          reduceMotion ? 0 : 0.3,
                      }}
                    />
                  )}

                  {category.label}
                </Link>
              );
            })}
          </nav>

          {/* Product count and sorting */}

          <div
            className="
              flex flex-wrap items-center
              justify-between gap-4
            "
          >
            <p
              aria-live="polite"
              className="text-sm text-[#604531]!"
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
        className="
          mx-auto max-w-[1600px]
          px-5 py-8
          sm:px-10 sm:py-10
          lg:px-12 lg:py-12
        "
      >
        {filteredSarees.length > 0 ? (
          <motion.div
            key={`${activeCategory}-${sort}`}
            className="
              grid auto-rows-fr grid-cols-1 gap-5
              min-[480px]:grid-cols-2
              lg:grid-cols-3
              xl:grid-cols-4
            "
          >
            {filteredSarees.map((item, index) => (
              <SareeCard
                key={item.id}
                item={item}
                index={index}
              />
            ))}
          </motion.div>
        ) : (
          /* Empty collection state */

          <div
            className="
              flex min-h-60 flex-col
              items-center justify-center
              border border-[#D8C9B7]
              bg-[#F9F4EB] px-6 py-10 text-center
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
                mt-3 max-w-sm text-sm
                leading-relaxed text-[#604531]!
              "
            >
              {activeCategory === "all"
                ? "Our saree collection will be updated soon."
                : "No sarees are currently available in this category. Explore our other pieces."}
            </p>

            <Link
              to="/en/collections"
              className="
                mt-6 inline-flex items-center gap-2
                border-b border-[#BD9866] pb-1
                text-sm text-[#49301F]!
                transition-colors hover:text-[#87623E]!
              "
            >
              Explore Our Collections

              <ArrowUpRight
                size={15}
                strokeWidth={1.4}
                aria-hidden="true"
              />
            </Link>
          </div>
        )}
      </section>

      {/* ====================================================
          EDITORIAL SECTION
      ===================================================== */}

      <section className="px-5 pb-10 sm:px-10 lg:px-12">
        <div
          className="
            mx-auto grid max-w-[1600px]
            overflow-hidden bg-[#EDE0CE]
            md:grid-cols-[1fr_1fr]
          "
        >
          {/* Editorial image */}

          <div
            className="
              relative min-h-62.5
              overflow-hidden
              sm:min-h-72.5
            "
          >
            <img
              src="/images/saree-collection.png"
              alt="Muhurtham saree collection"
              loading="lazy"
              decoding="async"
              className="
                absolute inset-0 h-full w-full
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
            viewport={{ once: true }}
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
              className="mt-5 h-px w-12 bg-[#BD9866]"
            />

            <p
              className="
                mt-5 max-w-110 font-display
                text-lg leading-relaxed
                text-[#604531]!
              "
            >
              From intricate embroidery to graceful
              silhouettes, discover sarees that celebrate
              tradition while embracing timeless elegance.
            </p>

            <p
              className="
                mt-3 font-display text-base
                italic text-[#604531]!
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
          bg-[#F5EFE3] px-6 py-12
          text-center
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
          viewport={{ once: true }}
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
    </main>
  );
}