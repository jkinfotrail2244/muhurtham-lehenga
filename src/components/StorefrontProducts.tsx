import {
  useEffect,
  useState,
} from "react";

import { Link } from "react-router-dom";

import {
  ArrowUpRight,
  ImageOff,
  X,
} from "lucide-react";

import {
  usePublishedProducts,
  getProductSlug,
  getProductCollectionPath,
} from "../admin/services/productService";

import type {
  Product,
  PublicCollection,
} from "../admin/services/productService";

import "./StorefrontProducts.css";

/* ==========================================================
   MUHURTHAM COLLECTION
   STOREFRONT PRODUCTS
========================================================== */

/* ==========================================================
   TYPES
========================================================== */

type Props = {
  collection?: PublicCollection;
  heading?: string;
  limit?: number;
};

type ProductImageProps = {
  src?: string;
  alt: string;
  preview?: boolean;
};

/* ==========================================================
   COLLECTION TITLES
========================================================== */

const COLLECTION_TITLES: Record<
  PublicCollection,
  string
> = {
  all: "Discover Our Collections",

  collections: "Discover Our Collections",

  lehengas: "Lehenga Collection",

  sarees: "Saree Collection",

  sherwanis: "Sherwani Collection",

  anarkalis: "Anarkali Collection",

  jewellery: "Jewellery Collection",
};

/* ==========================================================
   PRODUCT DETAILS ROUTE
========================================================== */

function getDetailsPath(
  product: Product,
): string {
  const collection =
    getProductCollectionPath(product);

  const identifier =
    getProductSlug(product) ||
    String(product.id);

  return `/en/${collection}/${encodeURIComponent(
    identifier,
  )}`;
}

/* ==========================================================
   SAFE PRODUCT IMAGE

   Display a branded placeholder if the image is missing
   or cannot be loaded.
========================================================== */

function ProductImage({
  src,
  alt,
  preview = false,
}: ProductImageProps) {
  const [failed, setFailed] =
    useState(false);

  if (!src?.trim() || failed) {
    return (
      <span className="msw-product-placeholder">
        <ImageOff
          size={preview ? 35 : 26}
          strokeWidth={1.3}
          aria-hidden="true"
        />

        <small>
          MUHURTHAM COLLECTION
        </small>
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={preview ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}

/* ==========================================================
   MAIN STOREFRONT PRODUCTS COMPONENT
========================================================== */

export default function StorefrontProducts({
  collection = "collections",
  heading,
  limit,
}: Props) {
  /* ========================================================
     ADMIN PRODUCT SYNCHRONIZATION
  ======================================================== */

  const products =
    usePublishedProducts(collection);

  /* ========================================================
     SELECTED PRODUCT

     Store only the ID instead of copying the entire product.
     Product information remains synchronized with admin.
  ======================================================== */

  const [selectedId, setSelectedId] =
    useState<Product["id"] | null>(null);

  const selected =
    selectedId === null
      ? null
      : products.find(
          (product) =>
            product.id === selectedId,
        ) ?? null;

  const previewOpen =
    selected !== null;

  /* ========================================================
     VISIBLE PRODUCTS
  ======================================================== */

  const visibleProducts =
    typeof limit === "number" &&
    Number.isFinite(limit)
      ? products.slice(
          0,
          Math.max(0, Math.floor(limit)),
        )
      : products;

  /* ========================================================
     PRODUCT PREVIEW CONTROLS
  ======================================================== */

  function openPreview(
    product: Product,
  ) {
    setSelectedId(product.id);
  }

  function closePreview() {
    setSelectedId(null);
  }

  /* ========================================================
     CLOSE PREVIEW WITH ESCAPE

     Prevent background scrolling while preview is open.
  ======================================================== */

  useEffect(() => {
    if (!previewOpen) {
      return;
    }

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow =
      "hidden";

    function handleKeyDown(
      event: KeyboardEvent,
    ) {
      if (event.key === "Escape") {
        setSelectedId(null);
      }
    }

    document.addEventListener(
      "keydown",
      handleKeyDown,
    );

    return () => {
      document.body.style.overflow =
        previousOverflow;

      document.removeEventListener(
        "keydown",
        handleKeyDown,
      );
    };
  }, [previewOpen]);

  /* ========================================================
     EMPTY COLLECTION

     Hide this optional section when no published products
     are available.
  ======================================================== */

  if (visibleProducts.length === 0) {
    return null;
  }

  /* ========================================================
     RENDER
  ======================================================== */

  return (
    <section
      className="msw-products"
      aria-label={
        heading ||
        COLLECTION_TITLES[collection]
      }
    >
      {/* ==================================================
          SECTION HEADING
      ================================================== */}

      <div className="msw-products-heading">
        <div>
          <span className="msw-products-eyebrow">
            MUHURTHAM COLLECTION
          </span>

          <h2>
            {heading ??
              COLLECTION_TITLES[collection]}
          </h2>

          <p>
            Timeless pieces, thoughtfully curated
            for your special moments.
          </p>
        </div>

        <span className="msw-products-count">
          {visibleProducts.length}{" "}
          {visibleProducts.length === 1
            ? "piece"
            : "pieces"}
        </span>
      </div>

      {/* ==================================================
          PRODUCT GRID
      ================================================== */}

      <div className="msw-products-grid">
        {visibleProducts.map((product) => (
          <article
            key={product.id}
            className="msw-product-card"
          >
            {/* Product photography */}

            <button
              type="button"
              className="msw-product-photo"
              onClick={() =>
                openPreview(product)
              }
              aria-label={`Preview ${product.name}`}
              aria-haspopup="dialog"
            >
              <ProductImage
                key={`${product.id}-${product.image}`}
                src={product.image}
                alt={product.name}
              />

              {/* Featured product */}

              {product.featured && (
                <span className="msw-product-featured">
                  SIGNATURE PIECE
                </span>
              )}
            </button>

            {/* Product information */}

            <div className="msw-product-content">
              <span className="msw-product-category">
                {product.category}
              </span>

              <h3>
                {product.name}
              </h3>

              {/* Product colour */}

              {product.color && (
                <p
                  style={{
                    margin: "8px 0 12px",
                    color: "#604531",
                    fontSize: "12px",
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                  }}
                >
                  {product.color}
                </p>
              )}

              {/* Product description */}

              <p
                style={{
                  color: "#604531",
                  fontSize: "14px",
                  lineHeight: 1.7,
                  margin: "8px 0 18px",
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                }}
              >
                {product.description ||
                  "A beautifully selected piece from the Muhurtham Collection."}
              </p>

              {/* Product details link */}

              <Link
                to={getDetailsPath(product)}
                className="msw-product-view"
                style={{
                  textDecoration: "none",
                  display: "inline-flex",
                  alignItems: "center",
                }}
              >
                VIEW DETAILS

                <ArrowUpRight
                  size={15}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </Link>
            </div>
          </article>
        ))}
      </div>

      {/* ==================================================
          PRODUCT PREVIEW DIALOG
      ================================================== */}

      {selected && (
        <div
          className="msw-product-overlay"
          role="presentation"
          onMouseDown={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              closePreview();
            }
          }}
        >
          <div
            className="msw-product-dialog"
            role="dialog"
            aria-modal="true"
            aria-label={selected.name}
          >
            {/* Close button */}

            <button
              type="button"
              className="msw-product-close"
              aria-label="Close product preview"
              onClick={closePreview}
              autoFocus
            >
              <X
                size={22}
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </button>

            {/* ============================================
                PRODUCT PREVIEW IMAGE
            ============================================ */}

            <div className="msw-product-dialog-photo">
              <ProductImage
                key={`${selected.id}-${selected.image}`}
                src={selected.image}
                alt={selected.name}
                preview
              />
            </div>

            {/* ============================================
                PRODUCT PREVIEW CONTENT
            ============================================ */}

            <div className="msw-product-dialog-content">
              <span className="msw-products-eyebrow">
                {selected.category}
              </span>

              <h2>
                {selected.name}
              </h2>

              {/* Gold decorative divider */}

              <div
                aria-hidden="true"
                style={{
                  width: "48px",
                  height: "1px",
                  background: "#BD9866",
                  margin: "20px 0",
                }}
              />

              {/* Product colour */}

              {selected.color && (
                <p
                  style={{
                    color: "#604531",
                    fontSize: "12px",
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    marginBottom: "15px",
                  }}
                >
                  {selected.color}
                </p>
              )}

              {/* Product description */}

              <p>
                {selected.description ||
                  "Discover refined craftsmanship and timeless elegance, thoughtfully selected for your most beautiful moments."}
              </p>

              {/* Product availability */}

              <span className="msw-product-availability">
                Available in our collection
              </span>

              {/* ==========================================
                  PRODUCT ACTIONS
              ========================================== */}

              <div
                style={{
                  display: "flex",
                  gap: "12px",
                  marginTop: "25px",
                  flexWrap: "wrap",
                }}
              >
                {/* View full details */}

                <Link
                  to={getDetailsPath(selected)}
                  className="msw-product-done"
                  style={{
                    textDecoration: "none",
                    textAlign: "center",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "10px",
                  }}
                  onClick={closePreview}
                >
                  VIEW FULL PIECE

                  <ArrowUpRight
                    size={15}
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </Link>

                {/* Appointment */}

                <Link
                  to="/en/appointment"
                  className="msw-product-done"
                  style={{
                    textDecoration: "none",
                    textAlign: "center",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "10px",
                  }}
                  onClick={closePreview}
                >
                  BOOK AN APPOINTMENT

                  <ArrowUpRight
                    size={15}
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </Link>
              </div>

              {/* Continue exploring */}

              <button
                type="button"
                onClick={closePreview}
                style={{
                  marginTop: "22px",
                  paddingBottom: "4px",
                  background: "transparent",
                  border: "none",
                  borderBottom:
                    "1px solid #BD9866",
                  color: "#49301F",
                  fontSize: "11px",
                  letterSpacing: "0.1em",
                  cursor: "pointer",
                }}
              >
                CONTINUE EXPLORING
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}