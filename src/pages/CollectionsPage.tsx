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

/* =========================================================
   ROUTES
========================================================= */

const ROUTE_PREFIX = "/en";

const COLLECTIONS_PATH =
  `${ROUTE_PREFIX}/collections`;

const APPOINTMENT_PATH =
  `${ROUTE_PREFIX}/appointment`;

const ANARKALI_PATH =
  `${ROUTE_PREFIX}/anarkalis`;

/* =========================================================
   COLLECTION IMAGE CONFIGURATION

   These images are exclusively used on the Collections page.

   They are independent from:

   - Individual product images
   - Product detail images
   - Admin-managed product images
   - Individual collection hero images
========================================================= */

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
    "/images//anarkali-cover.png",
};

/* =========================================================
   COLLECTION TYPES
========================================================= */

type Collection = {
  title: string;

  coverImage: string;

  path: string;

  position?: string;
};

/* =========================================================
   COLLECTION DATA
========================================================= */

const collections: Collection[] = [
  {
    title: "Bridal Lehengas",

    coverImage: COLLECTION_IMAGES.bridalLehengas,

    path: "/lehengas/bridal",

    position: "center 35%",
  },

  {
    title: "Guest Lehengas",

    coverImage: COLLECTION_IMAGES.guestLehengas,

    path: "/lehengas/occasion",

    position: "center 35%",
  },

  {
    title: "Partywear Sarees",

    coverImage: COLLECTION_IMAGES.partywearSarees,

    path: "/sarees/occasion",

    position: "center 35%",
  },

  {
    title: "Sherwanis",

    coverImage: COLLECTION_IMAGES.sherwanis,

    path: "/sherwanis",

    position: "center 30%",
  },

  {
    title: "Anarkali Collection",

    coverImage: COLLECTION_IMAGES.anarkali,

    path: "/anarkalis",

    position: "center 35%",
  },

  {
    title: "Jewellery",

    coverImage: COLLECTION_IMAGES.jewellery,

    path: "/jewellery",

    position: "center",
  },
];

/* =========================================================
   COLLECTION ROUTE LABELS
========================================================= */

const collectionRouteLabels: Record<
  string,
  string
> = {
  lehengas: "Lehengas",

  sarees: "Sarees",

  sherwanis: "Sherwanis",

  anarkalis: "Anarkali Collection",

  jewellery: "Jewellery",

  collections: "Collection",
};

/* =========================================================
   SHARED COLLECTION THEME

   Uses the global MUHURTHAM colour palette from index.css.

   Champagne Ivory : #FAF2EA
   Warm Porcelain  : #FFF7EF
   Soft Champagne  : #F3E8DC
   Warm Sand       : #E8DACC
   Champagne Gold  : #B79561
   Warm Brown      : #503322
   Deep Chocolate  : #2D1B11
========================================================= */

const collectionTheme = `
  .mc-collections-page,
  .mc-detail {
    --mc-ivory: var(--muh-ivory, #FAF2EA);
    --mc-porcelain: var(--muh-white, #FFF7EF);
    --mc-brown: var(--muh-ink, #241810);
    --mc-chocolate: var(--muh-brown, #503322);
    --mc-deep-chocolate: var(--muh-brown-deep, #2D1B11);
    --mc-gold: var(--muh-gold-light, #D6B88E);
    --mc-dark-gold: var(--muh-gold, #B79561);
    --mc-antique-gold: var(--muh-gold-dark, #947044);
    --mc-beige: var(--muh-beige, #E8DACC);
    --mc-border: var(--muh-border, #D7C6B5);
    --mc-muted: var(--muh-muted, #705A49);

    background-color: var(--mc-ivory);
    color: var(--mc-brown);
  }

  /* =====================================================
     HERO SECTION
  ===================================================== */

  .mc-hero {
    position: relative;
    isolation: isolate;

    display: flex;
    align-items: center;

    min-height: 430px;

    overflow: hidden;

    background-color: var(--mc-deep-chocolate);
  }

  .mc-hero-image {
    position: absolute;
    inset: 0;

    width: 100%;
    height: 100%;

    object-fit: cover;
    object-position: center 45%;

    z-index: -2;
  }

  .mc-hero-overlay {
    position: absolute;
    inset: 0;

    z-index: -1;

    background: linear-gradient(
      90deg,
      rgba(45, 27, 17, 0.94) 0%,
      rgba(45, 27, 17, 0.68) 30%,
      rgba(45, 27, 17, 0.18) 65%,
      transparent 100%
    );
  }

  .mc-hero-content {
    width: 100%;
    max-width: 1440px;

    margin: auto;
    padding: 48px 64px;
  }

  .mc-hero-title {
    margin: 0;

    font-size: clamp(42px, 5vw, 66px);
    font-weight: 400;
    line-height: 1.08;

    color: var(--mc-porcelain);
  }

  .mc-hero-description {
    max-width: 420px;

    margin-top: 18px;

    font-size: 20px;
    line-height: 1.6;

    color: var(--mc-porcelain);
  }

  /* =====================================================
     SILK RIBBON BUTTON
  ===================================================== */

  .mc-button {
    position: relative;
    isolation: isolate;

    display: inline-flex;
    align-items: center;
    justify-content: center;

    gap: 12px;

    min-height: 48px;

    padding: 13px 28px;

    overflow: hidden;

    border: 1px solid var(--mc-deep-chocolate);

    background-color: var(--mc-deep-chocolate);

    color: var(--mc-porcelain);

    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    text-decoration: none;

    transition:
      color 0.4s ease,
      border-color 0.4s ease;
  }

  .mc-button-light {
    background-color: var(--mc-ivory);

    border-color: var(--mc-ivory);

    color: var(--mc-brown);
  }

  .mc-button-outline {
    background-color: transparent;

    border-color: var(--mc-chocolate);

    color: var(--mc-chocolate);
  }

  /* Gold ribbon animation */

  .mc-button::before {
    position: absolute;
    inset: 0;

    content: "";

    z-index: -2;

    background-color: var(--mc-gold);

    transform: scaleX(0);
    transform-origin: left;

    transition: transform 0.5s ease;
  }

  /* Silk reflection animation */

  .mc-button::after {
    position: absolute;

    inset-block: 0;
    left: 0;

    width: 35%;

    content: "";

    z-index: -1;

    background: rgba(255, 247, 239, 0.25);

    transform: translateX(-200%) skewX(-20deg);

    transition: transform 0.7s ease;
  }

  .mc-button:hover::before,
  .mc-button:focus-visible::before {
    transform: scaleX(1);
  }

  .mc-button:hover::after {
    transform: translateX(400%) skewX(-20deg);
  }

  .mc-button:hover,
  .mc-button:focus-visible {
    color: var(--mc-brown);

    border-color: var(--mc-dark-gold);
  }

  .mc-button svg {
    flex-shrink: 0;

    transition: transform 0.3s ease;
  }

  .mc-button:hover svg,
  .mc-button:focus-visible svg {
    transform: translate(3px, -3px);
  }

  /* =====================================================
     COLLECTION GRID SECTION
  ===================================================== */

  .mc-collection-section {
    max-width: 1260px;

    margin: 0 auto;

    padding: 36px 40px 42px;

    background-color: var(--mc-ivory);
  }

  .mc-section-title {
    margin: 0 0 30px;

    font-size: clamp(32px, 4vw, 46px);
    font-weight: 400;
    line-height: 1.15;

    text-align: center;

    color: var(--mc-brown);
  }

  .mc-collection-grid {
    display: grid;

    grid-template-columns:
      repeat(3, minmax(0, 1fr));

    align-items: start;

    gap: 28px 24px;
  }

  /* =====================================================
     COLLECTION CARDS
  ===================================================== */

  .mc-collections-page .mc-card {
    min-width: 0;

    text-align: center;
  }

  .mc-card-link {
    display: block;

    text-decoration: none;

    color: var(--mc-brown);
  }

  /* Collection cover image container */

  .mc-card-image {
    position: relative;

    width: 100%;

    aspect-ratio: 11 / 10;

    overflow: hidden;

    background-color: var(--mc-beige);
  }

  /* Dedicated collection cover images */

  .mc-card-image img {
    position: absolute;
    inset: 0;

    width: 100%;
    height: 100%;

    object-fit: cover;

    transition:
      transform 0.7s ease;
  }

  .mc-card-link:hover img,
  .mc-card-link:focus-visible img {
    transform: scale(1.045);
  }

  /* Collection title */

  .mc-card-title {
    margin: 10px 0 0;

    font-size: clamp(18px, 2vw, 25px);
    font-weight: 500;
    line-height: 1.25;

    color: var(--mc-brown);
  }

  .mc-card-title span {
    position: relative;

    display: inline-block;

    padding-bottom: 5px;
  }

  /* Animated gold underline */

  .mc-card-title span::after {
    position: absolute;

    bottom: 0;
    left: 0;

    width: 100%;
    height: 1px;

    content: "";

    background-color: var(--mc-dark-gold);

    transform: scaleX(0);

    transform-origin: left;

    transition: transform 0.35s ease;
  }

  .mc-card-link:hover .mc-card-title span::after,
  .mc-card-link:focus-visible .mc-card-title span::after {
    transform: scaleX(1);
  }

  /* =====================================================
     COLLECTION IMAGE FALLBACK

     Does not use individual product images as fallback.
  ===================================================== */

  .mc-image-fallback {
    position: absolute;
    inset: 0;

    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;

    padding: 16px;

    text-align: center;

    background-color: var(--mc-beige);

    color: var(--mc-antique-gold);
  }

  .mc-fallback-brand {
    font-family: "Cinzel", Georgia, serif;

    font-size: clamp(13px, 1.6vw, 20px);

    letter-spacing: 0.12em;

    line-height: 1.2;
  }

  .mc-fallback-script {
    margin-top: 4px;

    font-family:
      "Bickham Script Pro",
      "Pinyon Script",
      cursive;

    font-size: clamp(24px, 3vw, 34px);

    line-height: 1.2;
  }

  .mc-fallback-label {
    margin-top: 16px;

    font-size: 12px;

    font-style: italic;

    color: var(--mc-muted);
  }

  /* =====================================================
     ANARKALI FEATURE BANNER

     Uses its own dedicated feature image.
  ===================================================== */

  .mc-feature {
    width: calc(100% - 80px);

    max-width: 1180px;

    margin: 0 auto;

    overflow: hidden;

    background-color: var(--mc-beige);

    scroll-margin-top: 110px;
  }

  .mc-feature-grid {
    display: grid;

    grid-template-columns:
      minmax(0, 1.1fr) minmax(0, 0.9fr);

    align-items: stretch;
  }

  .mc-feature-image {
    position: relative;

    min-height: 310px;

    overflow: hidden;

    background-color: var(--mc-beige);
  }

  .mc-feature-image img {
    position: absolute;
    inset: 0;

    width: 100%;
    height: 100%;

    object-fit: cover;
  }

  .mc-feature-content {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;

    padding: 36px 48px;
  }

  .mc-feature-title {
    margin: 0;

    font-size: clamp(32px, 4vw, 46px);

    font-weight: 400;

    line-height: 1.1;

    color: var(--mc-brown);
  }

  .mc-feature-description {
    margin-top: 12px;

    font-size: 23px;

    font-style: italic;

    color: var(--mc-chocolate);
  }

  /* =====================================================
     FINAL APPOINTMENT SECTION
  ===================================================== */

  .mc-appointment-section {
    padding: 30px 20px 44px;

    text-align: center;

    background-color: var(--mc-ivory);
  }

  .mc-appointment-title {
    margin: 0 0 20px;

    font-size: clamp(26px, 3vw, 36px);

    color: var(--mc-brown);
  }

  /* =====================================================
     INDIVIDUAL COLLECTION PAGE LAYOUT
  ===================================================== */

  .mc-detail {
    min-height: 70vh;
  }

  /* Compatibility with existing legacy collection pages */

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

  /* Correct text contrast on dark sections */

  .mc-detail .bg-ink .luxury-heading,
  .mc-detail .bg-ink .text-ink,
  .mc-detail .bg-ink .text-white {
    color: var(--mc-porcelain);
  }

  .mc-detail .bg-ink .text-brown {
    color: var(--mc-gold);
  }

  /* =====================================================
     BACK TO COLLECTIONS
  ===================================================== */

  .mc-back-bar {
    background-color: var(--mc-ivory);

    border-bottom: 1px solid var(--mc-border);
  }

  .mc-back-container {
    display: flex;
    align-items: center;
    justify-content: space-between;

    gap: 16px;

    max-width: 1440px;

    margin: 0 auto;

    padding: 18px 40px;
  }

  .mc-back-link {
    display: inline-flex;

    align-items: center;

    gap: 9px;

    color: var(--mc-chocolate);

    text-decoration: none;

    font-size: 14px;

    transition: color 0.25s ease;
  }

  .mc-back-link svg {
    transition: transform 0.3s ease;
  }

  .mc-back-link:hover {
    color: var(--mc-antique-gold);
  }

  .mc-back-link:hover svg {
    transform: translateX(-5px);
  }

  .mc-breadcrumb {
    font-size: 13px;

    color: var(--mc-muted);
  }

  /* =====================================================
     KEYBOARD ACCESSIBILITY
  ===================================================== */

  .mc-collections-page a:focus-visible,
  .mc-detail a:focus-visible {
    outline: 2px solid var(--mc-dark-gold);

    outline-offset: 4px;
  }

  /* =====================================================
     TABLET AND MOBILE
  ===================================================== */

  @media (max-width: 767px) {
    .mc-hero {
      min-height: 350px;
    }

    .mc-hero-content {
      padding: 35px 24px;
    }

    .mc-hero-description {
      max-width: 290px;

      font-size: 17px;
    }

    .mc-hero-overlay {
      background: linear-gradient(
        90deg,
        rgba(45, 27, 17, 0.92) 0%,
        rgba(45, 27, 17, 0.52) 65%,
        rgba(45, 27, 17, 0.18) 100%
      );
    }

    .mc-collection-section {
      padding: 28px 20px 34px;
    }

    .mc-collection-grid {
      grid-template-columns:
        repeat(2, minmax(0, 1fr));

      gap: 24px 14px;
    }

    .mc-feature {
      width: calc(100% - 40px);
    }

    .mc-feature-grid {
      grid-template-columns: 1fr;
    }

    .mc-feature-image {
      min-height: 240px;
    }

    .mc-feature-content {
      padding: 28px 24px;
    }

    .mc-feature-description {
      font-size: 20px;
    }

    .mc-back-container {
      padding: 15px 20px;
    }

    .mc-breadcrumb {
      display: none;
    }

    .mc-button {
      padding: 13px 20px;

      letter-spacing: 0.1em;
    }
  }

  /* Small mobile devices */

  @media (max-width: 380px) {
    .mc-collection-section {
      padding-left: 14px;
      padding-right: 14px;
    }

    .mc-collection-grid {
      gap: 20px 10px;
    }

    .mc-card-title {
      font-size: 17px;
    }

    .mc-feature-content {
      padding: 24px 18px;
    }
  }

  /* =====================================================
     REDUCED MOTION
  ===================================================== */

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

    .mc-card-link:hover img,
    .mc-card-link:focus-visible img,
    .mc-button:hover svg,
    .mc-back-link:hover svg {
      transform: none;
    }

    .mc-button::after {
      display: none;
    }
  }
`;

/* =========================================================
   COLLECTION STYLES
========================================================= */

function CollectionStyles() {
  return (
    <style>{collectionTheme}</style>
  );
}

/* =========================================================
   APPOINTMENT LINK
========================================================= */

function AppointmentLink({
  light = false,
}: {
  light?: boolean;
}) {
  return (
    <Link
      to={APPOINTMENT_PATH}
      className={`
        mc-button

        ${light ? "mc-button-light" : ""}
      `}
    >
      <span>Book an Appointment</span>

      <ArrowUpRight
        size={14}
        strokeWidth={1.5}
        aria-hidden="true"
      />
    </Link>
  );
}

/* =========================================================
   COLLECTION COVER IMAGE COMPONENT
========================================================= */

type CollectionImageProps = {
  src: string;

  alt: string;

  position?: string;

  feature?: boolean;

  eager?: boolean;
};

function CollectionImage({
  src,
  alt,
  position = "center",
  feature = false,
  eager = false,
}: CollectionImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={
        feature
          ? "mc-feature-image"
          : "mc-card-image"
      }
    >
      {failed ? (
        <div
          className="mc-image-fallback"
          role="img"
          aria-label={`${alt}: image unavailable`}
        >
          <span className="mc-fallback-brand">
            MUHURTHAM
          </span>

          <span className="mc-fallback-script">
            Collection
          </span>

          <span className="mc-fallback-label">
            Image unavailable
          </span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          style={{
            objectPosition: position,
          }}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

/* =========================================================
   COLLECTION CARD
========================================================= */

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
      className="mc-card"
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
    >
      <Link
        to={`${ROUTE_PREFIX}${collection.path}`}
        className="mc-card-link"
      >
        {/* Dedicated collection cover image */}

        <CollectionImage
          key={collection.coverImage}
          src={collection.coverImage}
          alt={collection.title}
          position={collection.position}
          eager={index < 3}
        />

        {/* Collection name */}

        <h3 className="mc-card-title font-display">
          <span>{collection.title}</span>
        </h3>
      </Link>
    </motion.article>
  );
}

/* =========================================================
   COLLECTION DETAIL LAYOUT

   Preserves the existing shared collection layout
   and Back to Collections navigation.
========================================================= */

type CollectionDetailLayoutProps = {
  children?: ReactNode;
};

export function CollectionDetailLayout({
  children,
}: CollectionDetailLayoutProps) {
  const { pathname } = useLocation();

  const normalizedPath =
    pathname.replace(/\/+$/, "");

  const pathParts =
    normalizedPath.split("/").filter(Boolean);

  const collectionSegment =
    pathParts[1] || "";

  const routeSlug =
    pathParts[2];

  /* =======================================================
     BREADCRUMB RESOLUTION
  ======================================================= */

  const currentCollection = collections.find(
    (collection) =>
      `${ROUTE_PREFIX}${collection.path}` ===
      normalizedPath,
  );

  let currentTitle =
    currentCollection?.title;

  if (!currentTitle) {
    if (
      collectionSegment === "collections" &&
      routeSlug
    ) {
      currentTitle =
        collectionRouteLabels[routeSlug];
    }

    currentTitle =
      currentTitle ||
      collectionRouteLabels[collectionSegment] ||
      "Collection";
  }

  /* Saree category pages */

  if (
    collectionSegment === "sarees" &&
    routeSlug === "bridal"
  ) {
    currentTitle = "Bridal Sarees";
  }

  /* Sherwani category pages */

  if (
    collectionSegment === "sherwanis" &&
    routeSlug === "groom"
  ) {
    currentTitle = "Groom Sherwanis";
  }

  if (
    collectionSegment === "sherwanis" &&
    routeSlug === "occasion"
  ) {
    currentTitle = "Occasion Sherwanis";
  }

  /* Scroll to top when route changes */

  useEffect(() => {
    window.scrollTo({
      top: 0,

      left: 0,

      behavior: "auto",
    });
  }, [pathname]);

  return (
    <div
      className="mc-theme mc-detail"
      lang="en"
    >
      <CollectionStyles />

      {/* Back to Collections navigation */}

      <nav
        className="mc-back-bar"
        aria-label="Collection navigation"
      >
        <div className="mc-back-container">
          <Link
            to={COLLECTIONS_PATH}
            className="mc-back-link font-serif"
          >
            <ArrowLeft
              size={19}
              strokeWidth={1.4}
              aria-hidden="true"
            />

            Back to Collections
          </Link>

          <span className="mc-breadcrumb font-serif">
            Collections / {currentTitle}
          </span>
        </div>
      </nav>

      {/* Collection route content */}

      {children ?? <Outlet />}
    </div>
  );
}

/* =========================================================
   MAIN COLLECTIONS PAGE
========================================================= */

export default function CollectionsPage() {
  const reduceMotion = useReducedMotion();

  const { hash } = useLocation();

  const [heroFailed, setHeroFailed] =
    useState(false);

  /* =======================================================
     PRESERVE LEGACY ANARKALI ANCHOR LINKS
  ======================================================= */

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

  return (
    <main
      lang="en"
      className="
        mc-theme
        mc-collections-page
        overflow-hidden
      "
    >
      <CollectionStyles />

      {/* =================================================
          COLLECTIONS HERO SECTION
      ================================================= */}

      <section className="mc-hero">
        {!heroFailed && (
          <img
            src={COLLECTION_IMAGES.hero}
            alt=""
            aria-hidden="true"
            loading="eager"
            fetchPriority="high"
            decoding="async"
            className="mc-hero-image"
            onError={() => setHeroFailed(true)}
          />
        )}

        {/* Chocolate gradient overlay */}

        <div
          className="mc-hero-overlay"
          aria-hidden="true"
        />

        {/* Hero content */}

        <motion.div
          className="mc-hero-content"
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
            duration: reduceMotion
              ? 0
              : 0.65,
          }}
        >
          <h1 className="mc-hero-title font-display">
            Collections
          </h1>

          <p className="mc-hero-description font-serif">
            A curated world of bridal, occasion
            and timeless pieces.
          </p>

          <div className="mt-6">
            <AppointmentLink light />
          </div>
        </motion.div>
      </section>

      {/* =================================================
          EXPLORE OUR COLLECTIONS

          Every collection has its own dedicated cover image.
          No individual product images are used.
      ================================================= */}

      <section className="mc-collection-section">
        <h2 className="mc-section-title font-display">
          Explore Our Collections
        </h2>

        <div className="mc-collection-grid">
          {collections.map((collection, index) => (
            <CollectionCard
              key={collection.title}
              collection={collection}
              index={index}
            />
          ))}
        </div>
      </section>

      {/* =================================================
          ANARKALI FEATURE BANNER

          Separate editorial photograph.
          No upcoming or coming-soon labels.
      ================================================= */}

      <motion.section
        id="anarkali"
        className="mc-feature"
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
          duration: reduceMotion
            ? 0
            : 0.6,
        }}
      >
        <div className="mc-feature-grid">

          {/* Dedicated feature image */}

          <CollectionImage
            key={COLLECTION_IMAGES.anarkaliFeature}
            src={COLLECTION_IMAGES.anarkaliFeature}
            alt="The Muhurtham Anarkali Collection"
            position="center 40%"
            feature
          />

          {/* Feature content */}

          <div className="mc-feature-content">
            <h2 className="mc-feature-title font-display">
              The Anarkali Collection
            </h2>

            <p className="mc-feature-description font-serif">
              A new line. Made to be loved.
            </p>

            <Link
              to={ANARKALI_PATH}
              className="
                mc-button
                mc-button-outline
                mt-6
              "
            >
              <span>
                Explore Anarkali Collection
              </span>

              <ArrowUpRight
                size={15}
                strokeWidth={1.4}
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </motion.section>

      {/* =================================================
          FINAL APPOINTMENT SECTION
      ================================================= */}

      <section className="mc-appointment-section">
        <h2 className="mc-appointment-title font-display">
          Discover the collections in person.
        </h2>

        <AppointmentLink />
      </section>

      {/* Global footer is rendered by App.tsx. */}
    </main>
  );
}