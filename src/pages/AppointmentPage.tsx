import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

import type {
  FormEvent,
  KeyboardEvent,
  ReactNode,
} from "react";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";

import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Search,
  X,
} from "lucide-react";

import {
  getCountries,
  getCountryCallingCode,
  parsePhoneNumberFromString,
} from "libphonenumber-js/max";

import type { CountryCode } from "libphonenumber-js";

import "flag-icons/css/flag-icons.min.css";

import {
  createAppointment,
  getTodayDateString,
  useAppointments,
  type Appointment as StoredAppointment,
} from "../admin/services/appointmentService";

import {
  useAvailability,
  getSlotsForDate,
  isConsultationSlotAvailable,
} from "../admin/services/availabilityService";

import {
  notifyError,
  notifySuccess,
} from "../admin/services/adminAlerts";

/* ==========================================================
   HERO IMAGE
========================================================== */

const appointmentHeroImage = "/images/appointment-hero.png";

/* ==========================================================
   APPOINTMENT SERVICES
========================================================== */

const services = [
  {
    id: "showroom",
    title: "Showroom Visit",
    image: "/images/appointment-showroom.png",
    duration: "30–60 minutes",
    price: "Complimentary",
    description:
      "Explore casual and occasionwear at your own pace. Other visitors may be present. No dedicated personal styling consultation.",
  },
  {
    id: "bridal",
    title: "Bridal Appointment",
    image: "/images/appointment-bridal.png",
    duration: "60–90 minutes",
    price: "Complimentary",
    description:
      "A dedicated consultation for brides and grooms, with personalised styling advice from the owner of MUHURTHAM.",
  },
  {
    id: "signature",
    title: "The MUHURTHAM Signature Bridal Experience",
    image: "/images/appointment-signature.png",
    duration: "120–150 minutes",
    price: "CHF 80 per appointment",
    description:
      "Personal bridal styling with your loved ones, champagne, tea, cake and refreshments.",
    credit:
      "Fully credited towards your bridal outfit purchase.",
  },
] as const;

type Service = (typeof services)[number];

type Step = 1 | 2 | 3 | 4;

const steps = [
  "Appointment",
  "Date & Time",
  "Your Details",
  "Confirmation",
] as const;

const weekdays = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
];

const interests = [
  "Casual Wear",
  "Wedding Guestwear",
  "Bridesmaid Outfits",
  "Partywear",
  "Birthday Outfit",
  "Just Browsing / Inspiration",
  "Other",
];

const initialForm = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  phoneCountry: "CH" as CountryCode,
  styling: "",
  weddingDate: "",
  guests: "",
  message: "",
  interests: [] as string[],
};

/* ==========================================================
   SHARED STYLES
========================================================== */

const fieldClass = `
  block min-h-11 w-full min-w-0
  border border-[#B6A795] bg-transparent
  px-3 py-2 font-serif text-base
  text-[#28190F]!
  placeholder:text-[#806E5E]
  focus:border-[#49301F]
  focus:outline-none
  focus:ring-1 focus:ring-[#49301F]
`;

const panelClass = `
  min-w-0 border border-[#D8C9B7]
  bg-[#FBF5EC] p-4 sm:p-6
`;

const editClass = `
  inline-block text-left font-serif
  text-base italic text-[#49301F]!
  underline decoration-[#BD9866]
  underline-offset-4 transition-colors
  hover:text-[#28190F]!
  focus-visible:outline-2
  focus-visible:outline-offset-4
`;

/* ==========================================================
   DATE AND TIME HELPERS
========================================================== */

// Calendar dates represent Swiss showroom dates, not the visitor's timezone.
function calendarDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function dateKey(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function formatDate(date: Date) {
  return date.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatTime(time: string) {
  const match = time
    .trim()
    .match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);

  if (!match) return time;

  const hour =
    (Number(match[1]) % 12) +
    (match[3].toUpperCase() === "PM" ? 12 : 0);

  return `${String(hour).padStart(2, "0")}:${match[2]}`;
}

function calendarDays(month: Date) {
  const year = month.getFullYear();
  const m = month.getMonth();

  const offset =
    (new Date(year, m, 1).getDay() + 6) % 7;

  const count = new Date(year, m + 1, 0).getDate();

  const cells =
    Math.ceil((offset + count) / 7) * 7;

  return Array.from(
    { length: cells },
    (_, index) => {
      const day = index - offset + 1;

      return day >= 1 && day <= count
        ? new Date(year, m, day)
        : null;
    },
  );
}

/* ==========================================================
   SILK RIBBON BUTTON
========================================================== */

function RibbonButton({
  children,
  onClick,
  type = "button",
  disabled = false,
}: {
  children: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="
        group relative isolate flex min-h-12
        w-full cursor-pointer items-center
        justify-center overflow-hidden
        bg-[#49301F] px-4 py-3
        text-xs font-medium uppercase
        tracking-[0.16em] text-[#F5EFE3]!
        focus-visible:outline-2
        focus-visible:outline-offset-4
        focus-visible:outline-[#49301F]
        disabled:cursor-not-allowed
        disabled:opacity-50
      "
    >
      <span
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-0
          origin-left scale-x-0 bg-[#D6B88E]
          transition-transform duration-550 ease-out
          group-hover:scale-x-100
          group-focus-visible:scale-x-100
          group-disabled:scale-x-0
          motion-reduce:transition-none
        "
      />

      <span
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-y-0
          left-0 w-1/3 translate-x-[-150%]
          skew-x-[-20deg] bg-white/30 blur-md
          transition-transform duration-700
          group-hover:translate-x-[420%]
          group-focus-visible:translate-x-[420%]
          group-disabled:hidden
          motion-reduce:hidden
        "
      />

      <span
        className="
          relative z-10 transition-colors
          group-hover:text-[#28190F]!
          group-focus-visible:text-[#28190F]!
          group-disabled:text-[#F5EFE3]!
          motion-reduce:transition-none
        "
      >
        {children}
      </span>
    </button>
  );
}

/* ==========================================================
   FORM FIELD
========================================================== */

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block font-serif text-base font-medium text-[#28190F]!">
        {label}
      </span>

      {children}
    </label>
  );
}

/* ==========================================================
   SELECT OPTIONS
========================================================== */

type SelectOption = {
  value: string;
  label: string;
};

const guestOptions: SelectOption[] = [
  { value: "0", label: "0 — Just me" },
  { value: "1", label: "1 guest" },
  { value: "2", label: "2 guests" },
  { value: "3", label: "3 guests" },
  { value: "4", label: "4 guests" },
  { value: "5", label: "5 guests" },
  { value: "6 or more", label: "6 or more guests" },
];

const stylingOptions: SelectOption[] = [
  { value: "Bride", label: "Bride" },
  { value: "Groom", label: "Groom" },
  {
    value: "Bride and groom",
    label: "Bride and groom",
  },
  { value: "Other", label: "Other" },
];

/* ==========================================================
   PREMIUM CUSTOM SELECT
========================================================== */

function PremiumSelect({
  label,
  placeholder,
  options,
  value,
  onChange,
  required = false,
}: {
  label: string;
  placeholder: string;
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
}) {
  const id = useId();

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const reduceMotion = useReducedMotion();

  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const selectedIndex = options.findIndex(
    (option) => option.value === value,
  );

  const selected = options[selectedIndex];

  const listId = `${id}-listbox`;

  const optionId = (index: number) =>
    `${id}-option-${index}`;

  function openMenu(
    index = selectedIndex >= 0 ? selectedIndex : 0,
  ) {
    if (!options.length) return;

    setActive(index);
    setOpen(true);
  }

  function commit(index: number) {
    if (!options[index]) return;

    onChange(options[index].value);
    setOpen(false);

    triggerRef.current?.focus({
      preventScroll: true,
    });
  }

  useEffect(() => {
    if (!open) return;

    function handleOutside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !rootRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    }

    function handleResize() {
      setOpen(false);
    }

    document.addEventListener(
      "pointerdown",
      handleOutside,
    );

    window.addEventListener("resize", handleResize);

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutside,
      );

      window.removeEventListener(
        "resize",
        handleResize,
      );
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const list = listRef.current;

    const option = list?.children.item(
      active,
    ) as HTMLElement | null;

    if (!list || !option) return;

    const listRect = list.getBoundingClientRect();
    const optionRect = option.getBoundingClientRect();

    if (optionRect.top < listRect.top) {
      list.scrollTop -=
        listRect.top - optionRect.top;
    } else if (
      optionRect.bottom > listRect.bottom
    ) {
      list.scrollTop +=
        optionRect.bottom - listRect.bottom;
    }
  }, [open, active]);

  function handleKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
  ) {
    if (event.key === "Tab") {
      setOpen(false);
      return;
    }

    if (event.key === "Escape" && open) {
      event.preventDefault();
      setOpen(false);
      return;
    }

    if (
      event.key === "ArrowDown" ||
      event.key === "ArrowUp"
    ) {
      event.preventDefault();

      if (!open) {
        openMenu(
          selectedIndex >= 0
            ? selectedIndex
            : event.key === "ArrowUp"
              ? options.length - 1
              : 0,
        );
      } else {
        setActive((current) =>
          Math.max(
            0,
            Math.min(
              options.length - 1,
              current +
                (event.key === "ArrowDown" ? 1 : -1),
            ),
          ),
        );
      }

      return;
    }

    if (
      event.key === "Enter" ||
      event.key === " "
    ) {
      event.preventDefault();

      if (open) commit(active);
      else openMenu();

      return;
    }

    if (
      open &&
      (event.key === "Home" ||
        event.key === "End")
    ) {
      event.preventDefault();

      setActive(
        event.key === "Home"
          ? 0
          : options.length - 1,
      );

      return;
    }

    if (
      event.key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      const query = event.key.toLowerCase();

      const match = options.findIndex(
        (option) =>
          option.label.toLowerCase().startsWith(query),
      );

      if (match >= 0) {
        event.preventDefault();

        if (!open) openMenu(match);
        else setActive(match);
      }
    }
  }

  return (
    <div ref={rootRef} className="relative min-w-0">
      <label
        id={`${id}-label`}
        htmlFor={id}
        className="mb-1.5 block font-serif text-base font-medium text-[#28190F]!"
      >
        {label}
        {required ? " *" : ""}
      </label>

      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-labelledby={`${id}-label ${id}-value`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={
          open ? optionId(active) : undefined
        }
        aria-required={required}
        onClick={() =>
          open ? setOpen(false) : openMenu()
        }
        onKeyDown={handleKeyDown}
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
        className={`
          group flex min-h-11 w-full
          cursor-pointer items-center
          justify-between gap-3
          border bg-[#F9F4EB] px-4 py-2.5
          text-left font-serif text-base
          transition-colors duration-200
          focus-visible:outline-2
          focus-visible:outline-offset-2
          focus-visible:outline-[#BD9866]
          ${
            open
              ? "border-[#BD9866] shadow-[0_0_0_1px_#BD9866]"
              : "border-[#B6A795] hover:border-[#BD9866] hover:bg-[#F3ECDD]"
          }
        `}
      >
        <span
          id={`${id}-value`}
          className={
            selected
              ? "text-[#28190F]!"
              : "text-[#806E5E]! italic"
          }
        >
          {selected?.label ?? placeholder}
        </span>

        <span className="flex shrink-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="h-5 w-px bg-[#D8C9B7]"
          />

          <motion.span
            animate={{ rotate: open ? 180 : 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.22,
            }}
            className="text-[#927044]"
          >
            <ChevronDown
              size={18}
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </motion.span>
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{
              opacity: reduceMotion ? 1 : 0,
              y: reduceMotion ? 0 : -5,
              scale: reduceMotion ? 1 : 0.985,
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              y: reduceMotion ? 0 : -4,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.2,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="
              relative z-10 mt-1.5 w-full
              origin-top overflow-hidden
              border border-[#BD9866] bg-[#FBF7EE]
              shadow-[0_12px_30px_rgba(40,25,15,0.17)]
            "
          >
            <div
              aria-hidden="true"
              className="h-0.5 bg-linear-to-r from-transparent via-[#BD9866] to-transparent"
            />

            <ul
              ref={listRef}
              id={listId}
              role="listbox"
              aria-labelledby={`${id}-label`}
              className="max-h-60 overflow-y-auto overscroll-contain p-1.5"
            >
              {options.map((option, index) => {
                const isSelected =
                  option.value === value;

                const isActive = index === active;

                return (
                  <li
                    key={option.value}
                    id={optionId(index)}
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() =>
                      setActive(index)
                    }
                    onMouseDown={(event) =>
                      event.preventDefault()
                    }
                    onClick={() => commit(index)}
                    className={`
                      flex min-h-10 cursor-pointer
                      select-none items-center
                      justify-between gap-3
                      border-l-2 px-3 py-2
                      font-serif text-[15px]
                      transition-colors duration-150
                      ${
                        isSelected
                          ? "border-[#BD9866] bg-[#49301F] text-[#F5EFE3]!"
                          : isActive
                            ? "border-[#BD9866] bg-[#E9DCCB] text-[#28190F]!"
                            : "border-transparent text-[#49301F]! hover:bg-[#EDE0CE]"
                      }
                    `}
                  >
                    <span>{option.label}</span>

                    {isSelected && (
                      <Check
                        size={16}
                        strokeWidth={1.6}
                        className="shrink-0 text-[#D6B88E]"
                        aria-hidden="true"
                      />
                    )}
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ==========================================================
   INTERNATIONAL PHONE CONFIGURATION
========================================================== */

const regionNames = new Intl.DisplayNames(
  ["en"],
  { type: "region" },
);

const preferredCountries: CountryCode[] = [
  "CH",
  "DE",
  "FR",
  "IT",
  "GB",
  "LK",
  "IN",
  "CA",
  "US",
  "AU",
];

const countryOptions = getCountries()
  .map((code) => ({
    code,
    name: regionNames.of(code) ?? code,
    dial: `+${getCountryCallingCode(code)}`,
  }))
  .sort((a, b) => {
    const aIndex = preferredCountries.indexOf(a.code);
    const bIndex = preferredCountries.indexOf(b.code);

    if (aIndex !== -1 || bIndex !== -1) {
      return (
        (aIndex === -1 ? 999 : aIndex) -
        (bIndex === -1 ? 999 : bIndex)
      );
    }

    return a.name.localeCompare(b.name, "en");
  });

function parseContactPhone(
  value: string,
  country: CountryCode,
) {
  const cleaned = value.trim();

  if (
    !cleaned ||
    !/^[+\d\s().-]+$/.test(cleaned)
  ) {
    return undefined;
  }

  return parsePhoneNumberFromString(cleaned, {
    defaultCountry: country,
    extract: false,
  });
}

function CountryFlag({
  country,
}: {
  country: CountryCode;
}) {
  return (
    <span
      aria-hidden="true"
      className={`
        fi fi-${country.toLowerCase()}
        inline-block shrink-0 rounded-xs
        leading-none!
        shadow-[0_0_0_1px_rgba(40,25,15,0.12)]
      `}
      style={{ fontSize: 18 }}
    />
  );
}

/* ==========================================================
   INTERNATIONAL PHONE FIELD
========================================================== */

function InternationalPhoneField({
  country,
  value,
  onCountryChange,
  onChange,
}: {
  country: CountryCode;
  value: string;
  onCountryChange: (country: CountryCode) => void;
  onChange: (value: string) => void;
}) {
  const id = useId();

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const reduceMotion = useReducedMotion();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [touched, setTouched] = useState(false);

  const current = countryOptions.find(
    (option) => option.code === country,
  );

  const listId = `${id}-countries`;

  const optionId = (index: number) =>
    `${id}-country-${index}`;

  const invalid =
    touched &&
    Boolean(value.trim()) &&
    !parseContactPhone(value, country)?.isValid();

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();

    const digits = term.replace(/\D/g, "");

    const isDialSearch =
      /^[+\d\s]+$/.test(term) && Boolean(digits);

    return countryOptions.filter(
      (option) =>
        !term ||
        option.name.toLowerCase().includes(term) ||
        option.code.toLowerCase() === term ||
        (
          isDialSearch &&
          option.dial.slice(1).startsWith(digits)
        ),
    );
  }, [query]);

  function openMenu() {
    setQuery("");

    setActive(
      Math.max(
        0,
        countryOptions.findIndex(
          (option) => option.code === country,
        ),
      ),
    );

    setOpen(true);
  }

  function selectCountry(nextCountry: CountryCode) {
    onCountryChange(nextCountry);

    setOpen(false);

    phoneRef.current?.focus({
      preventScroll: true,
    });
  }

  function changePhone(next: string) {
    if (next.trim().startsWith("+")) {
      const parsed = parseContactPhone(next, country);

      if (
        parsed?.country &&
        parsed.isValid()
      ) {
        onCountryChange(parsed.country);
        onChange(parsed.formatNational());
        return;
      }
    }

    onChange(next);
  }

  useEffect(() => {
    if (!open) return;

    searchRef.current?.focus({
      preventScroll: true,
    });

    function outside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !rootRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener(
      "pointerdown",
      outside,
    );

    return () =>
      document.removeEventListener(
        "pointerdown",
        outside,
      );
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const list = listRef.current;

    const option = list?.children.item(
      active,
    ) as HTMLElement | null;

    if (!list || !option) return;

    if (option.offsetTop < list.scrollTop) {
      list.scrollTop = option.offsetTop;
    } else if (
      option.offsetTop + option.offsetHeight >
      list.scrollTop + list.clientHeight
    ) {
      list.scrollTop =
        option.offsetTop +
        option.offsetHeight -
        list.clientHeight;
    }
  }, [active, open, filtered]);

  function handleSearchKey(
    event: KeyboardEvent<HTMLInputElement>,
  ) {
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);

      triggerRef.current?.focus({
        preventScroll: true,
      });
    } else if (
      event.key === "ArrowDown" ||
      event.key === "ArrowUp"
    ) {
      event.preventDefault();

      setActive((index) =>
        Math.max(
          0,
          Math.min(
            filtered.length - 1,
            index +
              (event.key === "ArrowDown" ? 1 : -1),
          ),
        ),
      );
    } else if (event.key === "Enter") {
      event.preventDefault();

      const option = filtered[active];

      if (option) {
        selectCountry(option.code);
      }
    } else if (event.key === "Tab") {
      event.preventDefault();
      setOpen(false);

      if (event.shiftKey) {
        triggerRef.current?.focus({
          preventScroll: true,
        });
      } else {
        phoneRef.current?.focus({
          preventScroll: true,
        });
      }
    }
  }

  return (
    <div
      ref={rootRef}
      className="relative min-w-0"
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
      <label
        htmlFor={id}
        className="mb-1.5 block font-serif text-base font-medium text-[#28190F]!"
      >
        Phone number *
      </label>

      <div
        className={`
          relative flex min-h-11 items-stretch
          border bg-[#FBF7EE]
          transition-colors
          focus-within:border-[#BD9866]
          focus-within:shadow-[0_0_0_1px_#BD9866]
          ${
            invalid
              ? "border-[#8B382B]"
              : "border-[#B6A795]"
          }
        `}
      >
        <button
          ref={triggerRef}
          type="button"
          aria-label={`Country calling code, ${current?.name ?? country} ${current?.dial ?? ""}`}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={
            open
              ? `${id}-country-dialog`
              : undefined
          }
          onClick={() =>
            open ? setOpen(false) : openMenu()
          }
          className="
            flex shrink-0 items-center justify-center
            gap-2 border-r border-[#D8C9B7]
            bg-[#F5EFE3] px-3 py-2.5
            font-serif text-base text-[#49301F]!
            transition-colors hover:bg-[#EDE0CE]
            focus-visible:outline-2
            focus-visible:outline-inset
            focus-visible:outline-[#BD9866]
            sm:gap-3 sm:px-4
          "
        >
          <CountryFlag country={country} />

          <span className="whitespace-nowrap tabular-nums">
            {current?.dial ??
              `+${getCountryCallingCode(country)}`}
          </span>

          <motion.span
            animate={{ rotate: open ? 180 : 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.2,
            }}
            className="text-[#927044]"
          >
            <ChevronDown
              size={16}
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </motion.span>
        </button>

        <input
          ref={phoneRef}
          id={id}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          required
          value={value}
          onChange={(event) =>
            changePhone(event.target.value)
          }
          onBlur={() => setTouched(true)}
          aria-invalid={invalid || undefined}
          aria-describedby={
            invalid ? `${id}-error` : undefined
          }
          placeholder="Enter your phone number"
          className="
            min-h-11 min-w-0 flex-1 border-0
            bg-transparent px-3 py-2
            font-serif text-base text-[#28190F]!
            placeholder:text-[#806E5E]
            focus:outline-none sm:px-4
          "
        />

      </div>

      <AnimatePresence>
          {open && (
            <motion.div
              id={`${id}-country-dialog`}
              role="dialog"
              aria-label="Choose country calling code"
              initial={{
                opacity: reduceMotion ? 1 : 0,
                y: reduceMotion ? 0 : -6,
                scale: reduceMotion ? 1 : 0.985,
              }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
              }}
              exit={{
                opacity: 0,
                y: reduceMotion ? 0 : -4,
              }}
              transition={{
                duration: reduceMotion ? 0 : 0.22,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="
                relative z-10 mt-2 w-full
                origin-top overflow-hidden
                border border-[#BD9866] bg-[#FBF7EE]
                shadow-[0_12px_30px_rgba(40,25,15,0.17)]
              "
            >
              <div
                aria-hidden="true"
                className="h-0.5 bg-linear-to-r from-transparent via-[#BD9866] to-transparent"
              />

              <div className="border-b border-[#D8C9B7] px-3 py-3">
                <div className="flex items-center gap-2 border border-[#D8C9B7] bg-[#F5EFE3] px-3 focus-within:border-[#BD9866]">
                  <Search
                    size={17}
                    strokeWidth={1.5}
                    className="shrink-0 text-[#927044]"
                    aria-hidden="true"
                  />

                  <input
                    ref={searchRef}
                    type="text"
                    role="combobox"
                    aria-label="Search country or calling code"
                    aria-expanded="true"
                    aria-autocomplete="list"
                    aria-controls={listId}
                    aria-activedescendant={
                      filtered.length
                        ? optionId(active)
                        : undefined
                    }
                    value={query}
                    onChange={(event) => {
                      setQuery(event.target.value);
                      setActive(0);
                    }}
                    onKeyDown={handleSearchKey}
                    placeholder="Search country or code"
                    autoComplete="off"
                    className="
                      min-h-10 min-w-0 flex-1 border-0
                      bg-transparent font-serif
                      text-base text-[#28190F]!
                      placeholder:text-[#806E5E]
                      focus:outline-none
                    "
                  />

                  {query && (
                    <button
                      type="button"
                      aria-label="Clear country search"
                      onClick={() => {
                        setQuery("");
                        setActive(0);
                        searchRef.current?.focus();
                      }}
                      className="flex h-8 w-8 shrink-0 items-center justify-center text-[#927044]! hover:text-[#28190F]!"
                    >
                      <X size={15} strokeWidth={1.5} />
                    </button>
                  )}
                </div>
              </div>

              <ul
                ref={listRef}
                id={listId}
                role="listbox"
                aria-label="Countries and calling codes"
                className="relative max-h-60 overflow-y-auto overscroll-contain p-1.5"
              >
                {filtered.map((option, index) => {
                  const selected =
                    option.code === country;

                  return (
                    <li
                      key={option.code}
                      id={optionId(index)}
                      role="option"
                      aria-selected={selected}
                      onMouseEnter={() =>
                        setActive(index)
                      }
                      onMouseDown={(event) =>
                        event.preventDefault()
                      }
                      onClick={() =>
                        selectCountry(option.code)
                      }
                      className={`
                        flex min-h-11 cursor-pointer
                        items-center gap-3 border-l-2
                        px-3 py-2 font-serif text-[15px]
                        transition-colors duration-150
                        ${
                          selected
                            ? "border-[#BD9866] bg-[#49301F] text-[#F5EFE3]!"
                            : active === index
                              ? "border-[#BD9866] bg-[#E9DCCB] text-[#28190F]!"
                              : "border-transparent text-[#49301F]! hover:bg-[#EDE0CE]"
                        }
                      `}
                    >
                      <CountryFlag country={option.code} />

                      <span className="min-w-0 flex-1">
                        {option.name}
                      </span>

                      <span
                        className={`
                          shrink-0 tabular-nums
                          ${
                            selected
                              ? "text-[#D6B88E]!"
                              : "text-[#806E5E]!"
                          }
                        `}
                      >
                        {option.dial}
                      </span>

                      <span className="flex w-4 shrink-0 justify-center">
                        {selected && (
                          <Check
                            size={15}
                            strokeWidth={1.6}
                            className="text-[#D6B88E]"
                            aria-hidden="true"
                          />
                        )}
                      </span>
                    </li>
                  );
                })}
              </ul>

              {!filtered.length && (
                <p
                  role="status"
                  className="px-4 py-5 text-center font-serif text-sm text-[#806E5E]!"
                >
                  No countries found.
                </p>
              )}
            </motion.div>
          )}
      </AnimatePresence>

      {invalid && (
        <p
          id={`${id}-error`}
          className="mt-1.5 font-serif text-sm text-[#8B382B]!"
        >
          Enter a valid phone number for the selected
          country.
        </p>
      )}
    </div>
  );
}

/* ==========================================================
   APPOINTMENT SUMMARY
========================================================== */

function AppointmentSummary({
  service,
  selectedDate,
  selectedTime,
  step,
  onEdit,
}: {
  service: Service;
  selectedDate: Date | null;
  selectedTime: string;
  step: Step;
  onEdit: () => void;
}) {
  return (
    <aside
      className={panelClass}
      aria-label="Selected appointment"
    >
      <img
        src={service.image}
        alt={service.title}
        className="aspect-square max-h-72.5 w-full object-cover"
      />

      <div className="pt-5 sm:px-1">
        <h2 className="font-display text-2xl font-medium leading-tight text-[#28190F]! sm:text-[28px]">
          {service.title}
        </h2>

        {step >= 3 && selectedDate && (
          <p className="mt-4 font-serif text-base italic leading-relaxed text-[#49301F]!">
            {formatDate(selectedDate)} ·{" "}
            {formatTime(selectedTime)}
          </p>
        )}

        <p className="mt-4 font-serif text-base italic leading-relaxed text-[#49301F]!">
          {service.duration}
          <br />
          {service.price}
        </p>

        <div
          aria-hidden="true"
          className="my-5 h-px w-12 bg-[#BD9866]"
        />

        {"credit" in service && (
          <p className="mb-5 font-serif text-base italic leading-relaxed text-[#49301F]!">
            {service.credit}
          </p>
        )}

        <button
          type="button"
          onClick={onEdit}
          className={editClass}
        >
          {step === 2
            ? "Change appointment"
            : "Change date & time"}
        </button>
      </div>
    </aside>
  );
}

/* ==========================================================
   MAIN APPOINTMENT PAGE
========================================================== */

export default function AppointmentPage() {
  const reduceMotion = useReducedMotion();

  // Refresh elapsed slots even when no storage event occurs.
  const [, setClock] = useState(() => Date.now());

  useEffect(() => {
    const refreshClock = () => setClock(Date.now());
    const timer = window.setInterval(refreshClock, 30_000);
    window.addEventListener("focus", refreshClock);
    document.addEventListener("visibilitychange", refreshClock);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refreshClock);
      document.removeEventListener("visibilitychange", refreshClock);
    };
  }, []);

  const todayKey = getTodayDateString();
  const today = calendarDate(todayKey);

  const [step, setStep] = useState<Step>(1);

  const [serviceId, setServiceId] =
    useState<Service["id"]>("showroom");

  const [month, setMonth] = useState(
    () =>
      new Date(
        today.getFullYear(),
        today.getMonth(),
        1,
      ),
  );

  const [selectedDate, setSelectedDate] =
    useState<Date | null>(null);

  const [selectedTime, setSelectedTime] =
    useState("");

  const [form, setForm] = useState(initialForm);

  const [bookingError, setBookingError] =
    useState<string | null>(null);

  const [submitting, setSubmitting] =
    useState(false);

  const submissionLock = useRef(false);

  const [booked, setBooked] =
    useState<StoredAppointment | null>(null);

  /* Admin integration */

  const availability = useAvailability();

  const appointments = useAppointments();

  const service =
    services.find(
      (item) => item.id === serviceId,
    ) ?? services[0];

  const selectedDateKey = selectedDate
    ? dateKey(selectedDate)
    : "";

  // Recompute every render so that the clock refresh, admin changes
  // and new appointments immediately affect all displayed slots.
  const slots = selectedDateKey
    ? getSlotsForDate(selectedDateKey, appointments, availability)
    : [];

  const validSlot = slots.some(
    (slot) => slot.time === selectedTime && slot.isAvailable,
  );

  const dateAvailable = (date: Date) => {
    const key = dateKey(date);
    return key >= todayKey &&
      getSlotsForDate(key, appointments, availability)
        .some((slot) => slot.isAvailable);
  };

  const canContinue = Boolean(selectedDate && validSlot &&
    selectedDateKey >= todayKey);

  const slotChanged = !booked && Boolean(selectedTime) && !canContinue;
  const visibleBookingError = bookingError ||
    (slotChanged
      ? "Your selected time is no longer available. Please choose another."
      : null);

  // If the page stays open across a month boundary, never show a past month.
  const firstCurrentMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const displayMonth = month < firstCurrentMonth ? firstCurrentMonth : month;
  const currentMonth = displayMonth.getTime() === firstCurrentMonth.getTime();

  function changeMonth(offset: number) {
    const next = new Date(
      displayMonth.getFullYear(),
      displayMonth.getMonth() + offset,
      1,
    );
    if (next >= firstCurrentMonth) setMonth(next);
  }

  const fullName = [
    form.firstName.trim(),
    form.lastName.trim(),
  ]
    .filter(Boolean)
    .join(" ");

  const parsedPhone = parseContactPhone(
    form.phone,
    form.phoneCountry,
  );

  const internationalPhone =
    parsedPhone?.isValid()
      ? parsedPhone.number
      : "";

  const detailsValid = Boolean(
    form.firstName.trim() &&
      form.lastName.trim() &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        form.email.trim(),
      ) &&
      internationalPhone &&
      form.guests !== "" &&
      (
        serviceId === "showroom"
          ? form.interests.length > 0
          : form.styling
      ),
  );

  /* ========================================================
     BOOKING NAVIGATION
  ======================================================== */

  function goTo(next: Step) {
    setBookingError(null);
    setStep(next);

    window.scrollTo({
      top: 0,
      behavior: "auto",
    });
  }

  function chooseService(id: Service["id"]) {
    if (id !== serviceId) {
      setSelectedDate(null);
      setSelectedTime("");

      setForm((current) => ({
        ...current,
        styling: "",
        interests: [],
        weddingDate: "",
      }));
    }

    setServiceId(id);
    goTo(2);
  }

  function chooseDate(date: Date) {
    if (!dateAvailable(date)) return;
    setSelectedDate(date);
    setSelectedTime("");
    setBookingError(null);
  }

  function updateField<
    K extends keyof typeof initialForm,
  >(
    key: K,
    value: (typeof initialForm)[K],
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function toggleInterest(interest: string) {
    setForm((current) => ({
      ...current,
      interests: current.interests.includes(interest)
        ? current.interests.filter(
            (item) => item !== interest,
          )
        : [...current.interests, interest],
    }));
  }

  function reportBookingError(message: string) {
    setBookingError(message);
    void notifyError(message);
  }

  function returnToAvailableTimes(message: string) {
    goTo(2);
    setSelectedTime("");
    reportBookingError(message);
  }

  // Read the current service snapshots again at each forward transition.
  // The createAppointment service also validates immediately before saving.
  function checkSelectedSlot(): boolean {
    if (!selectedDateKey || !selectedTime ||
        !isConsultationSlotAvailable(selectedDateKey, selectedTime)) {
      returnToAvailableTimes(
        "Your selected date or time is no longer available. Please choose another.",
      );
      return false;
    }

    return true;
  }

  function reviewDetails(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!detailsValid) {
      reportBookingError(
        !internationalPhone
          ? "Please enter a valid international phone number before continuing."
          : "Please complete all required fields before continuing.",
      );

      return;
    }

    if (!checkSelectedSlot()) return;

    goTo(4);
  }

  /* ========================================================
     SAVE APPOINTMENT
  ======================================================== */

  function submitAppointment() {
    if (
      submissionLock.current ||
      submitting ||
      booked ||
      !selectedDate ||
      !detailsValid
    ) {
      return;
    }

    if (!checkSelectedSlot()) return;

    submissionLock.current = true;
    let saved = false;
    setSubmitting(true);
    setBookingError(null);

    try {
      const notes = [
        serviceId === "showroom"
          ? `Looking for: ${form.interests.join(", ")}`
          : `Styling: ${form.styling}`,

        serviceId !== "showroom" && form.weddingDate
          ? `Wedding date: ${form.weddingDate}`
          : "",

        `Accompanying guests: ${form.guests}`,

        form.message.trim()
          ? `Additional requests: ${form.message.trim()}`
          : "",
      ]
        .filter(Boolean)
        .join("\n");

      const result = createAppointment({
        customer: fullName,
        email: form.email.trim(),
        phone: internationalPhone,
        service: service.title,
        date: dateKey(selectedDate),
        time: selectedTime,
        notes: notes || undefined,
      });

      if (!result.success || !result.appointment) {
        const message = result.error ||
          "Unable to save your appointment. Please try again.";

        if (!isConsultationSlotAvailable(selectedDateKey, selectedTime)) {
          returnToAvailableTimes(message);
        } else {
          reportBookingError(message);
        }
        return;
      }

      saved = true;
      setBooked(result.appointment);
      void notifySuccess(
        "Appointment requested",
        "Your request is pending confirmation. Reference: " +
          result.appointment.id,
      );

      window.scrollTo({
        top: 0,
        behavior: "auto",
      });
    } catch {
      reportBookingError(
        "Unable to save your appointment. Please try again.",
      );
    } finally {
      // Retain the lock after success until a new booking is started.
      if (!saved) submissionLock.current = false;
      setSubmitting(false);
    }
  }

  /* ========================================================
     PAGE HEADINGS
  ======================================================== */

  const heading = booked
    ? "Appointment Requested"
    : {
        1: "Your Showroom Experience",
        2: "Select Your Date & Time",
        3: "Your Details",
        4: "Review Your Appointment",
      }[step];

  const subtitle = booked
    ? "We look forward to welcoming you."
    : {
        1: "Choose the appointment that suits you.",
        2: "Choose a moment that suits you.",
        3: "Let us prepare for your visit.",
        4: "Please check your details before sending your request.",
      }[step];

  return (
    <main
      className="bg-[#F8F0E6] text-[#28190F]"
      lang="en"
    >
      {/* ====================================================
          HERO SECTION
          SMOOTH FADE-IN ANIMATION
      ===================================================== */}

      {step === 1 && (
        <section
          className="
            relative isolate flex min-h-75
            items-center overflow-hidden
            bg-[#28190F]
            sm:min-h-87.5
            lg:min-h-100
          "
        >
          {/* Animated showroom background */}

          <motion.img
            src={appointmentHeroImage}
            alt=""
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
              duration: reduceMotion ? 0 : 0.9,
              ease: "easeOut",
            }}
            onError={(event) => {
              event.currentTarget.style.visibility =
                "hidden";
            }}
            className="
              pointer-events-none absolute inset-0
              -z-20 h-full w-full
              object-cover object-center
            "
          />

          {/* Chocolate brown gradient */}

          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10"
            style={{
              background:
                "linear-gradient(90deg, rgba(40,25,15,0.90) 0%, rgba(40,25,15,0.70) 30%, rgba(40,25,15,0.25) 65%, rgba(40,25,15,0.03) 100%)",
            }}
          />

          {/* Hero content */}

          <div
            className="
              mx-auto w-full max-w-[1600px]
              px-6 py-14 sm:px-12 lg:px-20
            "
          >
            {/* Heading fade animation */}

            <motion.h1
              initial={
                reduceMotion
                  ? false
                  : {
                      opacity: 0,
                      y: 18,
                    }
              }
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: reduceMotion ? 0 : 0.7,
                delay: reduceMotion ? 0 : 0.15,
                ease: "easeOut",
              }}
              className="
                max-w-162.5 font-display
                text-4xl leading-tight
                text-[#F5EFE3]!
                sm:text-5xl lg:text-6xl
              "
            >
              {heading}
            </motion.h1>

            {/* Subtitle fade animation */}

            <motion.p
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
                delay: reduceMotion ? 0 : 0.35,
                ease: "easeOut",
              }}
              className="
                mt-4 font-serif
                text-xl text-[#F5EFE3]!
              "
            >
              {subtitle}
            </motion.p>
          </div>
        </section>
      )}

      {/* ====================================================
          STEP 1 — APPOINTMENT SELECTION
      ===================================================== */}

      {step === 1 ? (
        <section className="mx-auto max-w-[1600px] px-5 py-10 sm:px-10 lg:px-12 lg:py-14">
          <div className="grid auto-rows-fr grid-cols-1 items-stretch gap-5 md:grid-cols-3">
            {services.map((item) => (
              <article
                key={item.id}
                className="
                  flex h-full min-w-0 flex-col
                  overflow-hidden border border-[#D8C9B7]
                  bg-[#FBF5EC]
                "
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="aspect-8/7 w-full shrink-0 object-cover"
                  loading="lazy"
                />

                <div className="flex flex-1 flex-col p-5 lg:p-7">
                  <h2 className="font-display text-2xl font-medium leading-[1.2] text-[#28190F]! lg:text-3xl">
                    {item.title}
                  </h2>

                  <p className="mt-4 font-serif text-[18px] font-medium italic leading-normal text-[#604531]!">
                    {item.duration}
                    <br />
                    {item.price}
                  </p>

                  <span
                    aria-hidden="true"
                    className="my-5 h-px w-12 shrink-0 bg-[#BD9866]"
                  />

                  <p className="font-serif text-[18px] leading-[1.65] text-[#49301F]!">
                    {item.description}
                  </p>

                  {"credit" in item && (
                    <p className="mt-4 font-serif text-[18px] font-medium italic leading-[1.6] text-[#604531]!">
                      {item.credit}
                    </p>
                  )}

                  <div className="mt-auto pt-8">
                    <RibbonButton
                      onClick={() =>
                        chooseService(item.id)
                      }
                    >
                      Select Appointment
                    </RibbonButton>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Appointment policy */}

          <details className="mt-12 border-y border-[#BD9866] py-5">
            <summary className="cursor-pointer font-serif text-xl text-[#28190F]!">
              Appointment &amp; Cancellation Policy
            </summary>

            <p className="mt-4 font-serif text-lg text-[#49301F]!">
              Please contact our team to confirm the
              applicable cancellation and rescheduling
              terms before booking.
            </p>
          </details>
        </section>
      ) : (
        <section className="mx-auto max-w-280 px-4 pb-14 pt-5 sm:px-8 lg:pb-16 lg:pt-7">
          {/* ==================================================
              BOOKING PROGRESS
          =================================================== */}

          <nav
            aria-label="Booking progress"
            className="border-b border-[#D8C9B7] pb-4"
          >
            <ol className="flex flex-wrap items-center justify-center gap-x-2 gap-y-2 font-serif text-[13px] italic sm:gap-x-4 sm:text-base">
              {steps.map((label, index) => {
                const number = (index + 1) as Step;

                return (
                  <li
                    key={label}
                    className="flex items-center gap-2 sm:gap-4"
                  >
                    {index > 0 && (
                      <span
                        aria-hidden="true"
                        className="text-[#947B5D]"
                      >
                        /
                      </span>
                    )}

                    {number < step && !booked ? (
                      <button
                        type="button"
                        onClick={() => goTo(number)}
                        className="text-[#49301F]! hover:underline focus-visible:outline-2"
                      >
                        {label}
                      </button>
                    ) : (
                      <span
                        aria-current={
                          number === step
                            ? "step"
                            : undefined
                        }
                        className={
                          number === step
                            ? "font-semibold text-[#28190F]!"
                            : "text-[#6D5A49]!"
                        }
                      >
                        {label}
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>

          <motion.div
            key={booked ? "success" : step}
            initial={{
              opacity: reduceMotion ? 1 : 0,
              y: reduceMotion ? 0 : 8,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.3,
            }}
          >
            {/* Booking heading */}

            <header className="pb-7 pt-7 text-center sm:pb-9 sm:pt-9">
              {booked && (
                <Check
                  className="mx-auto mb-3 h-10 w-10 rounded-full border border-[#BD9866] p-2 text-[#49301F]"
                  aria-hidden="true"
                />
              )}

              <h1 className="font-display text-[30px] leading-tight text-[#28190F]! sm:text-4xl lg:text-[44px]">
                {heading}
              </h1>

              <p className="mt-2 font-serif text-lg text-[#49301F]! sm:text-xl">
                {subtitle}
              </p>
            </header>

            {/* =================================================
                SUCCESS CONFIRMATION
            ================================================== */}

            {booked ? (
              <div
                className={`${panelClass} mx-auto max-w-160 text-center`}
              >
                <p className="font-serif text-lg leading-relaxed">
                  Thank you, {booked.customer}. Your request
                  has been received. Our team will
                  contact you to confirm your appointment.
                </p>

                <dl className="mt-6 space-y-3 border-y border-[#D8C9B7] py-5 text-left font-serif text-base">
                  <div className="flex justify-between gap-3">
                    <dt>Booking reference</dt>

                    <dd className="font-semibold break-all">
                      {booked.id}
                    </dd>
                  </div>

                  <div className="flex justify-between gap-3">
                    <dt>Service</dt>

                    <dd className="text-right">
                      {booked.service}
                    </dd>
                  </div>

                  <div className="flex justify-between gap-3">
                    <dt>Date &amp; time</dt>

                    <dd className="text-right">
                      {formatDate(calendarDate(booked.date))}{" "}
                      · {formatTime(booked.time)}
                    </dd>
                  </div>

                  <div className="flex justify-between gap-3">
                    <dt>Status</dt>

                    <dd className="capitalize">
                      {booked.status}
                    </dd>
                  </div>
                </dl>

                <button
                  type="button"
                  className={`${editClass} mt-5`}
                  onClick={() => {
                    submissionLock.current = false;
                    setBooked(null);
                    setMonth(firstCurrentMonth);
                    setSelectedDate(null);
                    setSelectedTime("");
                    setForm(initialForm);
                    goTo(1);
                  }}
                >
                  Book another appointment
                </button>
              </div>
            ) : (
              <div className="grid items-stretch gap-4 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.45fr)]">
                {/* Appointment summary */}

                <AppointmentSummary
                  service={service}
                  selectedDate={selectedDate}
                  selectedTime={selectedTime}
                  step={step}
                  onEdit={() =>
                    goTo(step === 2 ? 1 : 2)
                  }
                />

                {/* =============================================
                    STEP 2 — DATE AND TIME
                ============================================== */}

                {step === 2 && (
                  <section
                    className={panelClass}
                    aria-label="Choose date and time"
                  >
                    {/* Calendar navigation */}

                    <div className="flex items-center justify-between gap-3 border-b border-[#D8C9B7] pb-3">
                      <button
                        type="button"
                        aria-label="Previous month"
                        disabled={currentMonth}
                        onClick={() => changeMonth(-1)}
                        className="
                          flex h-10 w-10 shrink-0
                          items-center justify-center
                          text-[#28190F]!
                          hover:bg-[#E9DCCB]
                          disabled:cursor-not-allowed
                          disabled:opacity-30
                        "
                      >
                        <ChevronLeft
                          size={22}
                          strokeWidth={1.4}
                        />
                      </button>

                      <h2
                        aria-live="polite"
                        className="font-display text-2xl text-[#28190F]! sm:text-[28px]"
                      >
                        {displayMonth.toLocaleDateString(
                          "en-GB",
                          {
                            month: "long",
                            year: "numeric",
                          },
                        )}
                      </h2>

                      <button
                        type="button"
                        aria-label="Next month"
                        onClick={() => changeMonth(1)}
                        className="flex h-10 w-10 shrink-0 items-center justify-center text-[#28190F]! hover:bg-[#E9DCCB]"
                      >
                        <ChevronRight
                          size={22}
                          strokeWidth={1.4}
                        />
                      </button>
                    </div>

                    {/* Calendar weekdays */}

                    <div className="mt-4 grid grid-cols-7 gap-1 text-center">
                      {weekdays.map((day) => (
                        <span
                          key={day}
                          className="pb-2 font-serif text-sm text-[#6D5A49]!"
                        >
                          {day}
                        </span>
                      ))}

                      {/* Calendar dates */}

                      {calendarDays(displayMonth).map(
                        (date, index) => {
                          if (!date) {
                            return (
                              <div
                                key={`empty-${index}`}
                                aria-hidden="true"
                              />
                            );
                          }

                          const available =
                            dateAvailable(date);

                          const selected =
                            selectedDateKey ===
                            dateKey(date);

                          return (
                            <div
                              key={dateKey(date)}
                              className="flex justify-center"
                            >
                              <button
                                type="button"
                                disabled={!available}
                                onClick={() =>
                                  chooseDate(date)
                                }
                                aria-label={formatDate(date)}
                                aria-pressed={selected}
                                aria-current={
                                  dateKey(date) ===
                                  todayKey
                                    ? "date"
                                    : undefined
                                }
                                className={`
                                  flex h-10 w-10
                                  max-w-full
                                  items-center justify-center
                                  rounded-full
                                  font-serif text-base
                                  transition-colors
                                  focus-visible:outline-2
                                  focus-visible:outline-offset-2
                                  sm:text-lg
                                  ${
                                    !available
                                      ? "cursor-not-allowed text-[#9B8B7D]! line-through decoration-[#B6A795]"
                                      : selected
                                        ? "bg-[#49301F] text-[#F5EFE3]!"
                                        : "text-[#28190F]! hover:bg-[#E6D4BD]"
                                  }
                                `}
                              >
                                {date.getDate()}
                              </button>
                            </div>
                          );
                        },
                      )}
                    </div>

                    {/* Available appointment times */}

                    <div className="mt-5 border-t border-[#D8C9B7] pt-5 text-center">
                      <h2 className="font-display text-2xl text-[#28190F]!">
                        Available times
                      </h2>

                      <p className="mt-1 font-serif text-base italic text-[#49301F]!">
                        {selectedDate
                          ? formatDate(selectedDate)
                          : "Select a date to see available times."}
                      </p>

                      <p className="mt-1 font-serif text-sm text-[#6D5A49]!">
                        All times are in Switzerland (Europe/Zurich).
                      </p>

                      {selectedDate && (
                        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                          {slots.map((slot) => (
                            <button
                              key={slot.time}
                              type="button"
                              disabled={!slot.isAvailable}
                              aria-pressed={
                                slot.time === selectedTime
                              }
                              title={
                                !slot.isAvailable
                                  ? slot.reason
                                  : undefined
                              }
                              onClick={() => {
                                setSelectedTime(slot.time);
                                setBookingError(null);
                              }}
                              className={`
                                min-h-11 border
                                font-serif text-lg
                                transition-colors
                                focus-visible:outline-2
                                ${
                                  !slot.isAvailable
                                    ? "cursor-not-allowed border-[#D8C9B7] text-[#9B8B7D]! line-through"
                                    : selectedTime === slot.time
                                      ? "border-[#49301F] bg-[#49301F] text-[#F5EFE3]!"
                                      : "border-[#B6A795] text-[#28190F]! hover:bg-[#E6D4BD]"
                                }
                              `}
                            >
                              {formatTime(slot.time)}
                            </button>
                          ))}

                          {!slots.some(
                            (slot) => slot.isAvailable,
                          ) && (
                            <p className="col-span-full font-serif text-sm">
                              No available times.
                              Please select another date.
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Continue */}

                    <div className="mt-5 space-y-4 border-t border-[#D8C9B7] pt-5">
                      {canContinue && selectedDate && (
                        <p
                          aria-live="polite"
                          className="bg-[#EDE0CE] px-3 py-3 text-center font-serif text-base text-[#28190F]!"
                        >
                          {formatDate(selectedDate)}{" "}
                          · {formatTime(selectedTime)}
                        </p>
                      )}

                      {visibleBookingError && (
                        <p
                          role="alert"
                          className="font-serif text-sm text-[#8B382B]!"
                        >
                          {visibleBookingError}
                        </p>
                      )}

                      <RibbonButton
                        disabled={!canContinue}
                        onClick={() => {
                          if (checkSelectedSlot()) goTo(3);
                        }}
                      >
                        Continue
                      </RibbonButton>
                    </div>
                  </section>
                )}

                {/* =============================================
                    STEP 3 — CUSTOMER DETAILS
                ============================================== */}

                {step === 3 && (
                  <form
                    className={panelClass}
                    onSubmit={reviewDetails}
                  >
                    <h2 className="mb-4 font-display text-2xl leading-tight text-[#28190F]! sm:text-[28px]">
                      Personal information
                    </h2>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <Field label="First name *">
                        <input
                          className={fieldClass}
                          required
                          autoComplete="given-name"
                          value={form.firstName}
                          onChange={(event) =>
                            updateField(
                              "firstName",
                              event.target.value,
                            )
                          }
                          placeholder="Enter your first name"
                        />
                      </Field>

                      <Field label="Last name *">
                        <input
                          className={fieldClass}
                          required
                          autoComplete="family-name"
                          value={form.lastName}
                          onChange={(event) =>
                            updateField(
                              "lastName",
                              event.target.value,
                            )
                          }
                          placeholder="Enter your last name"
                        />
                      </Field>

                      <div className="sm:col-span-2">
                        <Field label="Email address *">
                          <input
                            className={fieldClass}
                            type="email"
                            required
                            autoComplete="email"
                            value={form.email}
                            onChange={(event) =>
                              updateField(
                                "email",
                                event.target.value,
                              )
                            }
                            placeholder="Enter your email address"
                          />
                        </Field>
                      </div>

                      <div className="sm:col-span-2">
                        <InternationalPhoneField
                          country={form.phoneCountry}
                          value={form.phone}
                          onCountryChange={(country) =>
                            updateField(
                              "phoneCountry",
                              country,
                            )
                          }
                          onChange={(value) =>
                            updateField("phone", value)
                          }
                        />
                      </div>
                    </div>

                    {/* Appointment preferences */}

                    <div className="mt-5 border-t border-[#D8C9B7] pt-5">
                      <h2 className="mb-4 font-display text-2xl leading-tight text-[#28190F]! sm:text-[28px]">
                        Your appointment
                      </h2>

                      <div className="space-y-3">
                        {serviceId === "showroom" ? (
                          <fieldset>
                            <legend className="font-serif text-base font-medium">
                              What are you looking for? *
                            </legend>

                            <p className="mb-2 font-serif text-sm italic text-[#6D5A49]!">
                              Select all that apply.
                            </p>

                            <div className="grid gap-2 sm:grid-cols-2">
                              {interests.map((interest) => (
                                <label
                                  key={interest}
                                  className="
                                    flex min-h-10 cursor-pointer
                                    items-center gap-2
                                    border border-[#B6A795]
                                    px-2.5 py-2
                                    font-serif text-sm leading-snug
                                    text-[#28190F]!
                                    hover:bg-[#EDE0CE]
                                  "
                                >
                                  <input
                                    type="checkbox"
                                    checked={
                                      form.interests.includes(
                                        interest,
                                      )
                                    }
                                    onChange={() =>
                                      toggleInterest(interest)
                                    }
                                    className="h-4 w-4 shrink-0 accent-[#49301F]"
                                  />

                                  {interest}
                                </label>
                              ))}
                            </div>
                          </fieldset>
                        ) : (
                          <>
                            <PremiumSelect
                              label="Who are we styling?"
                              placeholder="Select an option"
                              options={stylingOptions}
                              value={form.styling}
                              onChange={(value) =>
                                updateField(
                                  "styling",
                                  value,
                                )
                              }
                              required
                            />

                            <Field label="Wedding date (optional)">
                              <input
                                className={fieldClass}
                                type="date"
                                min={todayKey}
                                value={form.weddingDate}
                                onChange={(event) =>
                                  updateField(
                                    "weddingDate",
                                    event.target.value,
                                  )
                                }
                              />
                            </Field>
                          </>
                        )}

                        <PremiumSelect
                          label="Number of accompanying guests"
                          placeholder="Select number"
                          options={guestOptions}
                          value={form.guests}
                          onChange={(value) =>
                            updateField("guests", value)
                          }
                          required
                        />

                        <Field label="Anything you would like us to know? (optional)">
                          <textarea
                            className={`${fieldClass} min-h-23 resize-y`}
                            rows={3}
                            value={form.message}
                            onChange={(event) =>
                              updateField(
                                "message",
                                event.target.value,
                              )
                            }
                            placeholder={
                              serviceId === "signature"
                                ? "Style preferences, dietary requirements or special requests…"
                                : "Preferred styles, colours or special requests…"
                            }
                          />
                        </Field>
                      </div>
                    </div>

                    {visibleBookingError && (
                      <p
                        role="alert"
                        className="mt-4 font-serif text-sm text-[#8B382B]!"
                      >
                        {visibleBookingError}
                      </p>
                    )}

                    <div className="mt-5">
                      <RibbonButton type="submit">
                        Continue
                      </RibbonButton>
                    </div>
                  </form>
                )}

                {/* =============================================
                    STEP 4 — REVIEW APPOINTMENT
                ============================================== */}

                {step === 4 && (
                  <section className={panelClass}>
                    <h2 className="font-display text-2xl text-[#28190F]! sm:text-[28px]">
                      Review your details
                    </h2>

                    <dl className="mt-4 space-y-3 font-serif text-base">
                      {[
                        ["Name", fullName],

                        ["Email address", form.email],

                        [
                          "Phone number",
                          internationalPhone,
                        ],

                        [
                          serviceId === "showroom"
                            ? "Looking for"
                            : "Styling",

                          serviceId === "showroom"
                            ? form.interests.join(", ")
                            : form.styling,
                        ],

                        ...(
                          form.weddingDate &&
                          serviceId !== "showroom"
                            ? [
                                [
                                  "Wedding date",
                                  form.weddingDate,
                                ],
                              ]
                            : []
                        ),

                        [
                          "Accompanying guests",
                          form.guests,
                        ],

                        ...(
                          form.message.trim()
                            ? [
                                [
                                  "Additional requests",
                                  form.message,
                                ],
                              ]
                            : []
                        ),
                      ].map(([label, value]) => (
                        <div
                          key={label}
                          className="border-b border-[#D8C9B7] pb-3"
                        >
                          <dt className="text-sm text-[#6D5A49]!">
                            {label}
                          </dt>

                          <dd className="mt-1 wrap-break-word whitespace-pre-wrap text-[#28190F]!">
                            {value}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    <button
                      type="button"
                      className={`${editClass} mt-4`}
                      onClick={() => goTo(3)}
                    >
                      Edit your details
                    </button>

                    <p className="mt-5 font-serif text-sm leading-relaxed text-[#49301F]!">
                      Our team will contact you to
                      confirm your request.{" "}

                      {serviceId === "signature" &&
                        "The appointment fee is CHF 80; no online payment is collected here."}
                    </p>

                    {visibleBookingError && (
                      <p
                        role="alert"
                        className="mt-3 font-serif text-sm text-[#8B382B]!"
                      >
                        {visibleBookingError}
                      </p>
                    )}

                    <div className="mt-5">
                      <RibbonButton
                        disabled={submitting}
                        onClick={submitAppointment}
                      >
                        {submitting
                          ? "Submitting…"
                          : "Confirm Appointment"}
                      </RibbonButton>
                    </div>
                  </section>
                )}
              </div>
            )}
          </motion.div>
        </section>
      )}

      {/* Header and Footer are rendered globally in App.tsx */}
    </main>
  );
}