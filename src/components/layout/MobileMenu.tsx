import { useEffect, useState } from "react";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";

import {
  ChevronDown,
  X,
} from "lucide-react";

import {
  Link,
  useLocation,
} from "react-router-dom";

/* ============================================================
   MAIN MOBILE NAVIGATION
============================================================ */

const mobileNavigationItems = [
  {
    key: "home",
    label: "Home",
    path: "/en",
    hasMegaMenu: false,
  },
  {
    key: "appointment",
    label: "Appointment",
    path: "/en/appointment",
    hasMegaMenu: false,
  },
  {
    key: "collections",
    label: "Collections",
    path: "/en/collections",
    hasMegaMenu: true,
  },
  {
    key: "ourStory",
    label: "Our Story",
    path: "/en/our-story",
    hasMegaMenu: false,
  },
  {
    key: "showroom",
    label: "Showroom",
    path: "/en/showroom",
    hasMegaMenu: false,
  },
  {
    key: "contact",
    label: "Contact",
    path: "/en/contact",
    hasMegaMenu: false,
  },
];

/* ============================================================
   COLLECTION SUBMENU

   All six categories matching CollectionsPage.tsx.
============================================================ */

const collectionItems = [
  {
    key: "bridalLehengas",
    label: "Bridal Lehengas",
    path: "/en/lehengas/bridal",
  },
  {
    key: "guestLehengas",
    label: "Guest Lehengas",
    path: "/en/lehengas/occasion",
  },
  {
    key: "partywearSarees",
    label: "Partywear Sarees",
    path: "/en/sarees/occasion",
  },
  {
    key: "sherwanis",
    label: "Sherwanis",
    path: "/en/sherwanis",
  },
  {
    key: "anarkalis",
    label: "Anarkali Collection",
    path: "/en/anarkalis",
  },
  {
    key: "jewellery",
    label: "Jewellery",
    path: "/en/jewellery",
  },
];

/* ============================================================
   COLLECTION ROUTES
============================================================ */

const collectionRoutes = [
  "/en/collections",
  "/en/lehengas",
  "/en/sarees",
  "/en/sherwanis",
  "/en/anarkalis",
  "/en/jewellery",
];

/* ============================================================
   COMPONENT PROPS
============================================================ */

type MobileMenuProps = {
  open: boolean;
  onClose: () => void;
};

/* ============================================================
   MOBILE MENU COMPONENT
============================================================ */

function MobileMenu({
  open,
  onClose,
}: MobileMenuProps) {
  const location = useLocation();

  const reduceMotion = useReducedMotion();

  const [expanded, setExpanded] =
    useState<string | null>(null);

  const currentPath =
    location.pathname.replace(/\/+$/, "");

  /* ==========================================================
     ACTIVE NAVIGATION
  ========================================================== */

  const isActive = (path: string) => {
    if (path === "/en") {
      return currentPath === "/en";
    }

    if (path === "/en/collections") {
      return collectionRoutes.some(
        (route) =>
          currentPath === route ||
          currentPath.startsWith(`${route}/`),
      );
    }

    return (
      currentPath === path ||
      currentPath.startsWith(`${path}/`)
    );
  };

  /* ==========================================================
     CLOSE MOBILE MENU
  ========================================================== */

  const handleClose = () => {
    setExpanded(null);
    onClose();
  };

  /* ==========================================================
     PREVENT BACKGROUND SCROLL
  ========================================================== */

  useEffect(() => {
    if (!open) {
      return;
    }

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow =
        previousOverflow;
    };
  }, [open]);

  /* ==========================================================
     ESCAPE KEY
  ========================================================== */

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleKeyDown = (
      event: KeyboardEvent,
    ) => {
      if (event.key === "Escape") {
        setExpanded(null);
        onClose();
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyDown,
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown,
      );
    };
  }, [open, onClose]);

  /* ==========================================================
     MOBILE MENU
  ========================================================== */

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* =================================================
              BACKDROP
          ================================================= */}

          <motion.div
            className="
              fixed
              inset-0
              z-90
              bg-black/20
              backdrop-blur-[2px]
            "
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.3,
            }}
            onClick={handleClose}
            aria-hidden="true"
          />

          {/* =================================================
              MOBILE MENU PANEL
          ================================================= */}

          <motion.aside
            id="mobile-navigation-panel"
            className="
              fixed
              right-0
              top-0
              z-100

              flex
              h-dvh
              w-[min(88vw,430px)]
              flex-col

              bg-ivory
            "
            initial={{
              x: reduceMotion ? 0 : "100%",
            }}
            animate={{ x: 0 }}
            exit={{
              x: reduceMotion ? 0 : "100%",
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.5,
              ease: [0.22, 1, 0.36, 1],
            }}
            aria-label="Mobile navigation"
          >
            {/* ===============================================
                MENU HEADER
            =============================================== */}

            <div
              className="
                flex
                items-center
                justify-between

                border-b
                border-black/10

                px-6
                py-6
              "
            >
              <span className="eyebrow text-brown">
                Menu
              </span>

              <button
                type="button"
                onClick={handleClose}
                aria-label="Close menu"
                className="
                  transition-opacity
                  duration-300
                  hover:opacity-55
                  focus-visible:outline
                  focus-visible:outline-2
                  focus-visible:outline-offset-4
                "
              >
                <X
                  size={21}
                  strokeWidth={1.2}
                  aria-hidden="true"
                />
              </button>
            </div>

            {/* ===============================================
                NAVIGATION ITEMS
            =============================================== */}

            <nav
              aria-label="Mobile main navigation"
              className="
                min-h-0
                flex-1
                overflow-y-auto
                overscroll-contain
                px-6
                py-8
              "
            >
              <div className="space-y-1">
                {mobileNavigationItems.map(
                  (item) => {
                    const active = isActive(
                      item.path,
                    );

                    /* ========================================
                       NORMAL NAVIGATION LINK
                    ======================================== */

                    if (!item.hasMegaMenu) {
                      return (
                        <Link
                          key={item.key}
                          to={item.path}
                          onClick={handleClose}
                          aria-current={
                            active
                              ? "page"
                              : undefined
                          }
                          className={`
                            block
                            border-b
                            border-black/8
                            py-5
                            font-display
                            text-2xl
                            transition-colors
                            duration-300
                            ${
                              active
                                ? "text-brown"
                                : "text-ink hover:text-brown"
                            }
                          `}
                        >
                          {item.label}
                        </Link>
                      );
                    }

                    /* ========================================
                       COLLECTIONS DROPDOWN
                    ======================================== */

                    const isExpanded =
                      expanded === item.key;

                    return (
                      <div
                        key={item.key}
                        className="
                          border-b
                          border-black/8
                        "
                      >
                        {/* Collection dropdown button */}

                        <button
                          type="button"
                          onClick={() =>
                            setExpanded(
                              isExpanded
                                ? null
                                : item.key,
                            )
                          }
                          aria-expanded={
                            isExpanded
                          }
                          aria-controls={
                            isExpanded
                              ? `mobile-menu-${item.key}`
                              : undefined
                          }
                          className={`
                            flex
                            w-full
                            items-center
                            justify-between
                            py-5
                            font-display
                            text-2xl
                            transition-colors
                            duration-300
                            ${
                              active ||
                              isExpanded
                                ? "text-brown"
                                : "text-ink hover:text-brown"
                            }
                          `}
                        >
                          {item.label}

                          <ChevronDown
                            size={17}
                            strokeWidth={1.2}
                            aria-hidden="true"
                            className={`
                              shrink-0
                              transition-transform
                              duration-300
                              motion-reduce:transition-none
                              ${
                                isExpanded
                                  ? "rotate-180"
                                  : ""
                              }
                            `}
                          />
                        </button>

                        {/* ====================================
                            COLLECTION DROPDOWN CONTENT
                        ==================================== */}

                        <AnimatePresence>
                          {isExpanded && (
                            <motion.div
                              id={`mobile-menu-${item.key}`}
                              initial={{
                                height: 0,
                                opacity: 0,
                              }}
                              animate={{
                                height: "auto",
                                opacity: 1,
                              }}
                              exit={{
                                height: 0,
                                opacity: 0,
                              }}
                              transition={{
                                duration:
                                  reduceMotion
                                    ? 0
                                    : 0.3,
                                ease: "easeInOut",
                              }}
                              className="
                                overflow-hidden
                              "
                            >
                              <div
                                className="
                                  pb-4
                                  pl-2
                                "
                              >
                                {/* VIEW ALL COLLECTIONS */}

                                <Link
                                  to="/en/collections"
                                  onClick={
                                    handleClose
                                  }
                                  aria-current={
                                    currentPath ===
                                    "/en/collections"
                                      ? "page"
                                      : undefined
                                  }
                                  className="
                                    block
                                    py-3

                                    text-[10px]
                                    font-medium
                                    uppercase
                                    tracking-[0.16em]

                                    text-brown

                                    transition-opacity
                                    duration-300
                                    hover:opacity-60
                                  "
                                >
                                  View All Collections
                                </Link>

                                {/* COLLECTION CATEGORIES */}

                                <ul className="space-y-0.5">
                                  {collectionItems.map(
                                    (collection) => {
                                      const collectionActive =
                                        isActive(
                                          collection.path,
                                        );

                                      return (
                                        <li
                                          key={
                                            collection.key
                                          }
                                        >
                                          <Link
                                            to={
                                              collection.path
                                            }
                                            onClick={
                                              handleClose
                                            }
                                            aria-current={
                                              currentPath ===
                                              collection.path
                                                ? "page"
                                                : undefined
                                            }
                                            className={`
                                              group
                                              relative
                                              flex
                                              items-center
                                              gap-3

                                              border-l
                                              py-3
                                              pl-4

                                              text-sm

                                              transition-colors
                                              duration-300

                                              ${
                                                collectionActive
                                                  ? "border-[#BD9866] font-medium text-brown"
                                                  : "border-[#BD9866]/25 text-black/70 hover:border-[#BD9866] hover:text-brown"
                                              }
                                            `}
                                          >
                                            <span>
                                              {
                                                collection.label
                                              }
                                            </span>
                                          </Link>
                                        </li>
                                      );
                                    },
                                  )}
                                </ul>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  },
                )}
              </div>
            </nav>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

export default MobileMenu;