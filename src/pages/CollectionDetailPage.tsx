import {
  useRef,
  useState,
} from "react";

import type {
  ReactNode,
} from "react";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Diamond,
  Headphones,
  MessageCircle,
  Search,
  ShieldCheck,
  Sparkles,
  ImageOff,
  X,
} from "lucide-react";

import {
  Link,
  Navigate,
  useLocation,
  useParams,
} from "react-router-dom";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";

import {
  usePublishedProduct,
  getProductCollectionPath,
  getProductImages,
} from "../admin/services/productService";

import {
  collectionLabels,
  resolveCollection,
  type CollectionType,
} from "../data/collectionCatalog";

/* ==========================================================
   BRAND CONTACT INFORMATION
========================================================== */

const WHATSAPP_NUMBER = "41799303237";

const INSTAGRAM_URL =
  "https://www.instagram.com/muhurtham_lehenga/";

/* ==========================================================
   PRODUCT DETAIL TYPE
========================================================== */

type ProductDetail = {
  id: string;
  title: string;
  reference: string;
  category: string;
  collection: CollectionType;
  description: string;
  images: string[];
  color?: string;
};

/* ==========================================================
   SHARED STYLES
========================================================== */

const focusClass = `
  focus-visible:outline-2
  focus-visible:outline-offset-4
  focus-visible:outline-[#BD9866]
`;

const iconButtonClass = `
  inline-flex h-10 w-10 shrink-0
  items-center justify-center
  border border-[#D8C9B7]
  bg-[#FCF7F0]
  text-[#28190F]!
  transition-colors duration-300
  hover:border-[#BD9866]
  hover:bg-[#E8DACB]
  ${focusClass}
`;

const secondaryButtonClass = `
  inline-flex min-h-12.5
  items-center justify-center gap-3
  border border-[#49301F]
  px-5 py-3.5
  text-[11px] font-medium
  uppercase tracking-[0.12em]
  text-[#49301F]!
  transition-colors duration-300
  hover:bg-[#E8DACB]
  ${focusClass}
`;

/* ==========================================================
   APPOINTMENT BUTTON
   SILK RIBBON REVEAL ANIMATION
========================================================== */

type AppointmentButtonProps = {
  fullWidth?: boolean;
};

function AppointmentButton({
  fullWidth = false,
}: AppointmentButtonProps) {
  return (
    <Link
      to="/en/appointment"
      className={`
        group relative isolate inline-flex
        min-h-12.5 items-center
        justify-center gap-3
        overflow-hidden
        border border-[#49301F]
        bg-[#49301F]
        px-6 py-3.5
        text-[11px] font-medium
        uppercase tracking-[0.14em]
        text-[#FCF7F0]!
        transition-colors duration-500
        hover:text-[#28190F]!
        focus-visible:text-[#28190F]!
        ${focusClass}
        ${fullWidth ? "w-full" : ""}
      `}
    >
      {/* Gold ribbon reveal */}

      <span
        aria-hidden="true"
        className="
          pointer-events-none
          absolute inset-0 -z-10
          origin-left scale-x-0
          bg-[#D6B88E]
          transition-transform duration-500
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
          absolute inset-y-0 left-0
          -z-10 w-1/3
          translate-x-[-200%]
          skew-x-[-20deg]
          bg-white/20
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
          motion-safe:group-hover:-translate-y-0.5
          motion-safe:group-hover:translate-x-0.5
        "
      />
    </Link>
  );
}

/* ==========================================================
   PRODUCT IMAGE COMPONENT

   Displays only the image registered for this product.

   No unrelated product image is used as a fallback.
========================================================== */

type ProductImageProps = {
  src?: string;
  alt: string;
  className?: string;
  eager?: boolean;
};

function ProductImage({
  src,
  alt,
  className = "",
  eager = false,
}: ProductImageProps) {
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
          flex flex-col
          items-center justify-center
          gap-3 bg-[#E8DACB]
          px-4 text-center
          text-[#87623E]!
          ${className}
        `}
      >
        <ImageOff
          size={28}
          strokeWidth={1.2}
          aria-hidden="true"
        />

        <span className="text-xs">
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
      fetchPriority={eager ? "high" : "auto"}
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
   PRODUCT IMAGE GALLERY
========================================================== */

type ProductGalleryProps = {
  images: string[];
  title: string;
  collection: CollectionType;
};

function ProductGallery({
  images,
  title,
  collection,
}: ProductGalleryProps) {
  const [selected, setSelected] =
    useState(0);

  const [zoomed, setZoomed] =
    useState(false);

  const dialogRef =
    useRef<HTMLDialogElement>(null);

  const previewButtonRef =
    useRef<HTMLButtonElement>(null);

  const closeButtonRef =
    useRef<HTMLButtonElement>(null);

  const reduceMotion = useReducedMotion();

  const imageCount = images.length;

  const jewellery =
    collection === "jewellery";

  const selectedIndex =
    imageCount > 0
      ? Math.min(
          Math.max(selected, 0),
          imageCount - 1,
        )
      : 0;

  const currentImage =
    images[selectedIndex];

  /* ========================================================
     IMAGE NAVIGATION
  ======================================================== */

  function selectImage(index: number) {
    if (
      index < 0 ||
      index >= imageCount
    ) {
      return;
    }

    setSelected(index);
    setZoomed(false);
  }

  function nextImage() {
    if (imageCount < 2) return;

    setSelected(
      (selectedIndex + 1) % imageCount,
    );

    setZoomed(false);
  }

  function previousImage() {
    if (imageCount < 2) return;

    setSelected(
      (selectedIndex - 1 + imageCount) %
        imageCount,
    );

    setZoomed(false);
  }

  /* ========================================================
     FULL-SCREEN PREVIEW
  ======================================================== */

  function openPreview() {
    if (!currentImage) return;

    setZoomed(false);

    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();

      closeButtonRef.current?.focus();
    }
  }

  function closePreview() {
    dialogRef.current?.close();

    setZoomed(false);
  }

  /* ========================================================
     THUMBNAIL RENDERER
  ======================================================== */

  function renderThumbnails(mobile = false) {
    if (imageCount < 2) return null;

    return (
      <div
        aria-label="Product image thumbnails"
        className={
          mobile
            ? `
              mt-3 flex gap-2
              overflow-x-auto sm:hidden
              pb-1
            `
            : `
              hidden w-19 shrink-0
              flex-col gap-3 sm:flex
            `
        }
      >
        {images.map((image, index) => (
          <button
            key={`${index}-${image}`}
            type="button"
            aria-label={`View image ${index + 1}`}
            aria-pressed={
              selectedIndex === index
            }
            onClick={() =>
              selectImage(index)
            }
            className={`
              aspect-square shrink-0
              overflow-hidden border
              bg-[#E8DACB]
              transition-colors duration-300
              ${focusClass}

              ${mobile ? "w-16" : "w-full"}

              ${
                selectedIndex === index
                  ? "border-[#87623E] ring-1 ring-[#87623E]"
                  : "border-[#D8C9B7] hover:border-[#BD9866]"
              }
            `}
          >
            <ProductImage
              src={image}
              alt={`${title}, view ${index + 1}`}
              className="
                h-full w-full
                object-contain object-center
              "
            />
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="min-w-0">

      {/* ==================================================
          MAIN GALLERY
      =================================================== */}

      <div className="flex flex-col gap-3 sm:flex-row">

        {/* Desktop thumbnails */}

        {renderThumbnails()}

        {/* Main product image */}

        <div className="min-w-0 flex-1">
          <div
            className={`
              relative overflow-hidden
              border border-[#D8C9B7]
              bg-[#E8DACB]

              ${
                jewellery
                  ? "aspect-3/2"
                  : "aspect-4/5"
              }
            `}
          >
            <AnimatePresence
              mode="wait"
              initial={false}
            >
              <motion.div
                key={
                  currentImage ||
                  "image-unavailable"
                }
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
                  duration: reduceMotion
                    ? 0
                    : 0.25,
                }}
                className="absolute inset-0"
              >
                <ProductImage
                  src={currentImage}
                  alt={title}
                  eager
                  className="
                    h-full w-full
                    object-contain object-center
                  "
                />
              </motion.div>
            </AnimatePresence>

            {/* Full-screen preview button */}

            {currentImage && (
              <button
                ref={previewButtonRef}
                type="button"
                aria-label="Open full image preview"
                onClick={openPreview}
                className={`
                  absolute right-3 top-3
                  ${iconButtonClass}
                `}
              >
                <Search
                  size={18}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </button>
            )}

            {/* Gallery navigation buttons */}

            {imageCount > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={previousImage}
                  className={`
                    absolute left-3 top-1/2
                    -translate-y-1/2
                    ${iconButtonClass}
                  `}
                >
                  <ChevronLeft
                    size={20}
                    aria-hidden="true"
                  />
                </button>

                <button
                  type="button"
                  aria-label="Next image"
                  onClick={nextImage}
                  className={`
                    absolute right-3 top-1/2
                    -translate-y-1/2
                    ${iconButtonClass}
                  `}
                >
                  <ChevronRight
                    size={20}
                    aria-hidden="true"
                  />
                </button>

                <span
                  aria-live="polite"
                  className="
                    absolute bottom-4 left-1/2
                    -translate-x-1/2
                    bg-[#28190F]/75
                    px-3 py-1.5
                    text-xs text-[#FCF7F0]!
                  "
                >
                  {selectedIndex + 1}
                  {" / "}
                  {imageCount}
                </span>
              </>
            )}
          </div>

          {/* Mobile thumbnails */}

          {renderThumbnails(true)}
        </div>
      </div>

      {/* ==================================================
          FULL-SCREEN IMAGE PREVIEW
      =================================================== */}

      <dialog
        ref={dialogRef}
        aria-label={`${title} image preview`}
        onClose={() => {
          setZoomed(false);

          previewButtonRef.current?.focus();
        }}
        onClick={(event) => {
          if (
            event.target ===
            event.currentTarget
          ) {
            closePreview();
          }
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") {
            event.preventDefault();

            nextImage();
          }

          if (event.key === "ArrowLeft") {
            event.preventDefault();

            previousImage();
          }
        }}
        className="
          fixed inset-0 m-auto
          h-[94dvh] max-h-none
          w-[95vw] max-w-none
          overflow-hidden border-0
          bg-[#28190F]
          text-[#FCF7F0]
          backdrop:bg-black/80
        "
      >
        <div className="flex h-full flex-col">

          {/* Preview header */}

          <header
            className="
              flex shrink-0 items-center
              justify-between gap-4
              border-b border-[#BD9866]/25
              px-4 py-3 sm:px-6
            "
          >
            <h2
              className="
                min-w-0 font-display
                text-xl
                text-[#FCF7F0]!
                sm:text-2xl
              "
            >
              {title}
            </h2>

            <button
              ref={closeButtonRef}
              type="button"
              aria-label="Close image preview"
              onClick={closePreview}
              className={iconButtonClass}
            >
              <X
                size={20}
                aria-hidden="true"
              />
            </button>
          </header>

          {/* Zoomable preview image */}

          <div
            className="
              relative min-h-0 flex-1
              overflow-auto
              bg-[#21140D]
            "
          >
            <button
              type="button"
              aria-label={
                zoomed
                  ? "Zoom out"
                  : "Zoom in"
              }
              aria-pressed={zoomed}
              disabled={!currentImage}
              onClick={() =>
                setZoomed(
                  (current) => !current,
                )
              }
              className={`
                flex items-center
                justify-center
                ${focusClass}

                ${
                  zoomed
                    ? `
                      min-h-full w-[180%]
                      cursor-zoom-out
                    `
                    : `
                      h-full w-full
                      cursor-zoom-in
                    `
                }
              `}
            >
              <ProductImage
                src={currentImage}
                alt={title}
                eager
                className={`
                  block w-full
                  object-contain object-center

                  ${
                    zoomed
                      ? "h-auto"
                      : "h-full"
                  }
                `}
              />
            </button>
          </div>

          {/* Preview controls */}

          <footer
            className="
              flex shrink-0 flex-wrap
              items-center justify-center
              gap-4 border-t
              border-[#BD9866]/25
              p-4
            "
          >
            {imageCount > 1 && (
              <button
                type="button"
                aria-label="Previous image"
                onClick={previousImage}
                className={iconButtonClass}
              >
                <ChevronLeft
                  size={20}
                  aria-hidden="true"
                />
              </button>
            )}

            <span
              aria-live="polite"
              className="
                text-sm text-[#D6B88E]!
              "
            >
              {imageCount > 0
                ? `${selectedIndex + 1} / ${imageCount}`
                : "No images"}
            </span>

            {imageCount > 1 && (
              <button
                type="button"
                aria-label="Next image"
                onClick={nextImage}
                className={iconButtonClass}
              >
                <ChevronRight
                  size={20}
                  aria-hidden="true"
                />
              </button>
            )}

            {currentImage && (
              <button
                type="button"
                onClick={() =>
                  setZoomed(
                    (current) => !current,
                  )
                }
                className={`
                  inline-flex min-h-10
                  items-center gap-2
                  border border-[#BD9866]/50
                  px-4 text-xs
                  text-[#FCF7F0]!
                  hover:bg-[#49301F]
                  ${focusClass}
                `}
              >
                <Search
                  size={15}
                  strokeWidth={1.5}
                />

                {zoomed
                  ? "Zoom Out"
                  : "Zoom In"}
              </button>
            )}
          </footer>
        </div>
      </dialog>
    </div>
  );
}

/* ==========================================================
   INFORMATION ACCORDION
========================================================== */

type InformationAccordionProps = {
  title: string;
  icon: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
};

function InformationAccordion({
  title,
  icon,
  children,
  defaultOpen = false,
}: InformationAccordionProps) {
  const [open, setOpen] =
    useState(defaultOpen);

  return (
    <details
      open={open}
      onToggle={(event) => {
        setOpen(
          event.currentTarget.open,
        );
      }}
      className="
        group border-b
        border-[#D8C9B7]
      "
    >
      <summary
        className={`
          flex cursor-pointer
          list-none items-center
          justify-between gap-3
          py-5 text-sm
          text-[#28190F]!
          [&::-webkit-details-marker]:hidden
          ${focusClass}
        `}
      >
        <span
          className="
            flex items-center gap-3
          "
        >
          <span className="text-[#87623E]">
            {icon}
          </span>

          {title}
        </span>

        <ChevronDown
          size={17}
          strokeWidth={1.4}
          aria-hidden="true"
          className="
            shrink-0
            transition-transform
            duration-300
            group-open:rotate-180
          "
        />
      </summary>

      <div
        className="
          pb-5 text-sm
          leading-relaxed
          text-[#604531]!
        "
      >
        {children}
      </div>
    </details>
  );
}

/* ==========================================================
   PRODUCT NOT FOUND

   Displayed when:

   - Product has been deleted
   - Product is inactive
   - Product is out of stock
   - Product category is inactive
   - URL does not match a published product
========================================================== */

type ProductNotFoundProps = {
  collection: CollectionType;
};

function ProductNotFound({
  collection,
}: ProductNotFoundProps) {
  return (
    <main
      className="
        mc-theme flex min-h-[55vh]
        flex-col items-center
        justify-center
        bg-[#F8F0E6]
        px-6 py-16 text-center
      "
    >
      <Diamond
        size={38}
        strokeWidth={1}
        className="mb-5 text-[#BD9866]"
        aria-hidden="true"
      />

      <h1
        className="
          font-display
          text-[36px]
          text-[#28190F]!
          sm:text-[42px]
        "
      >
        Piece Not Found
      </h1>

      <p
        className="
          mt-4 max-w-md
          text-sm leading-relaxed
          text-[#604531]!
        "
      >
        The requested collection piece is
        currently unavailable. Please explore
        the other pieces in our collection.
      </p>

      <Link
        to={`/en/${collection}`}
        className={`
          mt-7 inline-flex
          items-center justify-center
          gap-3 border border-[#49301F]
          bg-[#49301F]
          px-6 py-4
          text-[11px] uppercase
          tracking-widest
          text-[#FCF7F0]!
          transition-colors duration-300
          hover:bg-[#87623E]
          ${focusClass}
        `}
      >
        <ArrowLeft
          size={17}
          strokeWidth={1.4}
          aria-hidden="true"
        />

        Back to {collectionLabels[collection]}
      </Link>
    </main>
  );
}

/* ==========================================================
   PRODUCT DETAIL CONTENT
========================================================== */

type ProductDetailContentProps = {
  detail: ProductDetail;
};

function ProductDetailContent({
  detail,
}: ProductDetailContentProps) {
  const reduceMotion = useReducedMotion();

  const jewellery =
    detail.collection === "jewellery";

  const collectionName =
    collectionLabels[detail.collection];

  /* ========================================================
     WHATSAPP PRODUCT ENQUIRY
  ======================================================== */

  const whatsappMessage =
    encodeURIComponent(
      `Hello Muhurtham Collection,

I am interested in "${detail.title}".

${detail.reference ? `Reference: ${detail.reference}` : ""}

Could you please provide more information about this piece and appointment availability?

Thank you.`,
    );

  const whatsappUrl =
    `https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMessage}`;

  /* ========================================================
     PRODUCT FEATURES
  ======================================================== */

  const features = jewellery
    ? [
        {
          title: "Personal Styling",
          description:
            "Discover pieces that complement your individual style.",
          icon: Diamond,
        },
        {
          title: "Showroom Experience",
          description:
            "Explore the collection in person.",
          icon: Sparkles,
        },
      ]
    : [
        {
          title: "Refined Selection",
          description:
            "Thoughtfully selected occasionwear and elegant silhouettes.",
          icon: Diamond,
        },
        {
          title: "Exquisite Craftsmanship",
          description:
            "Discover traditional detailing and timeless elegance.",
          icon: Sparkles,
        },
      ];

  return (
    <main
      className="
        mc-theme min-h-screen
        bg-[#F8F0E6]
        text-[#28190F]
      "
    >
      {/* ==================================================
          BACK NAVIGATION
      =================================================== */}

      <div
        className="
          mx-auto flex max-w-375
          flex-wrap items-center
          justify-between gap-4
          px-5 py-6
          sm:px-8 lg:px-12
        "
      >
        <Link
          to={`/en/${detail.collection}`}
          className={`
            group inline-flex
            items-center gap-2
            text-sm text-[#604531]!
            transition-colors
            hover:text-[#87623E]!
            ${focusClass}
          `}
        >
          <ArrowLeft
            size={17}
            strokeWidth={1.4}
            aria-hidden="true"
            className="
              transition-transform
              duration-300
              motion-safe:group-hover:-translate-x-1
            "
          />

          Back to {collectionName}
        </Link>

        {/* Breadcrumb */}

        <nav
          aria-label="Breadcrumb"
          className="
            flex flex-wrap items-center
            gap-2 text-xs
            text-[#604531]!
          "
        >
          <Link
            to="/en/collections"
            className="
              transition-colors
              hover:text-[#87623E]!
            "
          >
            Collections
          </Link>

          <span aria-hidden="true">
            /
          </span>

          <Link
            to={`/en/${detail.collection}`}
            className="
              transition-colors
              hover:text-[#87623E]!
            "
          >
            {collectionName}
          </Link>

          <span aria-hidden="true">
            /
          </span>

          <span
            aria-current="page"
            className="text-[#87623E]!"
          >
            {detail.title}
          </span>
        </nav>
      </div>

      {/* ==================================================
          PRODUCT GALLERY AND INFORMATION
      =================================================== */}

      <section
        className="
          mx-auto grid max-w-375
          items-start gap-8
          px-5 pb-12
          sm:px-8
          lg:grid-cols-[1.05fr_0.95fr]
          lg:gap-14 lg:px-12
        "
      >
        {/* Product gallery */}

        <motion.div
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
            duration: reduceMotion
              ? 0
              : 0.6,
          }}
          className="min-w-0"
        >
          <ProductGallery
            images={detail.images}
            title={detail.title}
            collection={detail.collection}
          />
        </motion.div>

        {/* Product information */}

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
            duration: reduceMotion
              ? 0
              : 0.6,
            delay: reduceMotion
              ? 0
              : 0.08,
          }}
          className="min-w-0"
        >
          {/* Category */}

          <p
            className="
              text-[11px]
              uppercase tracking-[0.2em]
              text-[#87623E]!
            "
          >
            {detail.category}
          </p>

          {/* Product name */}

          <h1
            className="
              mt-3 font-display
              text-[38px]
              leading-[1.1]
              wrap-break-word
              text-[#28190F]!
              sm:text-[44px]
              lg:text-[50px]
            "
          >
            {detail.title}
          </h1>

          {/* Product reference */}

          {detail.reference && (
            <p
              className="
                mt-3 text-xs
                text-[#806B58]!
              "
            >
              Ref. {detail.reference}
            </p>
          )}

          {/* Gold divider */}

          <div
            aria-hidden="true"
            className="
              my-5 h-px w-14
              bg-[#BD9866]
            "
          />

          {/* Product description */}

          <p
            className="
              max-w-xl
              whitespace-pre-line
              wrap-break-word
              font-display text-lg
              leading-[1.75]
              text-[#604531]!
            "
          >
            {detail.description}
          </p>

          {/* =================================================
              PRODUCT FEATURES
          ================================================== */}

          <div
            className="
              mt-7 grid grid-cols-1
              gap-px
              border border-[#D8C9B7]
              bg-[#D8C9B7]
              min-[420px]:grid-cols-2
            "
          >
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="
                    group relative
                    flex min-h-32
                    flex-col justify-center
                    overflow-hidden
                    bg-[#FCF7F0]
                    px-4 py-5
                    transition-colors
                    duration-300
                    hover:bg-[#E8DACB]
                  "
                >
                  <Icon
                    size={24}
                    strokeWidth={1.2}
                    aria-hidden="true"
                    className="text-[#87623E]"
                  />

                  <h2
                    className="
                      mt-3 font-display
                      text-lg
                      text-[#28190F]!
                    "
                  >
                    {feature.title}
                  </h2>

                  <p
                    className="
                      mt-1 text-xs
                      leading-relaxed
                      text-[#604531]!
                    "
                  >
                    {feature.description}
                  </p>

                  {/* Gold underline */}

                  <span
                    aria-hidden="true"
                    className="
                      absolute bottom-0 left-0
                      h-0.5 w-full
                      origin-left scale-x-0
                      bg-[#BD9866]
                      transition-transform
                      duration-300
                      group-hover:scale-x-100
                      motion-reduce:transition-none
                    "
                  />
                </div>
              );
            })}
          </div>

          {/* =================================================
              APPOINTMENT AND WHATSAPP
          ================================================== */}

          <div className="mt-7 space-y-3">
            <AppointmentButton fullWidth />

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`
                ${secondaryButtonClass}
                w-full text-center
              `}
            >
              <MessageCircle
                size={19}
                strokeWidth={1.4}
                aria-hidden="true"
              />

              Chat with Us on WhatsApp

              <ArrowUpRight
                size={15}
                aria-hidden="true"
              />
            </a>
          </div>

          {/* =================================================
              PRODUCT INFORMATION ACCORDIONS
          ================================================== */}

          <div
            className="
              mt-8 border-t
              border-[#D8C9B7]
            "
          >
            {/* Product details */}

            <InformationAccordion
              title="Product Details"
              icon={
                <Diamond
                  size={20}
                  strokeWidth={1.3}
                  aria-hidden="true"
                />
              }
              defaultOpen
            >
              <dl className="space-y-4">

                {/* Category */}

                <div
                  className="
                    flex items-start
                    justify-between gap-5
                  "
                >
                  <dt>Category</dt>

                  <dd
                    className="
                      wrap-break-word
                      text-right
                      text-[#28190F]!
                    "
                  >
                    {detail.category}
                  </dd>
                </div>

                {/* Collection */}

                <div
                  className="
                    flex items-start
                    justify-between gap-5
                  "
                >
                  <dt>Collection</dt>

                  <dd
                    className="
                      text-right
                      text-[#28190F]!
                    "
                  >
                    {collectionName}
                  </dd>
                </div>

                {/* Reference */}

                {detail.reference && (
                  <div
                    className="
                      flex items-start
                      justify-between gap-5
                    "
                  >
                    <dt>Reference</dt>

                    <dd
                      className="
                        wrap-break-word
                        text-right
                        text-[#28190F]!
                      "
                    >
                      {detail.reference}
                    </dd>
                  </div>
                )}

                {/* Colour */}

                {detail.color && (
                  <div
                    className="
                      flex items-start
                      justify-between gap-5
                    "
                  >
                    <dt>Colour</dt>

                    <dd
                      className="
                        text-right
                        text-[#28190F]!
                      "
                    >
                      {detail.color}
                    </dd>
                  </div>
                )}
              </dl>
            </InformationAccordion>

            {/* Contact our stylist */}

            <InformationAccordion
              title="Contact Our Stylist"
              icon={
                <Headphones
                  size={20}
                  strokeWidth={1.3}
                  aria-hidden="true"
                />
              }
            >
              <p>
                {jewellery
                  ? "Our stylist team can help you select jewellery that complements your outfit, colour palette and occasion."
                  : "Our stylist team can help you with sizing, styling, colour coordination and appointment availability."}
              </p>

              <Link
                to="/en/appointment"
                className={`
                  mt-4 inline-flex
                  items-center gap-2
                  border-b border-[#BD9866]
                  pb-1 text-[#49301F]!
                  transition-colors
                  hover:text-[#87623E]!
                  ${focusClass}
                `}
              >
                Book a Personal Appointment

                <ArrowUpRight
                  size={14}
                  aria-hidden="true"
                />
              </Link>
            </InformationAccordion>

            {/* Product care and information */}

            <InformationAccordion
              title={
                jewellery
                  ? "Jewellery Information"
                  : "Product Information"
              }
              icon={
                <ShieldCheck
                  size={20}
                  strokeWidth={1.3}
                  aria-hidden="true"
                />
              }
            >
              <p>
                {jewellery
                  ? "For information about materials, finishes, dimensions and care instructions, please contact our showroom team. Colours may appear slightly different depending on lighting and screen settings."
                  : "For information about fabrics, embroidery, measurements, alterations and care instructions, please contact our showroom team. Colours may appear slightly different depending on lighting and screen settings."}
              </p>
            </InformationAccordion>
          </div>
        </motion.div>
      </section>

      {/* ==================================================
          INSTAGRAM SECTION
      =================================================== */}

      <section
        className="
          mx-auto max-w-375
          px-5 pb-10
          sm:px-8 lg:px-12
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
            duration: reduceMotion
              ? 0
              : 0.6,
          }}
          className="
            flex flex-col
            items-center
            justify-between gap-5
            border-y border-[#D8C9B7]
            py-7 text-center
            sm:flex-row sm:text-left
          "
        >
          <div>
            <h2
              className="
                font-display text-2xl
                text-[#28190F]!
              "
            >
              Discover More on Instagram
            </h2>

            <p
              className="
                mt-2 text-sm
                leading-relaxed
                text-[#604531]!
              "
            >
              Explore our latest collections
              and bridal inspiration.
            </p>
          </div>

          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={`
              ${secondaryButtonClass}
              shrink-0
            `}
          >
            Visit Our Instagram

            <ArrowUpRight
              size={15}
              aria-hidden="true"
            />
          </a>
        </motion.div>
      </section>

      {/* ==================================================
          FINAL APPOINTMENT SECTION
      =================================================== */}

      <section
        className="
          px-5 pb-12
          sm:px-8 lg:px-12
        "
      >
        <div
          className="
            mx-auto max-w-350
            border border-[#D8C9B7]
            bg-[#E8DACB]
            px-6 py-10
            text-center
            sm:px-10 sm:py-14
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
              duration: reduceMotion
                ? 0
                : 0.65,
            }}
          >
            <h2
              className="
                font-display
                text-[32px]
                leading-tight
                text-[#28190F]!
                sm:text-[40px]
              "
            >
              {jewellery
                ? "Complete Your Beautiful Moment."
                : "Find the Piece Made for Your Moment."}
            </h2>

            {/* Gold divider */}

            <div
              aria-hidden="true"
              className="
                mx-auto mt-5
                h-px w-14
                bg-[#BD9866]
              "
            />

            <p
              className="
                mx-auto mt-5
                max-w-xl
                font-display text-lg
                leading-relaxed
                text-[#604531]!
              "
            >
              Experience the collection in
              person through a personalised
              showroom appointment.
            </p>

            <div
              className="
                mt-7 flex flex-wrap
                items-center
                justify-center gap-3
              "
            >
              <AppointmentButton />

              <Link
                to={`/en/${detail.collection}`}
                className={
                  secondaryButtonClass
                }
              >
                Explore {collectionName}

                <ArrowRight
                  size={16}
                  strokeWidth={1.4}
                  aria-hidden="true"
                />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}

/* ==========================================================
   MAIN COLLECTION DETAIL PAGE

   SINGLE SOURCE OF TRUTH:
   ADMIN PRODUCT SERVICE

   Supported routes:

   /en/lehengas/:slug
   /en/sarees/:slug
   /en/sherwanis/:slug
   /en/anarkalis/:slug
   /en/jewellery/:slug

   Legacy routes:

   /en/collections/:slug
========================================================== */

export default function CollectionDetailPage() {
  const { slug } = useParams<{
    slug: string;
  }>();

  const { pathname } = useLocation();

  /* ========================================================
     RESOLVE ROUTE COLLECTION
  ======================================================== */

  const pathSegments = pathname
    .split("/")
    .filter(Boolean);

  const routeCollection =
    resolveCollection(
      pathSegments[1] || "collections",
    );

  const identifier =
    (slug || "").trim();

  /* ========================================================
     LIVE ADMIN PRODUCT INTEGRATION

     This hook automatically responds to:

     - Product updates
     - Product deletion
     - Product visibility changes
     - Stock changes
     - Category status changes
     - Collection assignment changes

     The hook must always execute before
     any conditional returns.
  ======================================================== */

  const product = usePublishedProduct(
    identifier,
    routeCollection,
  );

  /* ========================================================
     LEGACY COLLECTION REDIRECTION

     Example:

     /en/collections/jewellery
     redirects to
     /en/jewellery
  ======================================================== */

  if (
    routeCollection === "collections" &&
    identifier
  ) {
    const targetCollection =
      resolveCollection(identifier);

    if (
      targetCollection !== "collections"
    ) {
      return (
        <Navigate
          to={`/en/${targetCollection}`}
          replace
        />
      );
    }
  }

  /* ========================================================
     UNAVAILABLE PRODUCT

     Do not restore deleted products using
     static catalogue data.

     Only published admin products are displayed.
  ======================================================== */

  if (!identifier || !product) {
    return (
      <ProductNotFound
        collection={routeCollection}
      />
    );
  }

  /* ========================================================
     RESOLVE CURRENT PRODUCT COLLECTION
  ======================================================== */

  const collection =
    getProductCollectionPath(product);

  /* ========================================================
     PRODUCT IMAGES

     Use the main image and additional images
     from the admin product service.

     No hardcoded product image is introduced.
  ======================================================== */

  const images =
    getProductImages(product);

  /* ========================================================
     PRODUCT DESCRIPTION
  ======================================================== */

  const description =
    product.description?.trim() ||
    "Discover this beautifully selected piece at our showroom.";

  /* ========================================================
     PREPARE LIVE PRODUCT DETAILS

     No product price information is included.
  ======================================================== */

  const detail: ProductDetail = {
    id: product.id,

    title: product.name,

    reference: product.sku,

    category:
      product.category ||
      collectionLabels[collection],

    collection,

    description,

    images,

    color:
      product.color?.trim() ||
      undefined,
  };

  /* ========================================================
     RENDER PRODUCT DETAILS
  ======================================================== */

  return (
    <ProductDetailContent
      key={`${pathname}-${product.id}`}
      detail={detail}
    />
  );
}