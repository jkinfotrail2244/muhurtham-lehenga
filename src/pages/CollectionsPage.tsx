import {
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

import {
  ArrowLeft,
  ArrowUpRight,
} from "lucide-react";

import {
  Link,
  Outlet,
  useLocation,
} from "react-router-dom";

import {
  useCategories,
  normalizeCategory,
} from "../admin/services/categoryService";

/* ==========================================================
   ROUTES
========================================================== */

const ROUTE_PREFIX = "/en";

const COLLECTIONS_PATH =
  `${ROUTE_PREFIX}/collections`;

const APPOINTMENT_PATH =
  `${ROUTE_PREFIX}/appointment`;

const ANARKALI_PATH =
  `${ROUTE_PREFIX}/anarkalis`;

/* ==========================================================
   COLLECTION IMAGE CONFIGURATION

   All images are independent from individual product images.

   This configuration will be connected to website management
   when we implement the media synchronization service.
========================================================== */

const COLLECTION_IMAGES = {
  hero: "/images/collectionpage1.png",

  bridalLehengas:
    "/images/bridal-lehengas-cover.png",

  guestLehengas:
    "/images/guest-lehengas-cover.png",

  partywearSarees:
    "/images/partywear-sarees-cover.png",

  sherwanis:
    "/images/sherwanis-cover.png",

  anarkali:
    "/images/anarkali-cover.png",

  jewellery:
    "/images/jewellery-cover.png",

  anarkaliFeature:
    "/images/anarkali-cover.png",
};

/* ==========================================================
   TYPES
========================================================== */

type Collection = {
  id: string;
  title: string;
  coverImage: string;
  path: string;
  position?: string;
};

type CollectionImageProps = {
  src: string;
  alt: string;
  position?: string;
  feature?: boolean;
  eager?: boolean;
};

type CollectionDetailLayoutProps = {
  children?: ReactNode;
};

/* ==========================================================
   COLLECTION DATA
========================================================== */

const collections: Collection[] = [
  {
    id: "bridal-lehengas",

    title: "Bridal Lehengas",

    coverImage: COLLECTION_IMAGES.bridalLehengas,

    path: "/lehengas/bridal",

    position: "center 35%",
  },

  {
    id: "guest-lehengas",

    title: "Guest Lehengas",

    coverImage: COLLECTION_IMAGES.guestLehengas,

    path: "/lehengas/occasion",

    position: "center 35%",
  },

  {
    id: "partywear-sarees",

    title: "Partywear Sarees",

    coverImage: COLLECTION_IMAGES.partywearSarees,

    path: "/sarees/occasion",

    position: "center 35%",
  },

  {
    id: "sherwanis",

    title: "Sherwanis",

    coverImage: COLLECTION_IMAGES.sherwanis,

    path: "/sherwanis",

    position: "center 30%",
  },

  {
    id: "anarkalis",

    title: "Anarkali Collection",

    coverImage: COLLECTION_IMAGES.anarkali,

    path: "/anarkalis",

    position: "center 35%",
  },

  {
    id: "jewellery",

    title: "Jewellery",

    coverImage: COLLECTION_IMAGES.jewellery,

    path: "/jewellery",

    position: "center",
  },
];

/* ==========================================================
   COLLECTION ROUTE LABELS
========================================================== */

const collectionRouteLabels: Record<string, string> = {
  lehengas: "Lehengas",

  sarees: "Sarees",

  sherwanis: "Sherwanis",

  anarkalis: "Anarkali Collection",

  jewellery: "Jewellery",

  collections: "Collection",
};

/* ==========================================================
   EXISTING CATEGORY ROUTE LABELS

   Used for compatibility with previous category URLs.
========================================================== */

const legacyCategoryLabels: Record<
  string,
  Record<string, string>
> = {
  lehengas: {
    bridal: "Bridal Lehengas",
    occasion: "Guest Lehengas",
    guest: "Guest Lehengas",
  },

  sarees: {
    bridal: "Bridal Sarees",
    occasion: "Occasion Sarees",
    kanjivaram: "Kanjivaram Sarees",
  },

  sherwanis: {
    groom: "Groom Sherwanis",
    occasion: "Occasion Sherwanis",
  },

  anarkalis: {
    anarkali: "Anarkalis",
    anarkalis: "Anarkalis",
  },

  jewellery: {
    bridal: "Bridal Jewellery",
    necklaces: "Necklace Sets",
    earrings: "Earrings",
    bangles: "Bangles & Bracelets",
    "maang tikka": "Maang Tikka",
    accessories: "Accessories",
  },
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
   LEGACY COLLECTION THEME COMPATIBILITY

   Preserves styling support for collection routes that
   still use the original semantic CSS classes.
========================================================== */

const collectionTheme = `
  .mc-collections-page,
  .mc-detail {
    --mc-ivory: #F8F0E6;
    --mc-porcelain: #FCF7F0;
    --mc-brown: #28190F;
    --mc-chocolate: #49301F;
    --mc-deep-chocolate: #28190F;
    --mc-gold: #D6B88E;
    --mc-dark-gold: #BD9866;
    --mc-antique-gold: #87623E;
    --mc-beige: #E8DACB;
    --mc-border: #D8C9B7;
    --mc-muted: #604531;

    background-color: var(--mc-ivory);
    color: var(--mc-brown);
  }

  .mc-detail {
    min-height: 70vh;
  }

  .mc-detail .bg-ivory {
    background-color: var(--mc-ivory);
  }

  .mc-detail .bg-white {
    background-color: var(--mc-porcelain);
  }

  .mc-detail .bg-ink {
    background-color: var(--mc-deep-chocolate);
    color: var(--mc-porcelain);
  }

  .mc-detail .bg-brown {
    background-color: var(--mc-chocolate);
  }

  .mc-detail .text-ink,
  .mc-detail .text-black,
  .mc-detail .luxury-heading {
    color: var(--mc-brown);
  }

  .mc-detail .text-brown {
    color: var(--mc-chocolate);
  }

  .mc-detail [class~="text-black/60"],
  .mc-detail [class~="text-black/70"],
  .mc-detail [class~="text-black/50"] {
    color: var(--mc-muted);
  }

  .mc-detail .bg-ink .luxury-heading,
  .mc-detail .bg-ink .text-ink,
  .mc-detail .bg-ink .text-white {
    color: var(--mc-porcelain);
  }

  .mc-detail .bg-ink .text-brown {
    color: var(--mc-gold);
  }

  .mc-collections-page a:focus-visible,
  .mc-detail a:focus-visible {
    outline: 2px solid var(--mc-dark-gold);
    outline-offset: 4px;
  }

  @media (prefers-reduced-motion: reduce) {
    .mc-collections-page *,
    .mc-collections-page *::before,
    .mc-collections-page *::after,
    .mc-detail *,
    .mc-detail *::before,
    .mc-detail *::after {
      scroll-behavior: auto !important;
      transition: none !important;
    }
  }
`;

/* ==========================================================
   COLLECTION STYLE COMPONENT
========================================================== */

function CollectionStyles() {
  return <style>{collectionTheme}</style>;
}

/* ==========================================================
   ANIMATED COLLECTION BUTTON

   Silk ribbon reveal animation
========================================================== */

type CollectionButtonProps = {
  to: string;
  children: ReactNode;
  variant?: "dark" | "light" | "outline";
};

function CollectionButton({
  to,
  children,
  variant = "dark",
}: CollectionButtonProps) {
  const variantClass =
    variant === "light"
      ? "border-[#FCF7F0] bg-[#FCF7F0] text-[#28190F]!"
      : variant === "outline"
        ? "border-[#49301F] bg-transparent text-[#49301F]!"
        : "border-[#49301F] bg-[#49301F] text-[#FCF7F0]!";

  return (
    <Link
      to={to}
      className={`
        group relative isolate inline-flex
        min-h-12 items-center justify-center
        gap-3 overflow-hidden border
        px-5 py-3.5 sm:px-7
        text-[11px] font-medium uppercase
        tracking-[0.15em]
        transition-colors duration-500

        ${variantClass}
        ${focusClass}

        hover:border-[#BD9866]
        hover:text-[#28190F]!
        focus-visible:text-[#28190F]!
      `}
    >
      {/* Silk ribbon animation */}

      <span
        aria-hidden="true"
        className="
          pointer-events-none
          absolute inset-0 -z-10
          origin-left scale-x-0
          bg-[#D6B88E]
          transition-transform duration-500 ease-out
          group-hover:scale-x-100
          group-focus-visible:scale-x-100
          motion-reduce:transition-none
        "
      />

      {/* Silk light reflection */}

      <span
        aria-hidden="true"
        className="
          pointer-events-none
          absolute inset-y-0 left-0 -z-10
          w-1/3 translate-x-[-200%]
          skew-x-[-20deg]
          bg-white/25
          transition-transform duration-700
          group-hover:translate-x-[400%]
          group-focus-visible:translate-x-[400%]
          motion-reduce:hidden
        "
      />

      <span>{children}</span>

      <ArrowUpRight
        size={15}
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
   APPOINTMENT BUTTON
========================================================== */

function AppointmentLink({
  light = false,
}: {
  light?: boolean;
}) {
  return (
    <CollectionButton
      to={APPOINTMENT_PATH}
      variant={light ? "light" : "dark"}
    >
      Book an Appointment
    </CollectionButton>
  );
}

/* ==========================================================
   COLLECTION COVER IMAGE COMPONENT

   Uses dedicated collection images.

   Does not use another product or collection photograph
   when the requested image is missing.
========================================================== */

function CollectionImage({
  src,
  alt,
  position = "center",
  feature = false,
  eager = false,
}: CollectionImageProps) {
  const [failedSource, setFailedSource] =
    useState<string | null>(null);

  const unavailable =
    !src || failedSource === src;

  return (
    <div
      className={`
        relative w-full min-w-0
        overflow-hidden
        bg-[#E8DACB]

        ${
          feature
            ? "aspect-3/2 md:aspect-auto md:min-h-77.5"
            : "aspect-[11/10]"
        }
      `}
    >
      {unavailable ? (
        <div
          role="img"
          aria-label={`${alt} — image unavailable`}
          className="
            absolute inset-0
            flex flex-col items-center justify-center
            bg-[#E8DACB]
            px-4 text-center
          "
        >
          {/* Muhurtham brand fallback */}

          <span
            className="
              text-[clamp(13px,1.6vw,20px)]
              tracking-[0.12em]
              leading-tight
              text-[#87623E]!
            "
            style={{
              fontFamily:
                '"Cinzel", Georgia, serif',
            }}
          >
            MUHURTHAM
          </span>

          <span
            className="
              mt-1
              text-[clamp(24px,3vw,34px)]
              leading-tight
              text-[#87623E]!
            "
            style={{
              fontFamily:
                '"Bickham Script Pro", "Pinyon Script", cursive',
            }}
          >
            Collection
          </span>

          <span
            className="
              mt-4 text-xs italic
              text-[#604531]!
            "
          >
            Image unavailable
          </span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          draggable={false}
          style={{
            objectPosition: position,
          }}
          onError={() => {
            setFailedSource(src);
          }}
          className={`
            absolute inset-0
            h-full w-full object-cover
            transition-transform duration-700 ease-out

            ${
              feature
                ? ""
                : "motion-safe:group-hover:scale-[1.045] motion-safe:group-focus-visible:scale-[1.045]"
            }
          `}
        />
      )}
    </div>
  );
}

/* ==========================================================
   COLLECTION CARD
========================================================== */

type CollectionCardProps = {
  collection: Collection;
  index: number;
};

function CollectionCard({
  collection,
  index,
}: CollectionCardProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.article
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
        amount: 0.12,
      }}
      transition={{
        duration: reduceMotion ? 0 : 0.5,

        delay: reduceMotion
          ? 0
          : (index % 3) * 0.08,
      }}
      className="min-w-0 text-center"
    >
      <Link
        to={`${ROUTE_PREFIX}${collection.path}`}
        aria-label={`Explore ${collection.title}`}
        className={`group block ${focusClass}`}
      >
        {/* Dedicated collection cover */}

        <CollectionImage
          key={collection.coverImage}
          src={collection.coverImage}
          alt={collection.title}
          position={collection.position}
          eager={index < 3}
        />

        {/* Collection name */}

        <h3
          className="
            mt-2.5 font-display
            text-[18px] font-medium
            leading-tight
            text-[#28190F]!
            sm:text-[22px]
            lg:text-[25px]
          "
        >
          <span className="relative inline-block pb-1.5">
            {collection.title}

            {/* Animated gold underline */}

            <span
              aria-hidden="true"
              className="
                absolute bottom-0 left-0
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
        </h3>
      </Link>
    </motion.article>
  );
}

/* ==========================================================
   COLLECTION DETAIL LAYOUT

   IMPORTANT:
   This named export is preserved because App.tsx uses it
   for the individual collection routes.
========================================================== */

export function CollectionDetailLayout({
  children,
}: CollectionDetailLayoutProps) {
  const { pathname, search } = useLocation();

  const registeredCategories = useCategories();

  const normalizedPath =
    pathname.replace(/\/+$/, "");

  const pathParts =
    normalizedPath.split("/").filter(Boolean);

  const collectionSegment =
    pathParts[1] || "";

  const routeSlug =
    pathParts[2] || "";

  const searchParams =
    new URLSearchParams(search);

  const queryCategory =
    searchParams.get("category") || "";

  /* ========================================================
     RESOLVE COLLECTION LABEL
  ======================================================== */

  const currentCollection = collections.find(
    (collection) =>
      `${ROUTE_PREFIX}${collection.path}` ===
      normalizedPath,
  );

  let currentTitle =
    currentCollection?.title ||
    collectionRouteLabels[collectionSegment] ||
    "Collection";

  /* Support legacy collection routes */

  if (
    collectionSegment === "collections" &&
    routeSlug
  ) {
    const legacyTitle =
      collectionRouteLabels[routeSlug];

    if (legacyTitle) {
      currentTitle = legacyTitle;
    }
  }

  /* ========================================================
     RESOLVE EXISTING CATEGORY ROUTES
  ======================================================== */

  const legacyPathLabel =
    legacyCategoryLabels[collectionSegment]?.[
      normalizeCategory(routeSlug)
    ];

  if (legacyPathLabel) {
    currentTitle = legacyPathLabel;
  }

  /* ========================================================
     RESOLVE DYNAMIC ADMIN CATEGORY LABEL

     Supports category IDs and category names in the URL.
  ======================================================== */

  if (
    queryCategory &&
    queryCategory.toLowerCase() !== "all"
  ) {
    const matchingCategory =
      registeredCategories.find((category) => {
        const sameCollection =
          normalizeCategory(category.collection) ===
          normalizeCategory(collectionSegment);

        const sameIdentifier =
          category.id.toLowerCase() ===
            queryCategory.toLowerCase() ||
          normalizeCategory(category.name) ===
            normalizeCategory(queryCategory);

        return (
          category.active &&
          sameCollection &&
          sameIdentifier
        );
      });

    if (matchingCategory) {
      currentTitle = matchingCategory.name;
    } else {
      const legacyQueryLabel =
        legacyCategoryLabels[collectionSegment]?.[
          normalizeCategory(queryCategory)
        ];

      if (legacyQueryLabel) {
        currentTitle = legacyQueryLabel;
      }
    }
  }

  /* ========================================================
     SCROLL TO TOP WHEN NAVIGATING BETWEEN ROUTES
  ======================================================== */

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "auto",
    });
  }, [pathname]);

  return (
    <div
      lang="en"
      className="
        mc-theme mc-detail
        min-h-[70vh]
        bg-[#F8F0E6]
        text-[#28190F]
      "
    >
      <CollectionStyles />

      {/* Back to Collections navigation */}

      <nav
        aria-label="Collection navigation"
        className="
          border-b border-[#D8C9B7]
          bg-[#F8F0E6]
        "
      >
        <div
          className="
            mx-auto flex max-w-360
            items-center justify-between
            gap-4 px-5 py-4
            sm:px-10 sm:py-[18px]
          "
        >
          {/* Back button */}

          <Link
            to={COLLECTIONS_PATH}
            className={`
              group inline-flex items-center gap-2
              font-serif text-sm
              text-[#49301F]!
              transition-colors duration-300
              hover:text-[#87623E]!

              ${focusClass}
            `}
          >
            <ArrowLeft
              size={19}
              strokeWidth={1.4}
              aria-hidden="true"
              className="
                transition-transform duration-300
                motion-safe:group-hover:-translate-x-1
              "
            />

            Back to Collections
          </Link>

          {/* Dynamic collection breadcrumb */}

          <span
            className="
              hidden text-right
              font-serif text-[13px]
              text-[#604531]!
              md:block
            "
          >
            Collections / {currentTitle}
          </span>
        </div>
      </nav>

      {/* Individual collection route content */}

      {children ?? <Outlet />}
    </div>
  );
}

/* ==========================================================
   MAIN COLLECTIONS PAGE
========================================================== */

export default function CollectionsPage() {
  const reduceMotion = useReducedMotion();

  const { hash } = useLocation();

  const [failedHeroSource, setFailedHeroSource] =
    useState<string | null>(null);

  const heroImage =
    COLLECTION_IMAGES.hero;

  const heroUnavailable =
    !heroImage ||
    failedHeroSource === heroImage;

  /* ========================================================
     PRESERVE LEGACY ANARKALI ANCHOR LINKS

     /en/collections#anarkali
  ======================================================== */

  useEffect(() => {
    if (hash === "#anarkali") {
      document
        .getElementById("anarkali")
        ?.scrollIntoView({
          behavior: "auto",
          block: "start",
        });

      return;
    }

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "auto",
    });
  }, [hash]);

  /* ========================================================
     RENDER MAIN COLLECTIONS PAGE
  ======================================================== */

  return (
    <main
      lang="en"
      className="
        mc-theme mc-collections-page
        min-h-screen overflow-hidden
        bg-[#F8F0E6]
        text-[#28190F]
      "
    >
      <CollectionStyles />

      {/* ====================================================
          COLLECTIONS HERO SECTION
      ===================================================== */}

      <section
        className="
          relative isolate flex
          min-h-87.5 items-center
          overflow-hidden
          bg-[#28190F]
          md:min-h-107.5
        "
      >
        {/* PNG hero background with fade animation */}

        {!heroUnavailable && (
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
            onError={() => {
              setFailedHeroSource(heroImage);
            }}
            className="
              pointer-events-none
              absolute inset-0 -z-20
              h-full w-full
              object-cover object-[center_45%]
            "
          />
        )}

        {/* Chocolate brown gradient overlay */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute inset-0 -z-10
          "
          style={{
            background:
              "linear-gradient(90deg, rgba(40,25,15,0.94) 0%, rgba(40,25,15,0.68) 30%, rgba(40,25,15,0.18) 65%, rgba(40,25,15,0.06) 100%)",
          }}
        />

        {/* Hero content */}

        <motion.div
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
          className="
            mx-auto w-full max-w-360
            px-6 py-9
            sm:px-10
            md:px-16 md:py-12
          "
        >
          <h1
            className="
              font-display
              text-[clamp(42px,5vw,66px)]
              font-normal leading-[1.08]
              text-[#FCF7F0]!
            "
          >
            Collections
          </h1>

          <p
            className="
              mt-[18px] max-w-105
              font-serif text-[17px]
              leading-relaxed
              text-[#FCF7F0]!
              md:text-xl
            "
          >
            A curated world of bridal, occasion
            and timeless pieces.
          </p>

          <div className="mt-6">
            <AppointmentLink light />
          </div>
        </motion.div>
      </section>

      {/* ====================================================
          EXPLORE OUR COLLECTIONS

          Uses separate collection covers.
          Individual product images are not used.
      ===================================================== */}

      <section
        aria-label="Explore our collections"
        className="
          mx-auto max-w-[1260px]
          px-4 pb-9 pt-7
          sm:px-5
          md:px-10 md:pb-[42px] md:pt-9
        "
      >
        <motion.h2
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
            amount: 0.2,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.55,
          }}
          className="
            mb-7 text-center
            font-display
            text-[clamp(32px,4vw,46px)]
            font-normal leading-[1.15]
            text-[#28190F]!
          "
        >
          Explore Our Collections
        </motion.h2>

        {/* Six collection cards */}

        <div
          className="
            grid grid-cols-2
            items-start
            gap-x-3 gap-y-6
            sm:gap-x-4
            md:grid-cols-3
            md:gap-x-6 md:gap-y-7
          "
        >
          {collections.map((collection, index) => (
            <CollectionCard
              key={collection.id}
              collection={collection}
              index={index}
            />
          ))}
        </div>
      </section>

      {/* ====================================================
          ANARKALI FEATURE BANNER

          Uses a dedicated editorial image.
          Image and content have equal desktop heights.
      ===================================================== */}

      <motion.section
        id="anarkali"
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
          amount: 0.12,
        }}
        transition={{
          duration: reduceMotion ? 0 : 0.6,
        }}
        className="
          mx-auto max-w-[1260px]
          scroll-mt-27.5
          px-5 md:px-10
        "
      >
        <div
          className="
            grid items-stretch
            overflow-hidden
            border border-[#D8C9B7]
            bg-[#E8DACB]
            md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]
          "
        >
          {/* Dedicated Anarkali editorial image */}

          <CollectionImage
            key={COLLECTION_IMAGES.anarkaliFeature}
            src={COLLECTION_IMAGES.anarkaliFeature}
            alt="The Muhurtham Anarkali Collection"
            position="center 40%"
            feature
          />

          {/* Editorial content */}

          <div
            className="
              flex min-w-0 flex-col
              items-start justify-center
              px-6 py-7
              sm:px-8
              lg:px-12 lg:py-9
            "
          >
            <h2
              className="
                font-display
                text-[clamp(32px,4vw,46px)]
                font-normal leading-[1.1]
                text-[#28190F]!
              "
            >
              The Anarkali Collection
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
                mt-4 max-w-lg
                font-serif text-lg italic
                leading-relaxed
                text-[#604531]!
                sm:text-[23px]
              "
            >
              Graceful silhouettes. Timeless elegance.
            </p>

            <div className="mt-6">
              <CollectionButton
                to={ANARKALI_PATH}
                variant="outline"
              >
                Explore Anarkali Collection
              </CollectionButton>
            </div>
          </div>
        </div>
      </motion.section>

      {/* ====================================================
          FINAL APPOINTMENT SECTION
      ===================================================== */}

      <section
        className="
          bg-[#F8F0E6]
          px-5 pb-11 pt-10
          text-center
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
            amount: 0.2,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.6,
          }}
          className="mx-auto max-w-3xl"
        >
          <h2
            className="
              mb-5 font-display
              text-[clamp(26px,3vw,36px)]
              font-normal leading-tight
              text-[#28190F]!
            "
          >
            Discover the collections in person.
          </h2>

          <AppointmentLink />
        </motion.div>
      </section>

      {/* Global Header and Footer are rendered by App.tsx. */}
    </main>
  );
}