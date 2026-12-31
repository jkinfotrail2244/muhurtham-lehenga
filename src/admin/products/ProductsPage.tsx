import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import type {
  ChangeEvent,
  FormEvent,
} from "react";

import {
  ArrowDownToLine,
  BadgeCheck,
  Box,
  Check,
  CircleAlert,
  Eye,
  EyeOff,
  Flower2,
  Grid2X2,
  ImagePlus,
  LayoutList,
  Package,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";

import {
  readProducts,
  saveProducts,
  useProducts,
  getProductCollectionPath,
  createUniqueProductSlug,
  getProductSlug,
  isProductPublished,
  PRODUCT_COLLECTIONS,
  productCollectionLabels,
} from "../services/productService";

import type {
  Product,
  ProductCollection,
} from "../services/productService";

import {
  useCategories,
  getCategories,
  normalizeCategory,
} from "../services/categoryService";

import type {
  AdminCategory,
} from "../services/categoryService";

import {
  confirmAction,
  notifyError,
  notifySuccess,
} from "../services/adminAlerts";

import AdminDropdown from "../components/AdminDropdown";

import "./products.css";
import "./product-update.css";

/* ==========================================================
   MUHURTHAM COLLECTION
   ADMIN PRODUCT MANAGEMENT
========================================================== */

/* ==========================================================
   TYPES
========================================================== */

type ProductDraft = {
  sku: string;
  name: string;
  category: string;
  description: string;
  collection: ProductCollection;
  color: string;
  images: string[];
  stock: string;
  image: string;
  active: boolean;
  featured: boolean;
};

type StockFilter =
  | "all"
  | "available"
  | "out"
  | "hidden";

type SortOption =
  | "newest"
  | "oldest"
  | "name"
  | "stock"
  | "featured";

type ViewMode = "grid" | "list";

type CollectionFilter =
  | ProductCollection
  | "all";

type ProductStatus = {
  label: string;
  className: "available" | "out" | "hidden";
};

/* ==========================================================
   CONFIGURATION
========================================================== */

const MAX_GALLERY_IMAGES = 4;

const MAX_FILE_SIZE =
  5 * 1024 * 1024;

const MAX_STORED_IMAGE_LENGTH = 850000;

const MAX_IMAGE_DIMENSION = 800;

const ALL_CATEGORIES = "";

const supportedImageTypes = [
  "image/png",
  "image/jpeg",
  "image/webp",
];

const collectionOptions =
  PRODUCT_COLLECTIONS.map((collection) => ({
    value: collection,
    label: productCollectionLabels[collection],
  }));

const stockOptions: {
  value: StockFilter;
  label: string;
}[] = [
  {
    value: "all",
    label: "All statuses",
  },
  {
    value: "available",
    label: "Available",
  },
  {
    value: "out",
    label: "Out of stock",
  },
  {
    value: "hidden",
    label: "Hidden",
  },
];

const sortOptions: {
  value: SortOption;
  label: string;
}[] = [
  {
    value: "newest",
    label: "Newest first",
  },
  {
    value: "oldest",
    label: "Oldest first",
  },
  {
    value: "name",
    label: "Name A–Z",
  },
  {
    value: "stock",
    label: "Lowest stock",
  },
  {
    value: "featured",
    label: "Featured pieces",
  },
];

/* ==========================================================
   CATEGORY HELPERS
========================================================== */

function getCollectionCategories(
  collection: ProductCollection,
  categories: AdminCategory[],
): AdminCategory[] {
  return categories
    .filter(
      (category) =>
        category.active &&
        category.collection ===
          productCollectionLabels[collection],
    )
    .sort(
      (a, b) =>
        a.order - b.order ||
        a.name.localeCompare(b.name),
    );
}

function findActiveCategory(
  name: string,
  collection: ProductCollection,
  categories: AdminCategory[],
) {
  return getCollectionCategories(
    collection,
    categories,
  ).find(
    (category) =>
      normalizeCategory(category.name) ===
      normalizeCategory(name),
  );
}

/* ==========================================================
   PRODUCT DRAFT HELPERS
========================================================== */

function createEmptyDraft(
  collection: ProductCollection = "lehengas",
  category = "",
): ProductDraft {
  const categories = getCategories();

  const selectedCategory =
    findActiveCategory(
      category,
      collection,
      categories,
    )?.name ||
    getCollectionCategories(
      collection,
      categories,
    )[0]?.name ||
    "";

  return {
    sku: "",
    name: "",
    category: selectedCategory,
    description: "",
    collection,
    color: "",
    images: [],
    stock: "1",
    image: "",
    active: true,
    featured: false,
  };
}

function productToDraft(
  product: Product,
): ProductDraft {
  return {
    sku: product.sku,
    name: product.name,
    category: product.category,
    description: product.description,
    collection: getProductCollectionPath(product),
    color: product.color || "",
    images: Array.from(
      new Set(product.images || []),
    ).filter(
      (image) =>
        Boolean(image) &&
        image !== product.image,
    ),
    stock: String(product.stock),
    image: product.image,
    active: product.active,
    featured: product.featured,
  };
}

function createProductId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  return `MC-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 10)}`;
}

/* ==========================================================
   IMAGE PROCESSING

   PNG remains PNG.
   Transparency and aspect ratio are preserved.
   Images are resized for browser storage.
========================================================== */

async function prepareImage(
  file: File,
): Promise<string> {
  if (!supportedImageTypes.includes(file.type)) {
    throw new Error(
      "Only PNG, JPG and WebP images are supported.",
    );
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error(
      "Please select an image smaller than 5 MB.",
    );
  }

  const objectUrl =
    URL.createObjectURL(file);

  try {
    const image = new Image();

    await new Promise<void>(
      (resolve, reject) => {
        image.onload = () => resolve();

        image.onerror = () =>
          reject(
            new Error(
              "Unable to read the selected image.",
            ),
          );

        image.src = objectUrl;
      },
    );

    if (
      !image.naturalWidth ||
      !image.naturalHeight
    ) {
      throw new Error(
        "The selected image is invalid.",
      );
    }

    const canvas =
      document.createElement("canvas");

    const context =
      canvas.getContext("2d");

    if (!context) {
      throw new Error(
        "Image processing is unavailable.",
      );
    }

    let dimension =
      MAX_IMAGE_DIMENSION;

    const outputType =
      file.type === "image/png"
        ? "image/png"
        : file.type === "image/jpeg"
          ? "image/jpeg"
          : "image/webp";

    while (dimension >= 300) {
      const ratio = Math.min(
        dimension / image.naturalWidth,
        dimension / image.naturalHeight,
        1,
      );

      canvas.width = Math.max(
        1,
        Math.round(
          image.naturalWidth * ratio,
        ),
      );

      canvas.height = Math.max(
        1,
        Math.round(
          image.naturalHeight * ratio,
        ),
      );

      context.clearRect(
        0,
        0,
        canvas.width,
        canvas.height,
      );

      if (outputType === "image/jpeg") {
        context.fillStyle = "#F8F0E5";

        context.fillRect(
          0,
          0,
          canvas.width,
          canvas.height,
        );
      }

      context.imageSmoothingEnabled = true;

      context.imageSmoothingQuality =
        "high";

      context.drawImage(
        image,
        0,
        0,
        canvas.width,
        canvas.height,
      );

      const result = canvas.toDataURL(
        outputType,
        0.8,
      );

      if (
        result.startsWith("data:image/") &&
        result.length <=
          MAX_STORED_IMAGE_LENGTH
      ) {
        return result;
      }

      dimension = Math.floor(
        dimension * 0.8,
      );
    }

    throw new Error(
      "The image is too large for browser storage. Please upload a smaller image.",
    );
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/* ==========================================================
   PRODUCT STATUS

   Hidden and out-of-stock counts are kept separate.
========================================================== */

function getProductStatus(
  product: Product,
  categories: AdminCategory[],
): ProductStatus {
  const categoryAllowed =
    isProductPublished(
      {
        ...product,
        stock: Math.max(product.stock, 1),
      },
      categories,
    );

  if (
    !product.active ||
    !categoryAllowed
  ) {
    return {
      label: "Hidden",
      className: "hidden",
    };
  }

  if (product.stock <= 0) {
    return {
      label: "Out of stock",
      className: "out",
    };
  }

  return {
    label: "Available",
    className: "available",
  };
}

/* ==========================================================
   PRODUCT IMAGE
   Includes missing-image fallback.
========================================================== */

function ProductImage({
  image,
  name,
}: {
  image: string;
  name: string;
}) {
  const [failedImage, setFailedImage] =
    useState("");

  const showImage =
    Boolean(image) &&
    failedImage !== image;

  return (
    <div className="mc-product-image">
      {showImage ? (
        <img
          src={image}
          alt={name}
          loading="lazy"
          decoding="async"
          onError={() =>
            setFailedImage(image)
          }
        />
      ) : (
        <div className="mc-product-image-placeholder">
          <Flower2
            size={36}
            strokeWidth={1.1}
          />

          <span>
            MUHURTHAM
            <small>COLLECTION</small>
          </span>
        </div>
      )}
    </div>
  );
}

/* ==========================================================
   PRODUCT STATUS BADGE
========================================================== */

function ProductStatusBadge({
  status,
}: {
  status: ProductStatus;
}) {
  return (
    <span
      className={`mc-product-status ${status.className}`}
    >
      <i />

      {status.label}
    </span>
  );
}

/* ==========================================================
   CSV HELPERS
========================================================== */

function escapeCsv(value: unknown): string {
  let text = String(value ?? "");

  const firstCharacter =
    text.trimStart().charAt(0);

  const dangerousPrefix =
    ["=", "+", "-", "@"].includes(
      firstCharacter,
    ) ||
    text.startsWith("\t") ||
    text.startsWith("\r") ||
    text.startsWith("\n");

  if (dangerousPrefix) {
    text = "'" + text;
  }

  return `"${text.replace(/"/g, '""')}"`;
}

/* ==========================================================
   MAIN PRODUCTS PAGE
========================================================== */

export default function ProductsPage() {
  const products = useProducts();

  const categories = useCategories();

  /* ========================================================
     FILTER STATE
  ======================================================== */

  const [
    collectionFilter,
    setCollectionFilter,
  ] = useState<CollectionFilter>("all");

  const [search, setSearch] =
    useState("");

  const [category, setCategory] =
    useState(ALL_CATEGORIES);

  const [
    statusFilter,
    setStatusFilter,
  ] = useState<StockFilter>("all");

  const [sort, setSort] =
    useState<SortOption>("newest");

  const [view, setView] =
    useState<ViewMode>("grid");

  /* ========================================================
     EDITOR STATE
  ======================================================== */

  const [editorOpen, setEditorOpen] =
    useState(false);

  const [editingId, setEditingId] =
    useState<string | null>(null);

  const [
    viewingId,
    setViewingId,
  ] = useState<string | null>(null);

  const [draft, setDraft] =
    useState<ProductDraft>(
      () => createEmptyDraft(),
    );

  const [
    formError,
    setFormError,
  ] = useState("");

  const [
    storageError,
    setStorageError,
  ] = useState("");

  const [
    processingImage,
    setProcessingImage,
  ] = useState(false);

  const [busy, setBusy] =
    useState(false);

  const actionLock = useRef(false);

  const uploadLock = useRef(false);

  const editingSnapshot =
    useRef<Product | null>(null);

  const dialogRef =
    useRef<HTMLElement>(null);

  const locked =
    busy || processingImage;

  const viewingProduct =
    products.find(
      (product) =>
        product.id === viewingId,
    ) ?? null;

  const modalOpen =
    editorOpen ||
    Boolean(viewingProduct);

  /* ========================================================
     MODAL KEYBOARD ACCESSIBILITY
  ======================================================== */

  useEffect(() => {
    if (!modalOpen) return;

    const previousFocus =
      document.activeElement instanceof
      HTMLElement
        ? document.activeElement
        : null;

    const dialog = dialogRef.current;

    dialog
      ?.querySelector<HTMLElement>(
        "button:not(:disabled)",
      )
      ?.focus();

    function handleKeyDown(
      event: KeyboardEvent,
    ) {
      if (
        actionLock.current ||
        uploadLock.current ||
        event.defaultPrevented
      ) {
        return;
      }

      if (event.key === "Escape") {
        const target =
          event.target;

        if (
          target instanceof HTMLElement &&
          target.closest(
            '[aria-expanded="true"]',
          )
        ) {
          return;
        }

        setEditorOpen(false);

        setViewingId(null);

        setFormError("");

        return;
      }

      if (
        event.key !== "Tab" ||
        !dialog
      ) {
        return;
      }

      const focusable =
        Array.from(
          dialog.querySelectorAll<HTMLElement>(
            [
              "button:not(:disabled)",
              "input:not(:disabled)",
              "textarea:not(:disabled)",
              "a[href]",
              '[tabindex="0"]',
            ].join(","),
          ),
        ).filter(
          (element) =>
            element.getClientRects().length > 0,
        );

      const first = focusable[0];

      const last =
        focusable[focusable.length - 1];

      if (!first || !last) return;

      if (
        event.shiftKey &&
        document.activeElement === first
      ) {
        event.preventDefault();

        last.focus();
      } else if (
        !event.shiftKey &&
        document.activeElement === last
      ) {
        event.preventDefault();

        first.focus();
      }
    }

    document.addEventListener(
      "keydown",
      handleKeyDown,
    );

    return () => {
      document.removeEventListener(
        "keydown",
        handleKeyDown,
      );

      if (
        !actionLock.current &&
        previousFocus?.isConnected
      ) {
        previousFocus.focus();
      }
    };
  }, [modalOpen]);

  /* ========================================================
     PRODUCT STATISTICS
  ======================================================== */

  const stats = useMemo(() => {
    const result = {
      total: products.length,
      available: 0,
      outOfStock: 0,
      hidden: 0,
    };

    for (const product of products) {
      const status =
        getProductStatus(
          product,
          categories,
        ).className;

      if (status === "available") {
        result.available += 1;
      } else if (status === "out") {
        result.outOfStock += 1;
      } else {
        result.hidden += 1;
      }
    }

    return result;
  }, [products, categories]);

  /* ========================================================
     CATEGORY FILTER OPTIONS
  ======================================================== */

  const filterCategories =
    useMemo(() => {
      const names = [
        ...categories
          .filter(
            (item) =>
              collectionFilter === "all" ||
              item.collection ===
                productCollectionLabels[
                  collectionFilter
                ],
          )
          .map((item) => item.name),

        ...products
          .filter(
            (product) =>
              collectionFilter === "all" ||
              getProductCollectionPath(
                product,
              ) === collectionFilter,
          )
          .map(
            (product) =>
              product.category,
          ),
      ];

      const unique =
        new Map<string, string>();

      for (const name of names) {
        if (!name.trim()) continue;

        const key =
          normalizeCategory(name);

        if (!unique.has(key)) {
          unique.set(key, name);
        }
      }

      return Array.from(
        unique.values(),
      ).sort(
        (a, b) => a.localeCompare(b),
      );
    }, [
      categories,
      products,
      collectionFilter,
    ]);

  const effectiveCategory =
    filterCategories.some(
      (item) =>
        normalizeCategory(item) ===
        normalizeCategory(category),
    )
      ? category
      : ALL_CATEGORIES;

  const draftCategories =
    getCollectionCategories(
      draft.collection,
      categories,
    );

  const draftCategoryValid =
    Boolean(
      findActiveCategory(
        draft.category,
        draft.collection,
        categories,
      ),
    );

  const draftCategoryOptions = [
    {
      value: "",
      label: "Select category",
    },
    ...draftCategories.map((item) => ({
      value: item.name,
      label: item.name,
    })),
  ];

  /* ========================================================
     FILTERING AND SORTING
  ======================================================== */

  const filteredProducts =
    useMemo(() => {
      const query =
        search.trim().toLowerCase();

      const result =
        products.filter((product) => {
          const collection =
            getProductCollectionPath(
              product,
            );

          const status =
            getProductStatus(
              product,
              categories,
            ).className;

          const matchesSearch = [
            product.name,
            product.sku,
            product.category,
            product.color || "",
            product.description,
            productCollectionLabels[
              collection
            ],
          ].some((value) =>
            String(value)
              .toLowerCase()
              .includes(query),
          );

          const matchesCollection =
            collectionFilter === "all" ||
            collectionFilter === collection;

          const matchesCategory =
            !effectiveCategory ||
            normalizeCategory(
              product.category,
            ) ===
              normalizeCategory(
                effectiveCategory,
              );

          const matchesStatus =
            statusFilter === "all" ||
            status === statusFilter;

          return (
            matchesSearch &&
            matchesCollection &&
            matchesCategory &&
            matchesStatus
          );
        });

      return result.sort(
        (a, b) => {
          switch (sort) {
            case "name":
              return a.name.localeCompare(
                b.name,
              );

            case "stock":
              return (
                a.stock - b.stock ||
                a.name.localeCompare(b.name)
              );

            case "oldest":
              return a.createdAt.localeCompare(
                b.createdAt,
              );

            case "featured":
              return (
                Number(b.featured) -
                  Number(a.featured) ||
                b.createdAt.localeCompare(
                  a.createdAt,
                )
              );

            default:
              return b.createdAt.localeCompare(
                a.createdAt,
              );
          }
        },
      );
    }, [
      products,
      categories,
      search,
      collectionFilter,
      effectiveCategory,
      statusFilter,
      sort,
    ]);

  /* ========================================================
     SWEETALERT ACTION WRAPPER
  ======================================================== */

  async function runAction(
    action: () => Promise<void>,
    editorAction = false,
  ) {
    if (
      actionLock.current ||
      uploadLock.current
    ) {
      return;
    }

    actionLock.current = true;

    setBusy(true);

    setStorageError("");

    try {
      await action();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to complete this action.";

      if (editorAction) {
        setFormError(message);
      } else {
        setStorageError(message);
      }

      await notifyError(message);
    } finally {
      actionLock.current = false;

      setBusy(false);
    }
  }

  /* ========================================================
     PRODUCT PERSISTENCE
  ======================================================== */

  function commitProducts(
    nextProducts: Product[],
  ) {
    const error =
      saveProducts(nextProducts);

    if (error) {
      throw new Error(error);
    }

    setStorageError("");
  }

  /* ========================================================
     FORM MANAGEMENT
  ======================================================== */

  function updateDraft<
    K extends keyof ProductDraft,
  >(
    key: K,
    value: ProductDraft[K],
  ) {
    setDraft((current) => ({
      ...current,
      [key]: value,
    }));

    setFormError("");
  }

  function changeCollection(
    collection: ProductCollection,
  ) {
    if (
      !PRODUCT_COLLECTIONS.includes(
        collection,
      )
    ) {
      return;
    }

    setDraft((current) => ({
      ...current,
      collection,
      category:
        getCollectionCategories(
          collection,
          categories,
        )[0]?.name || "",
    }));

    setFormError("");
  }

  function closeEditor() {
    if (
      uploadLock.current ||
      actionLock.current
    ) {
      return;
    }

    setEditorOpen(false);

    setEditingId(null);

    setFormError("");

    editingSnapshot.current = null;
  }

  /* ========================================================
     ADD PRODUCT
  ======================================================== */

  function openAddProduct() {
    const collection =
      collectionFilter === "all"
        ? "lehengas"
        : collectionFilter;

    setEditingId(null);

    editingSnapshot.current = null;

    setViewingId(null);

    setDraft(
      createEmptyDraft(
        collection,
        effectiveCategory,
      ),
    );

    setFormError("");

    setStorageError("");

    setEditorOpen(true);
  }

  /* ========================================================
     EDIT PRODUCT
  ======================================================== */

  function openEditProduct(
    product: Product,
  ) {
    editingSnapshot.current =
      product;

    setEditingId(product.id);

    setViewingId(null);

    setDraft(
      productToDraft(product),
    );

    setFormError("");

    setStorageError("");

    setEditorOpen(true);
  }

  /* ========================================================
     VIEW PRODUCT
  ======================================================== */

  function openViewProduct(
    product: Product,
  ) {
    setViewingId(product.id);

    setFormError("");
  }

  /* ========================================================
     IMAGE UPLOAD
  ======================================================== */

  async function handleImageUpload(
    event: ChangeEvent<HTMLInputElement>,
    gallery = false,
  ) {
    const input =
      event.currentTarget;

    const files =
      Array.from(input.files || []);

    input.value = "";

    if (
      !files.length ||
      uploadLock.current ||
      actionLock.current
    ) {
      return;
    }

    uploadLock.current = true;

    setProcessingImage(true);

    setFormError("");

    try {
      if (
        gallery &&
        draft.images.length +
          files.length >
          MAX_GALLERY_IMAGES
      ) {
        throw new Error(
          "You can upload a maximum of four additional images.",
        );
      }

      const preparedImages: string[] =
        [];

      for (const file of files) {
        preparedImages.push(
          await prepareImage(file),
        );
      }

      setDraft((current) => {
        if (gallery) {
          return {
            ...current,
            images: Array.from(
              new Set([
                ...current.images,
                ...preparedImages,
              ]),
            )
              .filter(
                (image) =>
                  image !== current.image,
              )
              .slice(
                0,
                MAX_GALLERY_IMAGES,
              ),
          };
        }

        const mainImage =
          preparedImages[0];

        return {
          ...current,
          image: mainImage,
          images:
            current.images.filter(
              (image) =>
                image !== mainImage,
            ),
        };
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Image upload failed.";

      setFormError(message);

      await notifyError(message);
    } finally {
      uploadLock.current = false;

      setProcessingImage(false);
    }
  }

  /* ========================================================
     REMOVE MAIN IMAGE

     Automatically promotes the first gallery image.
  ======================================================== */

  function removeMainImage() {
    setDraft((current) => ({
      ...current,
      image: current.images[0] || "",
      images: current.images.slice(1),
    }));
  }

  function makeMainImage(
    image: string,
  ) {
    setDraft((current) => ({
      ...current,
      image,
      images: Array.from(
        new Set([
          current.image,
          ...current.images,
        ]),
      )
        .filter(
          (item) =>
            Boolean(item) &&
            item !== image,
        )
        .slice(
          0,
          MAX_GALLERY_IMAGES,
        ),
    }));
  }

  function removeGalleryImage(
    image: string,
  ) {
    setDraft((current) => ({
      ...current,
      images:
        current.images.filter(
          (item) => item !== image,
        ),
    }));
  }

  /* ========================================================
     ADD / EDIT PRODUCT SAVE
  ======================================================== */

  function handleSaveProduct(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    void runAction(async () => {
      const name =
        draft.name.trim();

      const sku =
        draft.sku
          .trim()
          .toUpperCase();

      const stock =
        Number(draft.stock);

      if (!name || !sku) {
        throw new Error(
          "Product name and SKU are required.",
        );
      }

      if (
        name.length > 100 ||
        sku.length > 40
      ) {
        throw new Error(
          "Product name or SKU is too long.",
        );
      }

      if (
        draft.stock.trim() === "" ||
        !Number.isSafeInteger(stock) ||
        stock < 0
      ) {
        throw new Error(
          "Stock must be a whole number of zero or more.",
        );
      }

      if (
        !PRODUCT_COLLECTIONS.includes(
          draft.collection,
        )
      ) {
        throw new Error(
          "Select a valid collection.",
        );
      }

      /*
       * Read the latest categories before saving.
       * Prevent saving a product under a deleted,
       * inactive or incorrectly assigned category.
       */

      const latestCategories =
        getCategories();

      const selectedCategory =
        findActiveCategory(
          draft.category,
          draft.collection,
          latestCategories,
        );

      if (!selectedCategory) {
        throw new Error(
          "Select an active category belonging to this collection.",
        );
      }

      const latest =
        readProducts();

      const duplicateSku =
        latest.some(
          (product) =>
            product.sku
              .trim()
              .toUpperCase() === sku &&
            product.id !== editingId,
        );

      if (duplicateSku) {
        throw new Error(
          "This SKU is already in use.",
        );
      }

      const previous =
        editingId
          ? latest.find(
              (product) =>
                product.id === editingId,
            )
          : undefined;

      if (
        editingId &&
        !previous
      ) {
        throw new Error(
          "This product was deleted in another tab.",
        );
      }

      if (
        previous &&
        editingSnapshot.current &&
        JSON.stringify(previous) !==
          JSON.stringify(
            editingSnapshot.current,
          )
      ) {
        throw new Error(
          "This product has changed since you opened the editor. Close the editor and reopen it before saving.",
        );
      }

      const id =
        editingId ||
        createProductId();

      const image =
        draft.image ||
        draft.images[0] ||
        "";

      const images =
        Array.from(
          new Set([
            image,
            ...draft.images,
          ]),
        )
          .filter(Boolean)
          .slice(
            0,
            MAX_GALLERY_IMAGES + 1,
          );

      const product: Product = {
        ...previous,

        id,

        sku,

        name,

        category:
          selectedCategory.name,

        collection:
          draft.collection,

        description:
          draft.description
            .trim()
            .slice(0, 1000),

        color:
          draft.color
            .trim()
            .slice(0, 80),

        /*
         * Retain legacy internal price for
         * compatibility with offerService.
         *
         * No prices are displayed or edited
         * within this page.
         */

        price:
          previous?.price ?? 0,

        slug:
          previous
            ? getProductSlug(previous)
            : createUniqueProductSlug(
                name,
                latest,
                id,
              ),

        stock,

        image,

        images,

        active:
          draft.active,

        featured:
          draft.featured,

        createdAt:
          previous?.createdAt ||
          new Date().toISOString(),
      };

      const nextProducts =
        editingId
          ? latest.map(
              (item) =>
                item.id === editingId
                  ? product
                  : item,
            )
          : [product, ...latest];

      commitProducts(
        nextProducts,
      );

      const wasEditing =
        Boolean(editingId);

      setEditingId(null);

      setEditorOpen(false);

      setFormError("");

      editingSnapshot.current = null;

      await notifySuccess(
        wasEditing
          ? "Product updated"
          : "Product added",
        `${name} has been saved successfully.`,
      );
    }, true);
  }

  /* ========================================================
     DELETE PRODUCT
  ======================================================== */

  function deleteProduct(
    product: Product,
  ) {
    void runAction(async () => {
      const confirmed =
        await confirmAction(
          "Delete product?",
          `Remove "${product.name}" from your catalogue? This action cannot be undone.`,
          "Delete product",
        );

      if (!confirmed) return;

      const latest =
        readProducts();

      const current =
        latest.find(
          (item) =>
            item.id === product.id,
        );

      if (!current) {
        throw new Error(
          "This product no longer exists.",
        );
      }

      if (
        JSON.stringify(current) !==
        JSON.stringify(product)
      ) {
        throw new Error(
          "This product has changed. Review the latest details before deleting it.",
        );
      }

      commitProducts(
        latest.filter(
          (item) =>
            item.id !== product.id,
        ),
      );

      if (viewingId === product.id) {
        setViewingId(null);
      }

      await notifySuccess(
        "Product deleted",
        `${current.name} has been removed from the catalogue.`,
      );
    });
  }

  /* ========================================================
     ENABLE / HIDE PRODUCT
  ======================================================== */

  function toggleProduct(
    product: Product,
  ) {
    void runAction(async () => {
      const nextActive =
        !product.active;

      const confirmed =
        await confirmAction(
          nextActive
            ? "Enable product?"
            : "Hide product?",

          nextActive
            ? `Enable "${product.name}"? It will appear publicly when its category is active and it has stock.`
            : `Hide "${product.name}" from the public catalogue?`,

          nextActive
            ? "Enable product"
            : "Hide product",
        );

      if (!confirmed) return;

      const latest =
        readProducts();

      const current =
        latest.find(
          (item) =>
            item.id === product.id,
        );

      if (!current) {
        throw new Error(
          "This product no longer exists.",
        );
      }

      if (
        current.active !==
        product.active
      ) {
        throw new Error(
          "Product visibility has already changed. Please review the latest status.",
        );
      }

      if (
        nextActive &&
        !findActiveCategory(
          current.category,
          getProductCollectionPath(
            current,
          ),
          getCategories(),
        )
      ) {
        throw new Error(
          "Assign this product to an active category before enabling it.",
        );
      }

      const updatedProduct = {
        ...current,
        active: nextActive,
      };

      commitProducts(
        latest.map(
          (item) =>
            item.id === current.id
              ? updatedProduct
              : item,
        ),
      );

      const published =
        isProductPublished(
          updatedProduct,
          getCategories(),
        );

      await notifySuccess(
        !nextActive
          ? "Product hidden"
          : published
            ? "Product published"
            : "Product enabled",

        !nextActive
          ? "The product is hidden from the public catalogue."
          : published
            ? "The product is visible in the catalogue."
            : "The product is enabled but requires available stock before appearing publicly.",
      );
    });
  }

  /* ========================================================
     CSV EXPORT
     No price information included.
  ======================================================== */

  function exportProducts() {
    void runAction(async () => {
      const latest =
        readProducts();

      if (!latest.length) {
        throw new Error(
          "There are no products to export.",
        );
      }

      const rows = [
        [
          "SKU",
          "Product",
          "Category",
          "Collection",
          "Colour",
          "Stock",
          "Active",
          "Featured",
          "Description",
        ],

        ...latest.map(
          (product) => [
            product.sku,
            product.name,
            product.category,

            productCollectionLabels[
              getProductCollectionPath(
                product,
              )
            ],

            product.color || "",
            product.stock,
            product.active
              ? "Yes"
              : "No",
            product.featured
              ? "Yes"
              : "No",
            product.description,
          ],
        ),
      ];

      const csv =
        rows
          .map((row) =>
            row
              .map(escapeCsv)
              .join(","),
          )
          .join("\r\n");

      const blob = new Blob(
        ["\uFEFF", csv],
        {
          type: "text/csv;charset=utf-8;",
        },
      );

      const url =
        URL.createObjectURL(blob);

      const anchor =
        document.createElement("a");

      anchor.href = url;

      anchor.download =
        "muhurtham-products.csv";

      document.body.appendChild(
        anchor,
      );

      anchor.click();

      anchor.remove();

      window.setTimeout(
        () => URL.revokeObjectURL(url),
        1000,
      );

      await notifySuccess(
        "Export prepared",
        "Your product catalogue has been exported as a CSV file.",
      );
    });
  }

  /* ========================================================
     CLEAR FILTERS
  ======================================================== */

  function clearFilters() {
    setSearch("");

    setCategory(
      ALL_CATEGORIES,
    );

    setCollectionFilter(
      "all",
    );

    setStatusFilter(
      "all",
    );

    setSort(
      "newest",
    );
  }

  /* ========================================================
     REUSABLE PRODUCT ACTIONS
  ======================================================== */

  function renderProductActions(
    product: Product,
    grid = false,
  ) {
    return (
      <div
        className={
          grid
            ? "mc-product-card-actions"
            : "mc-product-table-actions"
        }
      >
        <button
          type="button"
          className={
            grid
              ? "mc-product-edit"
              : undefined
          }
          title="Edit product"
          aria-label={`Edit ${product.name}`}
          disabled={locked}
          onClick={() =>
            openEditProduct(product)
          }
        >
          <Pencil size={16} />

          {grid && "Edit"}
        </button>

        <button
          type="button"
          className="mc-product-icon-action"
          title="View product details"
          aria-label={`View ${product.name}`}
          disabled={locked}
          onClick={() =>
            openViewProduct(product)
          }
        >
          <Eye size={17} />
        </button>

        <button
          type="button"
          className="mc-product-icon-action"
          title={
            product.active
              ? "Hide product"
              : "Enable product"
          }
          aria-label={
            product.active
              ? `Hide ${product.name}`
              : `Enable ${product.name}`
          }
          disabled={locked}
          onClick={() =>
            toggleProduct(product)
          }
        >
          {product.active ? (
            <EyeOff size={17} />
          ) : (
            <BadgeCheck size={17} />
          )}
        </button>

        <button
          type="button"
          className="mc-product-icon-action delete"
          title="Delete product"
          aria-label={`Delete ${product.name}`}
          disabled={locked}
          onClick={() =>
            deleteProduct(product)
          }
        >
          <Trash2 size={17} />
        </button>
      </div>
    );
  }

  /* ========================================================
     RENDER PAGE
  ======================================================== */

  return (
    <div className="mc-products-page">
      {/* ==================================================
          PAGE HEADER
      =================================================== */}

      <section className="mc-products-header">
        <div className="mc-products-header-copy">
          <div className="mc-products-eyebrow">
            <Flower2 size={15} />

            MUHURTHAM COLLECTION · ADMIN
          </div>

          <h1>
            Product management
          </h1>

          <p>
            Manage your collections,
            products, images and availability.
          </p>
        </div>

        <div className="mc-products-header-actions">
          <button
            type="button"
            className="mc-products-export"
            disabled={locked}
            onClick={exportProducts}
          >
            <ArrowDownToLine size={18} />

            Export
          </button>

          <button
            type="button"
            className="mc-products-add"
            disabled={locked}
            onClick={openAddProduct}
          >
            <Plus size={19} />

            Add new product
          </button>
        </div>
      </section>

      {/* STORAGE ERRORS */}

      {storageError && (
        <div
          className="mc-products-error"
          role="alert"
        >
          <CircleAlert size={19} />

          <span>
            {storageError}
          </span>
        </div>
      )}

      {/* ==================================================
          PRODUCT STATISTICS
      =================================================== */}

      <section
        className="mc-products-stats"
        aria-label="Product statistics"
      >
        <div className="mc-products-stat">
          <span className="mc-products-stat-icon">
            <Package size={23} />
          </span>

          <span>
            Total products
          </span>

          <strong>
            {stats.total}
          </strong>

          <small>
            Your collection catalogue
          </small>
        </div>

        <div className="mc-products-stat">
          <span className="mc-products-stat-icon">
            <BadgeCheck size={23} />
          </span>

          <span>
            Available products
          </span>

          <strong>
            {stats.available}
          </strong>

          <small>
            Published and in stock
          </small>
        </div>

        <div className="mc-products-stat">
          <span className="mc-products-stat-icon">
            <CircleAlert size={23} />
          </span>

          <span>
            Out of stock
          </span>

          <strong>
            {stats.outOfStock}
          </strong>

          <small>
            Products requiring stock
          </small>
        </div>

        <div className="mc-products-stat">
          <span className="mc-products-stat-icon">
            <EyeOff size={23} />
          </span>

          <span>
            Hidden products
          </span>

          <strong>
            {stats.hidden}
          </strong>

          <small>
            Not visible in the catalogue
          </small>
        </div>
      </section>

      {/* ==================================================
          PRODUCT MANAGEMENT PANEL
      =================================================== */}

      <section className="mc-products-panel">
        <div className="mc-products-section-heading">
          <div className="mc-products-section-title">
            <span className="mc-products-section-icon">
              <Box size={25} />
            </span>

            <div>
              <h2>
                Your collections

                <Flower2 size={16} />
              </h2>

              <p>
                Manage your collection catalogue.
              </p>
            </div>
          </div>

          <span className="mc-products-count">
            {filteredProducts.length}{" "}
            {filteredProducts.length === 1
              ? "product"
              : "products"}
          </span>
        </div>

        {/* =================================================
            SEARCH, FILTER AND SORT
        ================================================== */}

        <div className="mc-products-toolbar">
          <label className="mc-products-search">
            <Search size={19} />

            <input
              type="search"
              value={search}
              placeholder="Search products or SKU..."
              aria-label="Search products"
              onChange={(event) =>
                setSearch(
                  event.target.value,
                )
              }
            />
          </label>

          {/* COLLECTION FILTER */}

          <div
            style={{
              minWidth: 155,
              flex: "1 1 155px",
            }}
          >
            <AdminDropdown
              label="Collection"
              value={collectionFilter}
              options={[
                {
                  value: "all",
                  label: "All collections",
                },
                ...collectionOptions,
              ]}
              onChange={(value) => {
                setCollectionFilter(
                  value as CollectionFilter,
                );

                setCategory(
                  ALL_CATEGORIES,
                );
              }}
            />
          </div>

          {/* CATEGORY FILTER */}

          <div
            style={{
              minWidth: 155,
              flex: "1 1 155px",
            }}
          >
            <AdminDropdown
              label="Category"
              value={effectiveCategory}
              options={[
                {
                  value: ALL_CATEGORIES,
                  label: "All categories",
                },

                ...filterCategories.map(
                  (item) => ({
                    value: item,
                    label: item,
                  }),
                ),
              ]}
              onChange={setCategory}
            />
          </div>

          {/* STATUS FILTER */}

          <div
            style={{
              minWidth: 145,
              flex: "1 1 145px",
            }}
          >
            <AdminDropdown
              label="Status"
              value={statusFilter}
              options={stockOptions}
              onChange={(value) =>
                setStatusFilter(
                  value as StockFilter,
                )
              }
            />
          </div>

          {/* SORT FILTER */}

          <div
            style={{
              minWidth: 145,
              flex: "1 1 145px",
            }}
          >
            <AdminDropdown
              label="Sort by"
              value={sort}
              options={sortOptions}
              onChange={(value) =>
                setSort(
                  value as SortOption,
                )
              }
            />
          </div>

          {/* VIEW SWITCHER */}

          <div className="mc-products-view-switch">
            <button
              type="button"
              title="Grid view"
              aria-label="Grid view"
              aria-pressed={view === "grid"}
              className={
                view === "grid"
                  ? "active"
                  : ""
              }
              onClick={() =>
                setView("grid")
              }
            >
              <Grid2X2 size={19} />
            </button>

            <button
              type="button"
              title="List view"
              aria-label="List view"
              aria-pressed={view === "list"}
              className={
                view === "list"
                  ? "active"
                  : ""
              }
              onClick={() =>
                setView("list")
              }
            >
              <LayoutList size={19} />
            </button>
          </div>
        </div>

        {/* =================================================
            GRID VIEW
        ================================================== */}

        {view === "grid" &&
          filteredProducts.length > 0 && (
            <div className="mc-products-grid">
              {filteredProducts.map(
                (product) => {
                  const status =
                    getProductStatus(
                      product,
                      categories,
                    );

                  return (
                    <article
                      key={product.id}
                      className="mc-product-card"
                    >
                      <div className="mc-product-card-image">
                        <ProductImage
                          image={
                            product.image
                          }
                          name={
                            product.name
                          }
                        />

                        {product.featured && (
                          <span className="mc-product-featured">
                            <Sparkles size={13} />

                            Featured
                          </span>
                        )}
                      </div>

                      <div className="mc-product-card-body">
                        <span className="mc-product-category">
                          {
                            productCollectionLabels[
                              getProductCollectionPath(
                                product,
                              )
                            ]
                          }

                          {" · "}

                          {product.category}
                        </span>

                        <h3>
                          {product.name}
                        </h3>

                        <p className="mc-product-sku">
                          {product.sku}
                        </p>

                        {product.color && (
                          <p className="mc-product-sku">
                            {product.color}
                          </p>
                        )}

                        <div className="mc-product-card-meta">
                          <ProductStatusBadge
                            status={status}
                          />

                          <span>
                            Stock:{" "}
                            {product.stock}
                          </span>
                        </div>

                        {renderProductActions(
                          product,
                          true,
                        )}
                      </div>
                    </article>
                  );
                },
              )}
            </div>
          )}

        {/* =================================================
            LIST VIEW
        ================================================== */}

        {view === "list" &&
          filteredProducts.length > 0 && (
            <div className="mc-products-table-wrapper">
              <table className="mc-products-table">
                <thead>
                  <tr>
                    <th scope="col">
                      Product
                    </th>

                    <th scope="col">
                      Category
                    </th>

                    <th scope="col">
                      Collection
                    </th>

                    <th scope="col">
                      Stock
                    </th>

                    <th scope="col">
                      Status
                    </th>

                    <th scope="col">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredProducts.map(
                    (product) => (
                      <tr key={product.id}>
                        <td>
                          <div className="mc-product-table-info">
                            <div className="mc-product-table-image">
                              <ProductImage
                                image={
                                  product.image
                                }
                                name={
                                  product.name
                                }
                              />
                            </div>

                            <span>
                              <strong>
                                {product.name}
                              </strong>

                              <small>
                                {product.sku}
                              </small>
                            </span>
                          </div>
                        </td>

                        <td>
                          {product.category}
                        </td>

                        <td>
                          {
                            productCollectionLabels[
                              getProductCollectionPath(
                                product,
                              )
                            ]
                          }
                        </td>

                        <td>
                          {product.stock}
                        </td>

                        <td>
                          <ProductStatusBadge
                            status={getProductStatus(
                              product,
                              categories,
                            )}
                          />
                        </td>

                        <td>
                          {renderProductActions(
                            product,
                          )}
                        </td>
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
          )}

        {/* =================================================
            EMPTY STATE
        ================================================== */}

        {filteredProducts.length === 0 && (
          <div className="mc-products-empty">
            <span>
              <Package size={33} />
            </span>

            <h3>
              No products found
            </h3>

            <p>
              {products.length === 0
                ? "Add your first product to begin managing your catalogue."
                : "No products match your current search or filters."}
            </p>

            <button
              type="button"
              onClick={
                products.length === 0
                  ? openAddProduct
                  : clearFilters
              }
            >
              {products.length === 0
                ? "Add product"
                : "Clear filters"}
            </button>
          </div>
        )}
      </section>

      {/* ==================================================
          ADD / EDIT PRODUCT MODAL
      =================================================== */}

      {editorOpen && (
        <div
          className="mc-product-modal-overlay"
          onMouseDown={(event) => {
            if (
              event.target ===
                event.currentTarget &&
              !locked
            ) {
              closeEditor();
            }
          }}
        >
          <section
            ref={dialogRef}
            className="mc-product-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mc-product-modal-title"
          >
            <div className="mc-product-modal-header">
              <div>
                <span className="mc-products-eyebrow">
                  COLLECTION MANAGEMENT
                </span>

                <h2 id="mc-product-modal-title">
                  {editingId
                    ? "Edit product"
                    : "Add new product"}
                </h2>
              </div>

              <button
                type="button"
                className="mc-product-modal-close"
                aria-label="Close product form"
                disabled={locked}
                onClick={closeEditor}
              >
                <X size={21} />
              </button>
            </div>

            <form
              onSubmit={
                handleSaveProduct
              }
            >
              <fieldset
                className="mc-product-modal-body"
                disabled={locked}
                style={{
                  border: 0,
                  margin: 0,
                  minWidth: 0,
                }}
              >
                {/* =========================================
                    PRODUCT IMAGE MANAGEMENT
                ========================================== */}

                <div className="mc-product-form-image-section">
                  <span className="mc-product-form-label">
                    Main product image
                  </span>

                  <div className="mc-product-form-image-preview">
                    {draft.image ? (
                      <ProductImage
                        image={draft.image}
                        name={
                          draft.name ||
                          "Product preview"
                        }
                      />
                    ) : (
                      <>
                        <ImagePlus size={32} />

                        <span>
                          No image selected
                        </span>
                      </>
                    )}
                  </div>

                  <div className="mc-product-image-options">
                    <label className="mc-product-upload-button">
                      <Upload size={16} />

                      {processingImage
                        ? "Processing..."
                        : "Upload image"}

                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        disabled={locked}
                        onChange={(event) =>
                          void handleImageUpload(
                            event,
                          )
                        }
                      />
                    </label>

                    {draft.image && (
                      <button
                        type="button"
                        className="mc-product-remove-image"
                        disabled={locked}
                        onClick={
                          removeMainImage
                        }
                      >
                        Remove image
                      </button>
                    )}
                  </div>

                  {/* GALLERY IMAGES */}

                  <span className="mc-product-form-label">
                    Additional images (
                    {draft.images.length}/
                    {MAX_GALLERY_IMAGES})
                  </span>

                  <div className="mc-product-gallery">
                    {draft.images.map(
                      (image, index) => (
                        <div key={image}>
                          <img
                            src={image}
                            alt={`Additional image ${index + 1}`}
                          />

                          <button
                            type="button"
                            disabled={locked}
                            aria-label={`Remove image ${index + 1}`}
                            onClick={() =>
                              removeGalleryImage(
                                image,
                              )
                            }
                          >
                            <X size={15} />
                          </button>
                        </div>
                      ),
                    )}
                  </div>

                  {draft.images.length > 0 && (
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: 6,
                        marginBottom: 12,
                      }}
                    >
                      {draft.images.map(
                        (image, index) => (
                          <button
                            key={image}
                            type="button"
                            className="mc-product-cancel"
                            disabled={locked}
                            onClick={() =>
                              makeMainImage(
                                image,
                              )
                            }
                          >
                            Use image{" "}
                            {index + 1}{" "}
                            as cover
                          </button>
                        ),
                      )}
                    </div>
                  )}

                  <label className="mc-product-upload-button">
                    <ImagePlus size={16} />

                    Add gallery images

                    <input
                      type="file"
                      multiple
                      accept="image/png,image/jpeg,image/webp"
                      disabled={
                        locked ||
                        draft.images.length >=
                          MAX_GALLERY_IMAGES
                      }
                      onChange={(event) =>
                        void handleImageUpload(
                          event,
                          true,
                        )
                      }
                    />
                  </label>

                  <p className="mc-product-upload-note">
                    PNG, JPG or WebP.
                    Maximum 5 MB per original image.
                    Images are optimized for storage.
                  </p>
                </div>

                {/* =========================================
                    PRODUCT INFORMATION
                ========================================== */}

                <div className="mc-product-form-fields">
                  <div className="mc-product-form-field">
                    <label htmlFor="product-name">
                      Product name *
                    </label>

                    <input
                      id="product-name"
                      type="text"
                      required
                      maxLength={100}
                      value={draft.name}
                      placeholder="e.g. Royal Bridal Lehenga"
                      onChange={(event) =>
                        updateDraft(
                          "name",
                          event.target.value,
                        )
                      }
                    />
                  </div>

                  {/* SKU */}

                  <div className="mc-product-form-field">
                    <label htmlFor="product-sku">
                      Product code / SKU *
                    </label>

                    <input
                      id="product-sku"
                      type="text"
                      required
                      maxLength={40}
                      value={draft.sku}
                      placeholder="MC-BR-005"
                      onChange={(event) =>
                        updateDraft(
                          "sku",
                          event.target.value,
                        )
                      }
                    />
                  </div>

                  {/* COLLECTION AND CATEGORY */}

                  <div className="mc-product-form-row">
                    <div className="mc-product-form-field">
                      <AdminDropdown
                        label="Collection *"
                        value={draft.collection}
                        options={collectionOptions}
                        disabled={locked}
                        onChange={(value) =>
                          changeCollection(
                            value as ProductCollection,
                          )
                        }
                      />
                    </div>

                    <div className="mc-product-form-field">
                      <AdminDropdown
                        label="Category *"
                        value={
                          draftCategoryValid
                            ? findActiveCategory(
                                draft.category,
                                draft.collection,
                                categories,
                              )?.name || ""
                            : ""
                        }
                        options={
                          draftCategoryOptions
                        }
                        disabled={
                          locked ||
                          draftCategories.length === 0
                        }
                        onChange={(value) =>
                          updateDraft(
                            "category",
                            value,
                          )
                        }
                      />

                      {draftCategories.length === 0 && (
                        <p
                          style={{
                            color: "#8B382B",
                            fontSize: 12,
                          }}
                          role="alert"
                        >
                          No active categories.
                          Add one in Category Management.
                        </p>
                      )}

                      {draft.category &&
                        !draftCategoryValid &&
                        draftCategories.length > 0 && (
                          <p
                            style={{
                              color: "#8B382B",
                              fontSize: 12,
                            }}
                          >
                            Previous category:
                            {" "}
                            {draft.category}.
                            Select an active category.
                          </p>
                        )}
                    </div>
                  </div>

                  {/* COLOUR AND STOCK */}

                  <div className="mc-product-form-row">
                    <div className="mc-product-form-field">
                      <label htmlFor="product-color">
                        Colour
                      </label>

                      <input
                        id="product-color"
                        type="text"
                        maxLength={80}
                        value={draft.color}
                        placeholder="e.g. Ivory Gold"
                        onChange={(event) =>
                          updateDraft(
                            "color",
                            event.target.value,
                          )
                        }
                      />
                    </div>

                    <div className="mc-product-form-field">
                      <label htmlFor="product-stock">
                        Stock quantity *
                      </label>

                      <input
                        id="product-stock"
                        type="number"
                        min={0}
                        step={1}
                        required
                        value={draft.stock}
                        onChange={(event) =>
                          updateDraft(
                            "stock",
                            event.target.value,
                          )
                        }
                      />
                    </div>
                  </div>

                  {/* DESCRIPTION */}

                  <div className="mc-product-form-field">
                    <label htmlFor="product-description">
                      Product description
                    </label>

                    <textarea
                      id="product-description"
                      rows={5}
                      maxLength={1000}
                      value={draft.description}
                      placeholder="Describe your product..."
                      onChange={(event) =>
                        updateDraft(
                          "description",
                          event.target.value,
                        )
                      }
                    />

                    <small
                      style={{
                        color: "#806E5E",
                        textAlign: "right",
                      }}
                    >
                      {draft.description.length}/1000
                    </small>
                  </div>

                  {/* PRODUCT VISIBILITY */}

                  <div className="mc-product-form-options">
                    <label>
                      <input
                        type="checkbox"
                        checked={draft.active}
                        onChange={(event) =>
                          updateDraft(
                            "active",
                            event.target.checked,
                          )
                        }
                      />

                      <span>
                        Publish product

                        <small>
                          Visible when in stock
                          and its category is active.
                        </small>
                      </span>
                    </label>

                    <label>
                      <input
                        type="checkbox"
                        checked={draft.featured}
                        onChange={(event) =>
                          updateDraft(
                            "featured",
                            event.target.checked,
                          )
                        }
                      />

                      <span>
                        Featured product

                        <small>
                          Highlight this item
                          within its collection.
                        </small>
                      </span>
                    </label>
                  </div>
                </div>
              </fieldset>

              {/* FORM ERROR */}

              {formError && (
                <div
                  className="mc-products-error mc-product-form-error"
                  role="alert"
                >
                  <CircleAlert size={18} />

                  {formError}
                </div>
              )}

              {/* MODAL FOOTER */}

              <div className="mc-product-modal-footer">
                <button
                  type="button"
                  className="mc-product-cancel"
                  disabled={locked}
                  onClick={closeEditor}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="mc-product-save"
                  disabled={
                    locked ||
                    draftCategories.length === 0
                  }
                >
                  <Check size={18} />

                  {processingImage
                    ? "Processing image..."
                    : busy
                      ? "Saving..."
                      : editingId
                        ? "Save changes"
                        : "Add product"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* ==================================================
          VIEW PRODUCT DETAILS MODAL
      =================================================== */}

      {viewingProduct && !editorOpen && (
        <div
          className="mc-product-modal-overlay"
          onMouseDown={(event) => {
            if (
              event.target ===
                event.currentTarget &&
              !locked
            ) {
              setViewingId(null);
            }
          }}
        >
          <section
            ref={dialogRef}
            className="mc-product-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mc-view-product-title"
          >
            <div className="mc-product-modal-header">
              <div>
                <span className="mc-products-eyebrow">
                  PRODUCT DETAILS
                </span>

                <h2 id="mc-view-product-title">
                  {viewingProduct.name}
                </h2>
              </div>

              <button
                type="button"
                className="mc-product-modal-close"
                aria-label="Close product details"
                disabled={locked}
                onClick={() =>
                  setViewingId(null)
                }
              >
                <X size={21} />
              </button>
            </div>

            <div className="mc-product-modal-body">
              {/* VIEW IMAGES */}

              <div className="mc-product-form-image-section">
                <div className="mc-product-form-image-preview">
                  <ProductImage
                    image={
                      viewingProduct.image
                    }
                    name={
                      viewingProduct.name
                    }
                  />
                </div>

                <div className="mc-product-gallery">
                  {Array.from(
                    new Set(
                      viewingProduct.images || [],
                    ),
                  )
                    .filter(
                      (image) =>
                        image &&
                        image !==
                          viewingProduct.image,
                    )
                    .map((image, index) => (
                      <div key={image}>
                        <ProductImage
                          image={image}
                          name={`Product image ${index + 2}`}
                        />
                      </div>
                    ))}
                </div>
              </div>

              {/* VIEW DETAILS */}

              <div className="mc-product-form-fields">
                <ProductStatusBadge
                  status={getProductStatus(
                    viewingProduct,
                    categories,
                  )}
                />

                <dl
                  style={{
                    display: "grid",
                    gap: 14,
                    color: "#49301F",
                  }}
                >
                  {[
                    [
                      "Product name",
                      viewingProduct.name,
                    ],

                    [
                      "SKU",
                      viewingProduct.sku,
                    ],

                    [
                      "Collection",
                      productCollectionLabels[
                        getProductCollectionPath(
                          viewingProduct,
                        )
                      ],
                    ],

                    [
                      "Category",
                      viewingProduct.category,
                    ],

                    [
                      "Colour",
                      viewingProduct.color ||
                        "Not specified",
                    ],

                    [
                      "Stock",
                      String(viewingProduct.stock),
                    ],

                    [
                      "Visibility",
                      viewingProduct.active
                        ? "Enabled"
                        : "Hidden",
                    ],

                    [
                      "Featured",
                      viewingProduct.featured
                        ? "Yes"
                        : "No",
                    ],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      style={{
                        borderBottom:
                          "1px solid #D8C9B7",
                        paddingBottom: 10,
                      }}
                    >
                      <dt
                        style={{
                          fontSize: 12,
                          color: "#806E5E",
                        }}
                      >
                        {label}
                      </dt>

                      <dd
                        style={{
                          margin: "5px 0 0",
                          overflowWrap: "anywhere",
                        }}
                      >
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="mc-product-form-field">
                  <span className="mc-product-form-label">
                    Product description
                  </span>

                  <p
                    style={{
                      lineHeight: 1.7,
                      color: "#604531",
                      whiteSpace: "pre-wrap",
                      overflowWrap: "anywhere",
                    }}
                  >
                    {viewingProduct.description ||
                      "No description added."}
                  </p>
                </div>
              </div>
            </div>

            {/* VIEW FOOTER */}

            <div className="mc-product-modal-footer">
              <button
                type="button"
                className="mc-product-cancel"
                disabled={locked}
                onClick={() =>
                  setViewingId(null)
                }
              >
                Close
              </button>

              <button
                type="button"
                className="mc-product-save"
                disabled={locked}
                onClick={() =>
                  openEditProduct(
                    viewingProduct,
                  )
                }
              >
                <Pencil size={17} />

                Edit product
              </button>
            </div>
          </section>
        </div>
      )}

      {/* ==================================================
          STORAGE INFORMATION
      =================================================== */}

      <p className="mc-products-footnote">
        Product changes update connected
        storefront components in this browser.
        Shared online storage is required
        to synchronize other devices.
      </p>
    </div>
  );
}