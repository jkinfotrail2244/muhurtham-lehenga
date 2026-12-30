import { useEffect, useState } from "react";

/* ==========================================================
   WEBSITE CONTENT TYPES
========================================================== */

export type WebsiteSection =
  | "home"
  | "collections"
  | "lehengas"
  | "sarees"
  | "sherwanis"
  | "anarkalis"
  | "jewellery"
  | "our-story"
  | "showroom"
  | "appointment"
  | "contact"
  | "layout";

export type ContentFieldType =
  | "text"
  | "textarea"
  | "image"
  | "video"
  | "url";

export type ContentField = {
  key: string;
  label: string;
  type: ContentFieldType;
  defaultValue?: string;
};

export type ContentValues = Record<string, string>;

type SectionDefinition = {
  title: string;
  description: string;
  fields: ContentField[];
};

type ContentRecord = {
  section: WebsiteSection;
  values: ContentValues;
  updatedAt: string;
};

/* ==========================================================
   FIELD HELPERS
========================================================== */

const image = (
  key: string,
  label: string,
  defaultValue = "",
): ContentField => ({
  key,
  label,
  type: "image",
  defaultValue,
});

const text = (
  key: string,
  label: string,
): ContentField => ({
  key,
  label,
  type: "text",
});

const textarea = (
  key: string,
  label: string,
): ContentField => ({
  key,
  label,
  type: "textarea",
});

const video = (
  key: string,
  label: string,
): ContentField => ({
  key,
  label,
  type: "video",
});

const url = (
  key: string,
  label: string,
): ContentField => ({
  key,
  label,
  type: "url",
});

/* ==========================================================
   SHARED COLLECTION FIELDS
========================================================== */

function collectionFields(
  heroImage = "",
  editorialImage = "",
): ContentField[] {
  return [
    image("heroImage", "Hero cover image", heroImage),
    text("heroTitle", "Hero heading"),
    textarea("heroDescription", "Hero description"),

    image(
      "editorialImage",
      "Editorial image",
      editorialImage,
    ),

    text("editorialTitle", "Editorial heading"),
    textarea(
      "editorialDescription",
      "Editorial description",
    ),

    text("appointmentTitle", "Appointment heading"),

    textarea(
      "appointmentDescription",
      "Appointment description",
    ),
  ];
}

/* ==========================================================
   COMPLETE WEBSITE CONTENT CONFIGURATION
========================================================== */

export const websiteSections: Record<
  WebsiteSection,
  SectionDefinition
> = {
  home: {
    title: "Home Page",
    description: "Manage the homepage content and visuals.",

    fields: [
      image("heroImage", "Main hero image"),
      text("heroTitle", "Hero heading"),
      textarea("heroDescription", "Hero description"),

      image("experienceImage1", "Experience photograph 1"),
      video("experienceVideo1", "Experience video 1"),
      image("experienceImage2", "Experience photograph 2"),
      video("experienceVideo2", "Experience video 2"),

      image("lehengaImage", "Lehenga collection image"),
      image("sareeImage", "Saree collection image"),
      image("sherwaniImage", "Sherwani collection image"),
      image("anarkaliImage", "Anarkali collection image"),
      image("jewelleryImage", "Jewellery collection image"),

      text("experienceTitle", "Experience heading"),
      textarea(
        "experienceDescription",
        "Experience description",
      ),
    ],
  },

  collections: {
    title: "Collections Page",
    description: "Manage collection cover images and content.",

    fields: [
      image("heroImage", "Collections hero image"),
      text("heroTitle", "Hero heading"),
      textarea("heroDescription", "Hero description"),

      image(
        "lehengaCover",
        "Lehenga collection cover",
        "/images/collectionpage1.png",
      ),

      image("sareeCover", "Saree collection cover"),

      image(
        "sherwaniCover",
        "Sherwani collection cover",
        "/images/collectionpage3.png",
      ),

      image("anarkaliCover", "Anarkali collection cover"),
      image("jewelleryCover", "Jewellery collection cover"),

      image("editorialImage", "Editorial collection image"),
      text("editorialTitle", "Editorial heading"),
      textarea("editorialDescription", "Editorial description"),
    ],
  },

  lehengas: {
    title: "Lehenga Collection",
    description: "Manage Lehenga banners and collection content.",

    fields: [
      ...collectionFields("/images/lehengas-hero.png"),

      image("bridalHeroImage", "Bridal Lehengas hero"),
      image("occasionHeroImage", "Guest Lehengas hero"),

      text("bridalTitle", "Bridal heading"),
      textarea("bridalDescription", "Bridal description"),

      text("occasionTitle", "Guest heading"),
      textarea("occasionDescription", "Guest description"),
    ],
  },

  sarees: {
    title: "Saree Collection",
    description: "Manage Saree banners and collection content.",

    fields: [
      ...collectionFields(),

      image("bridalHeroImage", "Bridal Sarees hero"),
      image("occasionHeroImage", "Occasion Sarees hero"),

      text("bridalTitle", "Bridal heading"),
      textarea("bridalDescription", "Bridal description"),

      text("occasionTitle", "Occasion heading"),
      textarea("occasionDescription", "Occasion description"),
    ],
  },

  sherwanis: {
    title: "Sherwani Collection",
    description: "Manage Sherwani banners and collection content.",

    fields: [
      ...collectionFields(
        "/images/collectionpage3.png",
        "/images/sherwani-collection.png",
      ),

      image(
        "groomHeroImage",
        "Groom Sherwanis hero",
        "/images/sherwani-collection.png",
      ),

      image(
        "occasionHeroImage",
        "Occasion Sherwanis hero",
        "/images/collectionpage3.png",
      ),

      text("groomTitle", "Groom heading"),
      textarea("groomDescription", "Groom description"),

      text("occasionTitle", "Occasion heading"),
      textarea("occasionDescription", "Occasion description"),
    ],
  },

  anarkalis: {
    title: "Anarkali Collection",
    description: "Manage Anarkali collection visuals and content.",

    fields: collectionFields(
      "/images/anarkali-hero.png",
    ),
  },

  jewellery: {
    title: "Jewellery Collection",
    description: "Manage Jewellery collection visuals and content.",

    fields: [
      ...collectionFields(
        "/images/jewellery-hero.png",
        "/images/jewellery-hero.png",
      ),

      image("bridalHeroImage", "Bridal Jewellery hero"),
      image("necklacesHeroImage", "Necklace Sets hero"),
      image("earringsHeroImage", "Earrings hero"),
      image("banglesHeroImage", "Bangles & Bracelets hero"),
      image("maangTikkaHeroImage", "Maang Tikka hero"),
      image("accessoriesHeroImage", "Accessories hero"),
    ],
  },

  "our-story": {
    title: "Our Story",
    description: "Manage the brand story and founder information.",

    fields: [
      image("heroImage", "Story hero image"),
      text("heroTitle", "Hero heading"),
      textarea("heroDescription", "Hero description"),

      image("founderImage", "Founder photograph"),
      image("signatureImage", "Founder signature image"),

      text("storyTitle", "Story heading"),
      textarea("storyParagraph1", "First paragraph"),
      textarea("storyParagraph2", "Second paragraph"),
      textarea("storyParagraph3", "Third paragraph"),

      text("founderName", "Founder name"),
      text("founderRole", "Founder role"),

      textarea("closingQuote", "Closing quotation"),
    ],
  },

  showroom: {
    title: "Showroom",
    description: "Manage showroom photographs and information.",

    fields: [
      image("heroImage", "Showroom hero image"),
      text("heroTitle", "Hero heading"),
      textarea("heroDescription", "Hero description"),

      image("showroomImage1", "First showroom photograph"),
      image("showroomImage2", "Second showroom photograph"),

      text("sectionTitle", "Section heading"),
      textarea("sectionDescription", "Section description"),

      text("appointmentTitle", "Appointment heading"),
    ],
  },

  appointment: {
    title: "Appointment Page",
    description: "Manage appointment page visuals and service content.",

    fields: [
      image(
        "heroImage",
        "Appointment hero image",
        "/images/appointment-hero.png",
      ),

      text("heroTitle", "Hero heading"),
      textarea("heroDescription", "Hero description"),

      image(
        "showroomImage",
        "Showroom Visit image",
        "/images/appointment-showroom.png",
      ),

      text("showroomTitle", "Showroom Visit title"),
      text("showroomDuration", "Showroom Visit duration"),
      text("showroomFee", "Showroom Visit fee"),
      textarea("showroomDescription", "Showroom Visit description"),

      image(
        "bridalImage",
        "Bridal Appointment image",
        "/images/appointment-bridal.png",
      ),

      text("bridalTitle", "Bridal appointment title"),
      text("bridalDuration", "Bridal appointment duration"),
      text("bridalFee", "Bridal appointment fee"),
      textarea("bridalDescription", "Bridal appointment description"),

      image(
        "signatureImage",
        "Signature Experience image",
        "/images/appointment-signature.png",
      ),

      text("signatureTitle", "Signature Experience title"),
      text("signatureDuration", "Signature Experience duration"),
      text("signatureFee", "Signature Experience fee"),

      textarea(
        "signatureDescription",
        "Signature Experience description",
      ),

      textarea("signatureCredit", "Signature Experience credit"),

      textarea("cancellationPolicy", "Cancellation policy"),
    ],
  },

  contact: {
    title: "Contact & Location",
    description: "Manage showroom contact details and social links.",

    fields: [
      image("heroImage", "Contact hero image"),
      text("heroTitle", "Hero heading"),
      textarea("heroDescription", "Hero description"),

      image("locationImage", "Location map image"),

      text("companyName", "Company name"),
      textarea("address", "Showroom address"),
      text("parking", "Parking information"),
      text("openingInformation", "Opening information"),

      text("email", "Email address"),
      text("telephone", "Telephone number"),

      url("directionsUrl", "Google Maps directions link"),
      url("instagramUrl", "Instagram link"),
      url("tiktokUrl", "TikTok link"),

      url("reviewsUrl", "Google Reviews link"),
      url("reviewWriteUrl", "Write a review link"),
    ],
  },

  layout: {
    title: "Header & Footer",

    description:
      "Manage shared website branding and footer information.",

    fields: [
      image("headerLogo", "Header logo image"),
      image("footerLogo", "Footer logo image"),
      image("loadingLogo", "Loading screen logo image"),

      text("brandName", "Brand name"),
      text("brandSubtitle", "Brand subtitle"),
      text("establishedYear", "Established year"),

      text("announcementText", "Announcement ticker"),
      textarea("footerDescription", "Footer description"),
      textarea("footerAddress", "Footer address"),

      url("instagramUrl", "Instagram link"),
      url("tiktokUrl", "TikTok link"),

      text("copyrightText", "Copyright text"),
    ],
  },
};

/* ==========================================================
   INDEXEDDB DATABASE

   Browser-local development storage.
   Replace this layer with backend API calls for production.
========================================================== */

const DATABASE_NAME = "muhurtham-website-content";
const DATABASE_VERSION = 1;
const STORE_NAME = "website-content";

const CONTENT_EVENT = "muhurtham:website-content-changed";

const contentChannel =
  typeof window !== "undefined" &&
  typeof BroadcastChannel !== "undefined"
    ? new BroadcastChannel("muhurtham-website-content")
    : null;

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(
        new Error("Browser storage is unavailable."),
      );

      return;
    }

    const request = indexedDB.open(
      DATABASE_NAME,
      DATABASE_VERSION,
    );

    request.onupgradeneeded = () => {
      const database = request.result;

      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, {
          keyPath: "section",
        });
      }
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject(
        request.error ||
          new Error("Unable to open website storage."),
      );
    };
  });
}

/* ==========================================================
   READ WEBSITE CONTENT
========================================================== */

export async function getWebsiteContent(
  section: WebsiteSection,
): Promise<ContentValues> {
  const database = await openDatabase();

  try {
    return await new Promise<ContentValues>(
      (resolve, reject) => {
        const transaction = database.transaction(
          STORE_NAME,
          "readonly",
        );

        const request = transaction
          .objectStore(STORE_NAME)
          .get(section);

        request.onsuccess = () => {
          const record =
            request.result as ContentRecord | undefined;

          resolve(record?.values ?? {});
        };

        request.onerror = () => {
          reject(request.error);
        };

        transaction.onabort = () => {
          reject(transaction.error);
        };
      },
    );
  } finally {
    database.close();
  }
}

/* ==========================================================
   SAVE WEBSITE CONTENT
========================================================== */

export async function saveWebsiteContent(
  section: WebsiteSection,
  values: ContentValues,
): Promise<void> {
  const allowedKeys = new Set(
    websiteSections[section].fields.map(
      (field) => field.key,
    ),
  );

  const cleanedValues = Object.fromEntries(
    Object.entries(values).filter(
      ([key, value]) =>
        allowedKeys.has(key) &&
        typeof value === "string" &&
        value.trim() !== "",
    ),
  );

  const database = await openDatabase();

  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(
        STORE_NAME,
        "readwrite",
      );

      const record: ContentRecord = {
        section,
        values: cleanedValues,
        updatedAt: new Date().toISOString(),
      };

      transaction.oncomplete = () => resolve();

      transaction.onerror = () =>
        reject(transaction.error);

      transaction.onabort = () =>
        reject(transaction.error);

      transaction.objectStore(STORE_NAME).put(record);
    });
  } finally {
    database.close();
  }

  window.dispatchEvent(
    new CustomEvent(CONTENT_EVENT, {
      detail: section,
    }),
  );

  contentChannel?.postMessage(section);
}

/* ==========================================================
   RESET WEBSITE CONTENT
========================================================== */

export async function resetWebsiteContent(
  section: WebsiteSection,
): Promise<void> {
  await saveWebsiteContent(section, {});
}

/* ==========================================================
   WEBSITE CONTENT REACT HOOK
========================================================== */

export function useWebsiteContent(
  section: WebsiteSection,
) {
  const [state, setState] = useState<{
    section: WebsiteSection;
    values: ContentValues;
    loading: boolean;
    error: string | null;
  }>({
    section,
    values: {},
    loading: true,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;
    let requestNumber = 0;

    async function load() {
      const currentRequest = ++requestNumber;

      try {
        const values = await getWebsiteContent(section);

        if (
          !cancelled &&
          currentRequest === requestNumber
        ) {
          setState({
            section,
            values,
            loading: false,
            error: null,
          });
        }
      } catch (error) {
        if (
          !cancelled &&
          currentRequest === requestNumber
        ) {
          setState({
            section,
            values: {},
            loading: false,
            error:
              error instanceof Error
                ? error.message
                : "Unable to load website content.",
          });
        }
      }
    }

    function handleChange(event: Event) {
      const changedSection =
        (event as CustomEvent<WebsiteSection>).detail;

      if (changedSection === section) {
        void load();
      }
    }

    function handleBroadcast(event: MessageEvent) {
      if (event.data === section) {
        void load();
      }
    }

    void load();

    window.addEventListener(
      CONTENT_EVENT,
      handleChange,
    );

    contentChannel?.addEventListener(
      "message",
      handleBroadcast,
    );

    return () => {
      cancelled = true;

      window.removeEventListener(
        CONTENT_EVENT,
        handleChange,
      );

      contentChannel?.removeEventListener(
        "message",
        handleBroadcast,
      );
    };
  }, [section]);

  const isCurrentSection =
    state.section === section;

  return {
    values: isCurrentSection ? state.values : {},
    loading: !isCurrentSection || state.loading,
    error: isCurrentSection ? state.error : null,
  };
}

/* ==========================================================
   STOREFRONT CONTENT RESOLVER
========================================================== */

export function resolveContent(
  values: ContentValues,
  key: string,
  fallback: string,
): string {
  return values[key]?.trim() || fallback;
}

/* ==========================================================
   MEDIA UPLOAD HELPER
========================================================== */

export function readMediaFile(
  file: File,
  type: "image" | "video",
): Promise<string> {
  const allowedImages = [
    "image/png",
    "image/jpeg",
    "image/webp",
    "image/gif",
    "image/avif",
  ];

  const allowedVideos = [
    "video/mp4",
    "video/webm",
    "video/quicktime",
  ];

  const allowedTypes =
    type === "image"
      ? allowedImages
      : allowedVideos;

  if (!allowedTypes.includes(file.type)) {
    return Promise.reject(
      new Error(`Unsupported ${type} format.`),
    );
  }

  const maximumSize =
    type === "image"
      ? 10 * 1024 * 1024
      : 25 * 1024 * 1024;

  if (file.size > maximumSize) {
    return Promise.reject(
      new Error(
        type === "image"
          ? "Image must be smaller than 10 MB."
          : "Video must be smaller than 25 MB.",
      ),
    );
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Unable to read media."));
      }
    };

    reader.onerror = () => {
      reject(new Error("Unable to read media."));
    };

    reader.readAsDataURL(file);
  });
}