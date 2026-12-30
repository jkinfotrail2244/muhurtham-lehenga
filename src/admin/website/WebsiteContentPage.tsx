import {
  useId,
  useRef,
  useState,
} from "react";

import type { FormEvent } from "react";

import {
  ArrowUpRight,
  Check,
  Image,
  RotateCcw,
  Save,
  Upload,
  Video,
  X,
} from "lucide-react";

import {
  Navigate,
  useParams,
} from "react-router-dom";

import {
  websiteSections,
  useWebsiteContent,
  saveWebsiteContent,
  readMediaFile,
  type WebsiteSection,
  type ContentField,
  type ContentValues,
} from "../services/websiteContentService";

/* ==========================================================
   ADMIN CONTENT STYLES
========================================================== */

const inputClass = `
  block w-full min-h-11
  border border-[#D8C9B7]
  bg-[#FCF7F0]
  px-3 py-2.5
  text-sm text-[#28190F]
  focus:border-[#BD9866]
  focus:outline-none
  focus:ring-1 focus:ring-[#BD9866]
`;

const primaryButton = `
  inline-flex min-h-11
  items-center justify-center gap-2
  border border-[#49301F]
  bg-[#49301F]
  px-5 py-3
  text-sm font-medium text-[#F5EFE3]!
  transition-colors
  hover:bg-[#65452F]
  disabled:cursor-not-allowed
  disabled:opacity-50
`;

const secondaryButton = `
  inline-flex min-h-10
  items-center justify-center gap-2
  border border-[#D8C9B7]
  bg-[#FCF7F0]
  px-3 py-2
  text-xs text-[#49301F]!
  transition-colors
  hover:border-[#BD9866]
  hover:bg-[#EDE0CE]
  disabled:opacity-50
`;

/* ==========================================================
   PUBLIC WEBSITE ROUTES
========================================================== */

const publicRoutes: Record<WebsiteSection, string> = {
  home: "/en",
  collections: "/en/collections",
  lehengas: "/en/lehengas",
  sarees: "/en/sarees",
  sherwanis: "/en/sherwanis",
  anarkalis: "/en/anarkalis",
  jewellery: "/en/jewellery",
  "our-story": "/en/our-story",
  showroom: "/en/showroom",
  appointment: "/en/appointment",
  contact: "/en/contact",
  layout: "/en",
};

/* ==========================================================
   MEDIA URL VALIDATION
========================================================== */

function validUrl(value: string): boolean {
  if (!value.trim()) return true;

  if (
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.includes("\\")
  ) {
    return true;
  }

  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function validMedia(value: string): boolean {
  return (
    validUrl(value) ||
    /^data:(image\/(png|jpeg|webp|gif|avif)|video\/(mp4|webm|quicktime));base64,/i.test(
      value,
    )
  );
}

/* ==========================================================
   MEDIA PREVIEW
========================================================== */

function MediaPreview({
  source,
  type,
  label,
}: {
  source: string;
  type: "image" | "video";
  label: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!source || failed) {
    return (
      <div className="flex min-h-40 flex-col items-center justify-center gap-3 bg-[#E5D8C9] p-5 text-center">
        {type === "image" ? (
          <Image size={30} strokeWidth={1.3} />
        ) : (
          <Video size={30} strokeWidth={1.3} />
        )}

        <p className="text-sm text-[#806E5E]">
          {failed
            ? "Unable to preview media"
            : "No media override selected"}
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-48 items-center justify-center overflow-hidden bg-[#E5D8C9]">
      {type === "image" ? (
        <img
          src={source}
          alt={label}
          onError={() => setFailed(true)}
          className="block h-full w-full object-contain"
        />
      ) : (
        <video
          src={source}
          controls
          playsInline
          preload="metadata"
          onError={() => setFailed(true)}
          className="h-full w-full object-contain"
        />
      )}
    </div>
  );
}

/* ==========================================================
   IMAGE AND VIDEO UPLOAD FIELD
========================================================== */

function MediaField({
  field,
  value,
  onChange,
  disabled,
}: {
  field: ContentField;
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
}) {
  const inputId = useId();
  const fileInput = useRef<HTMLInputElement>(null);

  const [reading, setReading] = useState(false);
  const [error, setError] = useState("");

  const type =
    field.type === "video" ? "video" : "image";

  const source = value || field.defaultValue || "";

  const uploaded = value.startsWith("data:");

  async function handleFile(file?: File) {
    if (!file) return;

    setReading(true);
    setError("");

    try {
      const result = await readMediaFile(file, type);

      onChange(result);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to upload media.",
      );
    } finally {
      setReading(false);

      if (fileInput.current) {
        fileInput.current.value = "";
      }
    }
  }

  return (
    <article className="min-w-0 overflow-hidden border border-[#D8C9B7] bg-[#FCF7F0]">
      <MediaPreview
        key={source}
        source={validMedia(source) ? source : ""}
        type={type}
        label={field.label}
      />

      <div className="space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-[#28190F]">
            {field.label}
          </h3>

          <span className="text-xs text-[#927044]">
            {value ? "Custom media" : "Default"}
          </span>
        </div>

        <label
          htmlFor={inputId}
          className="block text-xs text-[#806E5E]"
        >
          Image or video URL
        </label>

        <input
          id={inputId}
          type="text"
          disabled={disabled || reading}
          value={uploaded ? "" : value}
          placeholder={
            uploaded
              ? "Uploaded media selected"
              : field.defaultValue ||
                "/images/your-image.png"
          }
          className={inputClass}
          onChange={(event) => {
            setError("");
            onChange(event.target.value);
          }}
        />

        <input
          ref={fileInput}
          type="file"
          hidden
          disabled={disabled || reading}
          accept={
            type === "image"
              ? "image/png,image/jpeg,image/webp,image/gif,image/avif"
              : "video/mp4,video/webm,video/quicktime"
          }
          onChange={(event) =>
            void handleFile(event.target.files?.[0])
          }
        />

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={disabled || reading}
            className={`${primaryButton} flex-1`}
            onClick={() => fileInput.current?.click()}
          >
            <Upload size={15} />

            {reading
              ? "Reading..."
              : `Upload ${type === "image" ? "Image" : "Video"}`}
          </button>

          <button
            type="button"
            disabled={disabled || reading || !value}
            className={secondaryButton}
            onClick={() => {
              onChange("");
              setError("");
            }}
          >
            <RotateCcw size={14} />
            Reset
          </button>
        </div>

        <p className="text-xs text-[#806E5E]">
          {type === "image"
            ? "PNG, JPG, WebP, GIF or AVIF. Maximum 10 MB."
            : "MP4, WebM or MOV. Maximum 25 MB."}
        </p>

        {error && (
          <p
            role="alert"
            className="text-xs text-[#8B382B]"
          >
            {error}
          </p>
        )}
      </div>
    </article>
  );
}

/* ==========================================================
   TEXT CONTENT FIELD
========================================================== */

function TextField({
  field,
  value,
  onChange,
  disabled,
}: {
  field: ContentField;
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
}) {
  return (
    <label className="block min-w-0">
      <span className="mb-2 block text-sm font-medium text-[#49301F]">
        {field.label}
      </span>

      {field.type === "textarea" ? (
        <textarea
          rows={5}
          disabled={disabled}
          value={value}
          placeholder="Use existing website content"
          onChange={(event) =>
            onChange(event.target.value)
          }
          className={`${inputClass} resize-y`}
        />
      ) : (
        <input
          type="text"
          disabled={disabled}
          value={value}
          placeholder={
            field.type === "url"
              ? "https://..."
              : "Use existing website content"
          }
          onChange={(event) =>
            onChange(event.target.value)
          }
          className={inputClass}
        />
      )}
    </label>
  );
}

/* ==========================================================
   CONTENT EDITOR
========================================================== */

function ContentEditor({
  section,
  initialValues,
}: {
  section: WebsiteSection;
  initialValues: ContentValues;
}) {
  const config = websiteSections[section];

  const [draft, setDraft] =
    useState<ContentValues>(initialValues);

  const [savedValues, setSavedValues] =
    useState<ContentValues>(initialValues);

  const [saving, setSaving] = useState(false);

  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const [confirmReset, setConfirmReset] =
    useState(false);

  const mediaFields = config.fields.filter(
    (field) =>
      field.type === "image" ||
      field.type === "video",
  );

  const textFields = config.fields.filter(
    (field) =>
      field.type !== "image" &&
      field.type !== "video",
  );

  const hasChanges =
    JSON.stringify(draft) !==
    JSON.stringify(savedValues);

  function updateField(
    key: string,
    value: string,
  ) {
    setDraft((current) => {
      const updated = { ...current };

      if (value === "") {
        delete updated[key];
      } else {
        updated[key] = value;
      }

      return updated;
    });

    setStatus("");
    setError("");
  }

  async function handleSave(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (saving) return;

    for (const field of config.fields) {
      const value = draft[field.key] || "";

      if (
        field.type === "url" &&
        !validUrl(value)
      ) {
        setError(
          `${field.label} must be a valid HTTPS URL.`,
        );

        return;
      }

      if (
        (
          field.type === "image" ||
          field.type === "video"
        ) &&
        !validMedia(value)
      ) {
        setError(
          `${field.label} contains an invalid media URL.`,
        );

        return;
      }
    }

    setSaving(true);
    setError("");
    setStatus("");

    try {
      await saveWebsiteContent(section, draft);

      const cleaned = Object.fromEntries(
        Object.entries(draft).filter(
          ([, value]) => value.trim() !== "",
        ),
      );

      setDraft(cleaned);
      setSavedValues(cleaned);

      setStatus(
        "Changes saved successfully on this browser.",
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to save website content.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSave}
      className="space-y-6 text-[#28190F]"
    >
      {/* Page heading */}

      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D8C9B7] pb-5">
        <div>
          <p className="mb-2 text-xs uppercase tracking-widest text-[#927044]">
            Website Management
          </p>

          <h1 className="font-display text-3xl text-[#28190F]">
            {config.title}
          </h1>

          <p className="mt-2 text-sm text-[#806E5E]">
            {config.description}
          </p>
        </div>

        <a
          href={publicRoutes[section]}
          target="_blank"
          rel="noopener noreferrer"
          className={secondaryButton}
        >
          View Website
          <ArrowUpRight size={16} />
        </a>
      </header>

      {/* Save information */}

      <div className="flex flex-wrap items-center justify-between gap-4 border border-[#D8C9B7] bg-[#F8F0E5] p-4">
        <div>
          <p className="text-sm font-medium">
            {hasChanges
              ? "Unsaved changes"
              : "Content settings"}
          </p>

          <p className="mt-1 text-xs text-[#806E5E]">
            Content is currently saved locally.
            Shared publishing requires the backend connection.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving || !hasChanges}
          className={primaryButton}
        >
          <Save size={17} />

          {saving
            ? "Saving changes..."
            : "Save Changes"}
        </button>
      </div>

      {/* Feedback messages */}

      {status && (
        <div
          role="status"
          className="flex items-center gap-2 border border-[#A8B49C] bg-[#EDF2E8] p-3 text-sm text-[#42583A]"
        >
          <Check size={18} />
          {status}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="border border-[#C79A90] bg-[#F8ECE7] p-3 text-sm text-[#8B382B]"
        >
          {error}
        </div>
      )}

      {/* Media management */}

      {mediaFields.length > 0 && (
        <section>
          <div className="mb-4">
            <h2 className="font-display text-2xl">
              Images & Media
            </h2>

            <p className="mt-1 text-sm text-[#806E5E]">
              Upload or replace the media used by this page.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
            {mediaFields.map((field) => (
              <MediaField
                key={field.key}
                field={field}
                value={draft[field.key] || ""}
                disabled={saving}
                onChange={(value) =>
                  updateField(field.key, value)
                }
              />
            ))}
          </div>
        </section>
      )}

      {/* Text content management */}

      {textFields.length > 0 && (
        <section className="border border-[#D8C9B7] bg-[#FCF7F0] p-5 sm:p-6">
          <h2 className="font-display text-2xl">
            Page Content
          </h2>

          <p className="mb-5 mt-2 text-sm text-[#806E5E]">
            Empty fields retain the existing storefront text
            once the page is connected.
          </p>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {textFields.map((field) => (
              <div
                key={field.key}
                className={
                  field.type === "textarea"
                    ? "lg:col-span-2"
                    : ""
                }
              >
                <TextField
                  field={field}
                  value={draft[field.key] || ""}
                  disabled={saving}
                  onChange={(value) =>
                    updateField(field.key, value)
                  }
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Bottom actions */}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D8C9B7] pt-5">
        <button
          type="button"
          disabled={saving}
          className={secondaryButton}
          onClick={() => setConfirmReset(true)}
        >
          <RotateCcw size={16} />
          Reset to Defaults
        </button>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={saving || !hasChanges}
            className={secondaryButton}
            onClick={() => {
              setDraft({ ...savedValues });
              setError("");
              setStatus("");
            }}
          >
            <X size={15} />
            Discard Changes
          </button>

          <button
            type="submit"
            className={primaryButton}
            disabled={saving || !hasChanges}
          >
            <Save size={17} />
            Save Changes
          </button>
        </div>
      </div>

      {/* Reset confirmation */}

      {confirmReset && (
        <div
          className="fixed inset-0 z-100 flex items-center justify-center bg-black/45 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setConfirmReset(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-content-title"
            className="w-full max-w-md border border-[#BD9866] bg-[#F8F0E5] p-6"
          >
            <h2
              id="reset-content-title"
              className="font-display text-2xl"
            >
              Reset page content?
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-[#806E5E]">
              Custom changes will be removed from the
              editor. Select Save Changes afterwards to
              apply the reset.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                className={secondaryButton}
                onClick={() => setConfirmReset(false)}
              >
                Cancel
              </button>

              <button
                type="button"
                className={primaryButton}
                onClick={() => {
                  setDraft({});
                  setStatus("");
                  setError("");
                  setConfirmReset(false);
                }}
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}

/* ==========================================================
   LOADED WEBSITE EDITOR
========================================================== */

function LoadedEditor({
  section,
}: {
  section: WebsiteSection;
}) {
  const { values, loading, error } =
    useWebsiteContent(section);

  if (loading) {
    return (
      <p
        role="status"
        className="p-6 text-[#806E5E]"
      >
        Loading website content...
      </p>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="border border-[#C79A90] bg-[#F8ECE7] p-4 text-[#8B382B]"
      >
        {error}
      </div>
    );
  }

  return (
    <ContentEditor
      key={section}
      section={section}
      initialValues={values}
    />
  );
}

/* ==========================================================
   MAIN WEBSITE CONTENT PAGE
========================================================== */

export default function WebsiteContentPage() {
  const { section } = useParams<{
    section: string;
  }>();

  if (
    !section ||
    !Object.prototype.hasOwnProperty.call(
      websiteSections,
      section,
    )
  ) {
    return (
      <Navigate
        to="/admin/website/home"
        replace
      />
    );
  }

  return (
    <LoadedEditor
      key={section}
      section={section as WebsiteSection}
    />
  );
}