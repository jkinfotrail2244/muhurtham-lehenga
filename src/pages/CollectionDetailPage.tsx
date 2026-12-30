import { useRef, useState } from "react";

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
  useProducts,
  getProductSlug,
  slugify,
  isProductPublished,
  getProductCollectionPath,
} from "../admin/services/productService";

import {
  collectionLabels,
  fallbackImages,
  resolveCollection,
  type CollectionType,
} from "../data/collectionCatalog";

/* ==========================================================
   BRAND CONTACTS
========================================================== */

const WHATSAPP_NUMBER = "41799303237";

const INSTAGRAM_URL =
  "https://www.instagram.com/muhurtham_lehenga/";

/* ==========================================================
   PRODUCT TYPES
========================================================== */

type ProductDetail = {
  title: string;
  reference: string;
  category: string;
  collection: CollectionType;
  description: string;
  longDescription: string;
  images: string[];
  details: string[];
  color?: string;
};

/* ==========================================================
   LEGACY PRODUCT CONFIGURATION
========================================================== */


/* ==========================================================
   SHARED STYLES
========================================================== */

const focusClass =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#BD9866]";

const iconButtonClass = `
  inline-flex h-10 w-10 shrink-0
  items-center justify-center
  border border-[#D8C9B7]
  bg-[#F9F4EB]
  text-[#28190F]!
  transition-colors duration-300
  hover:border-[#BD9866]
  hover:bg-[#EDE0CE]
  ${focusClass}
`;

/* ==========================================================
   PRIMARY APPOINTMENT BUTTON
========================================================== */

function AppointmentButton({
  fullWidth = false,
}: {
  fullWidth?: boolean;
}) {
  return (
    <Link
      to="/en/appointment"
      className={`
        group relative isolate inline-flex min-h-12.5
        items-center justify-center gap-3
        overflow-hidden border border-[#49301F]
        bg-[#49301F] px-6 py-3.5
        text-[11px] font-medium uppercase
        tracking-[0.14em] text-[#F5EFE3]!
        transition-colors duration-500
        hover:text-[#28190F]!
        focus-visible:text-[#28190F]!
        ${focusClass}
        ${fullWidth ? "w-full" : ""}
      `}
    >
      {/* Gold ribbon animation */}

      <span
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-0 -z-10
          origin-left scale-x-0
          bg-[#D6B88E]
          transition-transform duration-500
          group-hover:scale-x-100
          group-focus-visible:scale-x-100
          motion-reduce:transition-none
        "
      />

      Book an Appointment

      <ArrowUpRight
        size={16}
        strokeWidth={1.4}
        aria-hidden="true"
      />
    </Link>
  );
}

/* ==========================================================
   PRODUCT IMAGE
========================================================== */

function ProductImage({
  src,
  alt,
  fallback,
  className = "",
}: {
  src: string;
  alt: string;
  fallback: string;
  className?: string;
}) {
  const [currentSrc, setCurrentSrc] = useState(src);

  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`
          flex items-center justify-center
          bg-[#EDE0CE]
          text-sm text-[#604531]!
          ${className}
        `}
      >
        Image unavailable
      </div>
    );
  }

  return (
    <img
      src={currentSrc}
      alt={alt}
      decoding="async"
      onError={() => {
        if (currentSrc !== fallback) {
          setCurrentSrc(fallback);
        } else {
          setFailed(true);
        }
      }}
      className={className}
    />
  );
}

/* ==========================================================
   PRODUCT IMAGE GALLERY
========================================================== */

function ProductGallery({
  images,
  title,
  collection,
}: {
  images: string[];
  title: string;
  collection: CollectionType;
}) {
  const [selected, setSelected] = useState(0);

  const [zoomed, setZoomed] = useState(false);

  const dialogRef = useRef<HTMLDialogElement>(null);

  const previewButtonRef =
    useRef<HTMLButtonElement>(null);

  const reduceMotion = useReducedMotion();

  const currentImage =
    images[selected] || images[0];

  const fallback = fallbackImages[collection];

  const jewellery = collection === "jewellery";

  function nextImage() {
    setSelected(
      (current) => (current + 1) % images.length,
    );

    setZoomed(false);
  }

  function previousImage() {
    setSelected(
      (current) =>
        (current - 1 + images.length) % images.length,
    );

    setZoomed(false);
  }

  function openPreview() {
    setZoomed(false);
    dialogRef.current?.showModal();
  }

  function closePreview() {
    dialogRef.current?.close();
    setZoomed(false);
  }

  return (
    <div className="min-w-0">
      <div className="flex flex-col gap-3 sm:flex-row">

        {/* Desktop thumbnails */}

        {images.length > 1 && (
          <div className="hidden w-19 shrink-0 flex-col gap-3 sm:flex">
            {images.map((image, index) => (
              <button
                key={`${image}-${index}`}
                type="button"
                aria-label={`View image ${index + 1}`}
                aria-pressed={selected === index}
                onClick={() => setSelected(index)}
                className={`
                  aspect-square overflow-hidden
                  border bg-[#EDE0CE]
                  ${focusClass}

                  ${
                    selected === index
                      ? "border-[#87623E]"
                      : "border-[#D8C9B7]"
                  }
                `}
              >
                <ProductImage
                  key={image}
                  src={image}
                  fallback={fallback}
                  alt={`${title} view ${index + 1}`}
                  className="h-full w-full object-contain"
                />
              </button>
            ))}
          </div>
        )}

        {/* Main product image */}

        <div className="min-w-0 flex-1">
          <div
            className={`
              relative overflow-hidden
              border border-[#D8C9B7]
              bg-[#EDE0CE]

              ${
                jewellery
                  ? "aspect-square"
                  : "aspect-4/5"
              }
            `}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={currentImage}
                initial={
                  reduceMotion
                    ? false
                    : { opacity: 0 }
                }
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.2,
                }}
                className="absolute inset-0"
              >
                <ProductImage
                  key={currentImage}
                  src={currentImage}
                  fallback={fallback}
                  alt={title}
                  className="
                    h-full w-full
                    object-contain object-center
                  "
                />
              </motion.div>
            </AnimatePresence>

            {/* Image preview button */}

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
              <Search size={18} strokeWidth={1.5} />
            </button>

            {/* Image navigation */}

            {images.length > 1 && (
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
                  <ChevronLeft size={20} />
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
                  <ChevronRight size={20} />
                </button>

                <span
                  className="
                    absolute bottom-4 left-1/2
                    -translate-x-1/2
                    bg-[#28190F]/70
                    px-3 py-1.5 text-xs
                    text-[#F5EFE3]!
                  "
                >
                  {selected + 1} / {images.length}
                </span>
              </>
            )}
          </div>

          {/* Mobile thumbnails */}

          {images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto sm:hidden">
              {images.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  aria-label={`View image ${index + 1}`}
                  aria-pressed={selected === index}
                  onClick={() => setSelected(index)}
                  className={`
                    aspect-square w-16 shrink-0
                    border bg-[#EDE0CE]
                    ${focusClass}

                    ${
                      selected === index
                        ? "border-[#87623E]"
                        : "border-[#D8C9B7]"
                    }
                  `}
                >
                  <ProductImage
                    key={image}
                    src={image}
                    fallback={fallback}
                    alt={`${title} view ${index + 1}`}
                    className="h-full w-full object-contain"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ====================================================
          FULL IMAGE PREVIEW
      ===================================================== */}

      <dialog
        ref={dialogRef}
        aria-label={`${title} image preview`}
        onClose={() => {
          setZoomed(false);
          previewButtonRef.current?.focus();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closePreview();
          }
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") {
            nextImage();
          }

          if (event.key === "ArrowLeft") {
            previousImage();
          }
        }}
        className="
          fixed inset-0 m-auto
          h-[95dvh] max-h-none
          w-[95vw] max-w-none
          overflow-hidden border-0
          bg-[#28190F] text-[#F5EFE3]
          backdrop:bg-black/80
        "
      >
        <div className="flex h-full flex-col">

          {/* Preview header */}

          <div className="flex items-center justify-between gap-4 p-4">
            <h2 className="font-display text-xl text-[#F5EFE3]!">
              {title}
            </h2>

            <button
              type="button"
              aria-label="Close image preview"
              onClick={closePreview}
              className={iconButtonClass}
            >
              <X size={20} />
            </button>
          </div>

          {/* Zoomable image */}

          <div className="min-h-0 flex-1 overflow-auto">
            <button
              type="button"
              aria-label={
                zoomed ? "Zoom out" : "Zoom in"
              }
              aria-pressed={zoomed}
              onClick={() =>
                setZoomed((current) => !current)
              }
              className={`
                flex min-h-full
                items-center justify-center

                ${
                  zoomed
                    ? "w-[180%] cursor-zoom-out"
                    : "h-full w-full cursor-zoom-in"
                }
              `}
            >
              <ProductImage
                key={currentImage}
                src={currentImage}
                fallback={fallback}
                alt={title}
                className={`
                  block w-full object-contain

                  ${
                    zoomed
                      ? "h-auto"
                      : "max-h-full"
                  }
                `}
              />
            </button>
          </div>

          {/* Preview navigation */}

          <div className="flex items-center justify-center gap-5 p-4">
            {images.length > 1 && (
              <button
                type="button"
                aria-label="Previous image"
                onClick={previousImage}
                className={iconButtonClass}
              >
                <ChevronLeft size={20} />
              </button>
            )}

            <span className="text-sm text-[#D6B88E]!">
              {selected + 1} / {images.length}
            </span>

            {images.length > 1 && (
              <button
                type="button"
                aria-label="Next image"
                onClick={nextImage}
                className={iconButtonClass}
              >
                <ChevronRight size={20} />
              </button>
            )}
          </div>
        </div>
      </dialog>
    </div>
  );
}

/* ==========================================================
   PRODUCT NOT FOUND
========================================================== */

function ProductNotFound({
  collection,
}: {
  collection: CollectionType;
}) {
  return (
    <main
      className="
        flex min-h-[55vh] flex-col
        items-center justify-center
        bg-[#F5EFE3]
        px-6 py-16 text-center
      "
    >
      <Diamond
        size={35}
        strokeWidth={1}
        className="mb-5 text-[#BD9866]"
      />

      <h1 className="font-display text-4xl text-[#28190F]!">
        Piece Not Found
      </h1>

      <p
        className="
          mt-4 max-w-sm
          text-sm leading-relaxed
          text-[#604531]!
        "
      >
        The requested collection piece is currently
        unavailable. Please explore our other pieces.
      </p>

      <Link
        to={`/en/${collection}`}
        className="
          mt-7 inline-flex items-center gap-3
          border border-[#49301F]
          bg-[#49301F] px-6 py-4
          text-[11px] uppercase
          tracking-widest text-[#F5EFE3]!
          transition-colors
          hover:bg-[#87623E]
        "
      >
        <ArrowLeft size={16} />

        Back to {collectionLabels[collection]}
      </Link>
    </main>
  );
}

/* ==========================================================
   PRODUCT DETAIL CONTENT
========================================================== */

function ProductDetailContent({
  detail,
}: {
  detail: ProductDetail;
}) {
  const reduceMotion = useReducedMotion();

  const jewellery =
    detail.collection === "jewellery";

  const collectionName =
    collectionLabels[detail.collection];

  const whatsappMessage = encodeURIComponent(
    `Hello Muhurtham Collection, I am interested in "${detail.title}". Could you please provide more information?`,
  );

  const whatsappUrl =
    `https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMessage}`;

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
          title: "Premium Quality",
          description:
            "Selected fabrics and refined finishing.",
          icon: Diamond,
        },
        {
          title: "Exquisite Craftsmanship",
          description:
            "Traditional detailing and timeless elegance.",
          icon: Sparkles,
        },
      ];

  return (
    <main
      className="
        mc-theme min-h-screen
        bg-[#F5EFE3] text-[#28190F]
      "
    >
      {/* ====================================================
          BACK NAVIGATION
      ===================================================== */}

      <div
        className="
          mx-auto flex max-w-[1500px]
          flex-wrap items-center
          justify-between gap-4
          px-5 py-6
          sm:px-8 lg:px-12
        "
      >
        <Link
          to={`/en/${detail.collection}`}
          className={`
            group inline-flex items-center gap-2
            text-sm text-[#604531]!
            transition-colors
            hover:text-[#87623E]!
            ${focusClass}
          `}
        >
          <ArrowLeft
            size={17}
            strokeWidth={1.4}
            className="
              transition-transform duration-300
              motion-safe:group-hover:-translate-x-1
            "
          />

          Back to {collectionName}
        </Link>

        <p className="text-xs text-[#604531]!">
          Collections / {collectionName} / {detail.title}
        </p>
      </div>

      {/* ====================================================
          PRODUCT GALLERY AND DETAILS
      ===================================================== */}

      <section
        className="
          mx-auto grid max-w-[1500px]
          items-start gap-8
          px-5 pb-12 sm:px-8
          lg:grid-cols-[1.05fr_0.95fr]
          lg:gap-14 lg:px-12
        "
      >
        {/* Product images */}

        <motion.div
          initial={
            reduceMotion
              ? false
              : { opacity: 0, y: 12 }
          }
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reduceMotion ? 0 : 0.6,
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
              : { opacity: 0, y: 15 }
          }
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reduceMotion ? 0 : 0.6,
            delay: reduceMotion ? 0 : 0.08,
          }}
          className="min-w-0"
        >
          {/* Collection category */}

          <p
            className="
              text-[11px] uppercase
              tracking-[0.2em]
              text-[#87623E]!
            "
          >
            {detail.category}
          </p>

          {/* Product name */}

          <h1
            className="
              mt-3 font-display text-[38px]
              leading-[1.1]
              text-[#28190F]!
              sm:text-[44px]
              lg:text-[50px]
            "
          >
            {detail.title}
          </h1>

          {/* Product reference */}

          {detail.reference && (
            <p className="mt-3 text-xs text-[#806B58]!">
              Ref. {detail.reference}
            </p>
          )}

          {/* Gold divider */}

          <div
            aria-hidden="true"
            className="my-5 h-px w-14 bg-[#BD9866]"
          />

          {/* Product description */}

          <p
            className="
              max-w-xl font-display text-lg
              leading-[1.75]
              text-[#604531]!
            "
          >
            {detail.description}
          </p>

          {/* Product features */}

          <div
            className="
              mt-7 grid grid-cols-2 gap-px
              border border-[#D8C9B7]
              bg-[#D8C9B7]
            "
          >
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="
                    group relative flex min-h-32
                    flex-col justify-center
                    overflow-hidden
                    bg-[#F9F4EB] px-4 py-5
                    transition-colors duration-300
                    hover:bg-[#EDE0CE]
                  "
                >
                  <Icon
                    size={24}
                    strokeWidth={1.2}
                    className="text-[#87623E]"
                  />

                  <h3
                    className="
                      mt-3 font-display text-lg
                      text-[#28190F]!
                    "
                  >
                    {feature.title}
                  </h3>

                  <p
                    className="
                      mt-1 text-xs
                      leading-relaxed
                      text-[#604531]!
                    "
                  >
                    {feature.description}
                  </p>

                  <span
                    aria-hidden="true"
                    className="
                      absolute bottom-0 left-0
                      h-0.5 w-full origin-left
                      scale-x-0 bg-[#BD9866]
                      transition-transform duration-300
                      group-hover:scale-x-100
                    "
                  />
                </div>
              );
            })}
          </div>

          {/* Appointment and WhatsApp buttons */}

          <div className="mt-7 space-y-3">
            <AppointmentButton fullWidth />

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`
                inline-flex min-h-12.5 w-full
                items-center justify-center gap-3
                border border-[#49301F]
                px-5 py-3.5 text-[11px]
                uppercase tracking-[0.12em]
                text-[#49301F]!
                transition-colors duration-300
                hover:bg-[#EDE0CE]
                ${focusClass}
              `}
            >
              <MessageCircle
                size={19}
                strokeWidth={1.4}
              />

              Chat with Us on WhatsApp

              <ArrowUpRight size={15} />
            </a>
          </div>

          {/* ==================================================
              PRODUCT INFORMATION ACCORDIONS
          =================================================== */}

          <div className="mt-8 border-t border-[#D8C9B7]">

            {/* Product details */}

            <details
              open
              className="group border-b border-[#D8C9B7]"
            >
              <summary
                className="
                  flex cursor-pointer list-none
                  items-center justify-between gap-3
                  py-5 text-sm text-[#28190F]!
                  [&::-webkit-details-marker]:hidden
                "
              >
                <span className="flex items-center gap-3">
                  <Diamond size={20} strokeWidth={1.3} />

                  Product Details
                </span>

                <ChevronDown
                  size={17}
                  className="
                    transition-transform duration-300
                    group-open:rotate-180
                  "
                />
              </summary>

              <div
                className="
                  pb-5 text-sm leading-relaxed
                  text-[#604531]!
                "
              >
                {detail.longDescription &&
                  detail.longDescription !==
                    detail.description && (
                    <p className="mb-5">
                      {detail.longDescription}
                    </p>
                  )}

                <dl className="space-y-3">

                  <div className="flex justify-between gap-5">
                    <dt>Category</dt>

                    <dd className="text-right text-[#28190F]!">
                      {detail.category}
                    </dd>
                  </div>

                  <div className="flex justify-between gap-5">
                    <dt>Collection</dt>

                    <dd className="text-right text-[#28190F]!">
                      {collectionName}
                    </dd>
                  </div>

                  {detail.reference && (
                    <div className="flex justify-between gap-5">
                      <dt>Reference</dt>

                      <dd>{detail.reference}</dd>
                    </div>
                  )}

                  {detail.color && (
                    <div className="flex justify-between gap-5">
                      <dt>Colour</dt>

                      <dd>{detail.color}</dd>
                    </div>
                  )}
                </dl>

                {detail.details.length > 0 && (
                  <ul className="mt-5 list-disc space-y-2 pl-5">
                    {detail.details.map((item, index) => (
                      <li key={`${item}-${index}`}>
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </details>

            {/* Contact stylist */}

            <details className="group border-b border-[#D8C9B7]">
              <summary
                className="
                  flex cursor-pointer list-none
                  items-center justify-between gap-3
                  py-5 text-sm text-[#28190F]!
                  [&::-webkit-details-marker]:hidden
                "
              >
                <span className="flex items-center gap-3">
                  <Headphones
                    size={20}
                    strokeWidth={1.3}
                  />

                  Contact Our Stylist
                </span>

                <ChevronDown
                  size={17}
                  className="
                    transition-transform duration-300
                    group-open:rotate-180
                  "
                />
              </summary>

              <div
                className="
                  pb-5 text-sm leading-relaxed
                  text-[#604531]!
                "
              >
                <p>
                  {jewellery
                    ? "Our stylist team can help you select jewellery that complements your outfit, colour palette and occasion."
                    : "Our stylist team can help you with sizing, styling, colour coordination and appointment availability."}
                </p>

                <Link
                  to="/en/appointment"
                  className="
                    mt-4 inline-flex items-center gap-2
                    border-b border-[#BD9866]
                    pb-1 text-[#49301F]!
                  "
                >
                  Book a Personal Appointment

                  <ArrowUpRight size={14} />
                </Link>
              </div>
            </details>

            {/* Product information */}

            <details className="group border-b border-[#D8C9B7]">
              <summary
                className="
                  flex cursor-pointer list-none
                  items-center justify-between gap-3
                  py-5 text-sm text-[#28190F]!
                  [&::-webkit-details-marker]:hidden
                "
              >
                <span className="flex items-center gap-3">
                  <ShieldCheck
                    size={20}
                    strokeWidth={1.3}
                  />

                  {jewellery
                    ? "Jewellery Information"
                    : "Product Information"}
                </span>

                <ChevronDown
                  size={17}
                  className="
                    transition-transform duration-300
                    group-open:rotate-180
                  "
                />
              </summary>

              <p
                className="
                  pb-5 text-sm leading-relaxed
                  text-[#604531]!
                "
              >
                {jewellery
                  ? "For information about materials, finishes, dimensions and care instructions, please contact our showroom team. Colours may appear slightly different depending on lighting and screen settings."
                  : "Each Muhurtham piece is presented as a considered occasionwear creation. Variations in embroidery, texture and finish may occur as part of the craftsmanship."}
              </p>
            </details>
          </div>
        </motion.div>
      </section>

      {/* ====================================================
          INSTAGRAM SECTION
      ===================================================== */}

      <section
        className="
          mx-auto max-w-[1500px]
          px-5 pb-10
          sm:px-8 lg:px-12
        "
      >
        <div
          className="
            flex flex-col items-center
            justify-between gap-5
            border-y border-[#D8C9B7]
            py-7 text-center
            sm:flex-row sm:text-left
          "
        >
          <div>
            <h2
              className="
                font-display text-xl
                text-[#28190F]!
              "
            >
              Discover More on Instagram
            </h2>

            <p className="mt-1 text-sm text-[#604531]!">
              Explore our latest collections and bridal
              inspiration.
            </p>
          </div>

          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="
              inline-flex items-center gap-3
              border border-[#D8C9B7]
              px-5 py-3 text-[11px]
              uppercase tracking-widest
              text-[#49301F]!
              transition-colors
              hover:bg-[#EDE0CE]
            "
          >
            Visit Our Instagram

            <ArrowUpRight size={15} />
          </a>
        </div>
      </section>

      {/* ====================================================
          FINAL APPOINTMENT SECTION
      ===================================================== */}

      <section className="px-5 pb-10 sm:px-8 lg:px-12">
        <div
          className="
            mx-auto max-w-[1400px]
            bg-[#EDE0CE] px-6 py-10
            text-center
            sm:px-10 sm:py-12
          "
        >
          <h2
            className="
              font-display text-[32px]
              leading-tight text-[#28190F]!
              sm:text-[40px]
            "
          >
            {jewellery
              ? "Complete Your Beautiful Moment."
              : "Find the Piece Made for Your Moment."}
          </h2>

          <p
            className="
              mx-auto mt-4 max-w-xl
              font-display text-lg
              leading-relaxed
              text-[#604531]!
            "
          >
            Experience the collection in person through
            a personalised showroom appointment.
          </p>

          <div
            className="
              mt-6 flex flex-wrap
              items-center justify-center gap-3
            "
          >
            <AppointmentButton />

            <Link
              to={`/en/${detail.collection}`}
              className="
                inline-flex min-h-12.5
                items-center justify-center gap-3
                border border-[#49301F]
                px-5 py-3.5 text-[11px]
                uppercase tracking-widest
                text-[#49301F]!
                transition-colors
                hover:bg-[#F5EFE3]
              "
            >
              Explore {collectionName}

              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

/* ==========================================================
   MAIN COLLECTION DETAIL PAGE
========================================================== */

export default function CollectionDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { pathname } = useLocation();
  const products = useProducts();
  const identifier = (slug || "").toLowerCase();
  const routeCollection = resolveCollection(pathname.split("/").filter(Boolean)[1] || "collections");

  if (routeCollection === "collections") {
    const target = resolveCollection(identifier);
    if (target !== "collections") return <Navigate to={`/en/${target}`} replace />;
  }
  const candidates = products.filter(p => routeCollection === "collections" || getProductCollectionPath(p) === routeCollection);
  const liveProduct = candidates.find(p => p.id.toLowerCase() === identifier)
    || candidates.find(p => p.sku.toLowerCase() === identifier || getProductSlug(p).toLowerCase() === identifier)
    || candidates.find(p => slugify(p.name) === identifier);

  if (!liveProduct || !isProductPublished(liveProduct)) {
    return <ProductNotFound collection={routeCollection} />;
  }
  const collection = getProductCollectionPath(liveProduct);
  const images = Array.from(new Set([liveProduct.image, ...(liveProduct.images || [])].filter(Boolean)));
  const description = liveProduct.description || "Discover this beautifully selected piece at our showroom.";
  const detail: ProductDetail = {
    title: liveProduct.name,
    reference: liveProduct.sku,
    category: liveProduct.category || collectionLabels[collection],
    collection, description, longDescription: description,
    images: images.length ? images : [fallbackImages[collection]],
    details: [],
    color: liveProduct.color,
  };
  return <ProductDetailContent key={`${pathname}-${liveProduct.id}`} detail={detail} />;
}
