import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";

import { ArrowUpRight } from "lucide-react";

import {
  Link,
  useLocation,
} from "react-router-dom";

import {
  collectionNavigationItems,
} from "../../data/navigation";

/* ============================================================
   COMPONENT PROPS
============================================================ */

type MegaMenuProps = {
  activeCategory: string | null;

  /*
   * Retained for compatibility with Header.tsx.
   * The website now uses English routes only.
   */

  language: string;

  onClose: () => void;
};

/* ============================================================
   CATEGORY TYPES
============================================================ */

type CategoryItem = {
  label: string;
  path: string;
};

type CategoryGroup = {
  title: string;
  path: string;
  items: CategoryItem[];
};

/* ============================================================
   CATEGORY DATA
============================================================ */

const categoryGroups: Record<string, CategoryGroup> = {
  /* ==========================================================
     MAIN COLLECTIONS
  ========================================================== */

  collections: {
    title: "Collections",

    path: "/en/collections",

    items: collectionNavigationItems.map(
      (item) => ({
        label: item.label,
        path: `/en/${item.path}`,
      }),
    ),
  },

  /* ==========================================================
     LEHENGAS
  ========================================================== */

  lehengas: {
    title: "Lehengas",

    path: "/en/lehengas",

    items: [
      {
        label: "Bridal Lehengas",
        path: "/en/lehengas/bridal",
      },
      {
        label: "Guest Lehengas",
        path: "/en/lehengas/occasion",
      },
    ],
  },

  /* ==========================================================
     SAREES
  ========================================================== */

  sarees: {
    title: "Sarees",

    path: "/en/sarees",

    items: [
      {
        label: "Bridal Sarees",
        path: "/en/sarees/bridal",
      },
      {
        label: "Partywear Sarees",
        path: "/en/sarees/occasion",
      },
    ],
  },

  /* ==========================================================
     SHERWANIS
  ========================================================== */

  sherwanis: {
    title: "Sherwanis",

    path: "/en/sherwanis",

    items: [
      {
        label: "Groom Sherwanis",
        path: "/en/sherwanis/groom",
      },
      {
        label: "Occasion Sherwanis",
        path: "/en/sherwanis/occasion",
      },
    ],
  },

  /* ==========================================================
     ANARKALI COLLECTION
  ========================================================== */

  anarkalis: {
    title: "Anarkali Collection",

    path: "/en/anarkalis",

    items: [
      {
        label: "Anarkali Collection",
        path: "/en/anarkalis",
      },
    ],
  },

  /* ==========================================================
     JEWELLERY
  ========================================================== */

  jewellery: {
    title: "Jewellery",

    path: "/en/jewellery",

    items: [
      {
        label: "Jewellery Collection",
        path: "/en/jewellery",
      },
    ],
  },
};

/* ============================================================
   MEGA MENU ANIMATION STYLES
============================================================ */

const megaMenuStyles = `

  /* ========================================================
     COLLECTION LINK
  ======================================================== */

  .muhurtham-mega-menu .collection-menu-link {
    position: relative;

    color: #28190F !important;

    text-decoration: none !important;

    transition:
      color 300ms ease,
      background-color 300ms ease;
  }

  /* ========================================================
     ANIMATED GOLD UNDERLINE
  ======================================================== */

  .muhurtham-mega-menu .collection-menu-link::after {
    content: "";

    position: absolute;

    left: 0;
    right: 0;
    bottom: -1px;

    height: 1px;

    background: linear-gradient(
      90deg,
      #BD9866,
      #D6B88E
    );

    transform: scaleX(0);

    transform-origin: left center;

    transition:
      transform 450ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  /* ========================================================
     LINK HOVER
  ======================================================== */

  .muhurtham-mega-menu .collection-menu-link:is(
    :hover,
    :focus-visible
  ) {
    color: #8B6B47 !important;
  }

  .muhurtham-mega-menu .collection-menu-link:is(
    :hover,
    :focus-visible
  )::after {
    transform: scaleX(1);
  }

  /* ========================================================
     ACTIVE COLLECTION
  ======================================================== */

  .muhurtham-mega-menu .collection-menu-link.is-active {
    color: #8B6B47 !important;
  }

  .muhurtham-mega-menu .collection-menu-link.is-active::after {
    transform: scaleX(1);
  }

  /* ========================================================
     COLLECTION ARROW
  ======================================================== */

  .muhurtham-mega-menu .collection-menu-arrow {
    color: #8B6B47;

    opacity: 0.65;

    transition:
      transform 350ms ease,
      opacity 350ms ease,
      color 350ms ease;
  }

  .muhurtham-mega-menu .collection-menu-link:is(
    :hover,
    :focus-visible
  ) .collection-menu-arrow {
    opacity: 1;

    color: #BD9866;

    transform: translate(3px, -3px);
  }

  /* ========================================================
     VIEW ALL BUTTON
  ======================================================== */

  .muhurtham-mega-menu .mega-view-all {
    color: #28190F !important;

    border: 1px solid #49301F;

    background: transparent;

    text-decoration: none !important;

    transition:
      background-color 350ms ease,
      color 350ms ease,
      border-color 350ms ease;
  }

  .muhurtham-mega-menu .mega-view-all:is(
    :hover,
    :focus-visible
  ) {
    background-color: #28190F;

    color: #F5EFE3 !important;

    border-color: #28190F;
  }

  /* ========================================================
     VIEW ALL BUTTON ARROW
  ======================================================== */

  .muhurtham-mega-menu .mega-view-all-arrow {
    transition:
      transform 350ms ease;
  }

  .muhurtham-mega-menu .mega-view-all:is(
    :hover,
    :focus-visible
  ) .mega-view-all-arrow {
    transform: translate(3px, -3px);
  }

  /* ========================================================
     KEYBOARD ACCESSIBILITY
  ======================================================== */

  .muhurtham-mega-menu a:focus-visible {
    outline: 1px solid #BD9866;

    outline-offset: 4px;
  }

  /* ========================================================
     REDUCED MOTION ACCESSIBILITY
  ======================================================== */

  @media (prefers-reduced-motion: reduce) {

    .muhurtham-mega-menu .collection-menu-link,
    .muhurtham-mega-menu .collection-menu-link::after,
    .muhurtham-mega-menu .collection-menu-arrow,
    .muhurtham-mega-menu .mega-view-all,
    .muhurtham-mega-menu .mega-view-all-arrow {
      transition: none;
    }

    .muhurtham-mega-menu .collection-menu-arrow,
    .muhurtham-mega-menu .mega-view-all-arrow {
      transform: none !important;
    }
  }

`;

/* ============================================================
   MEGA MENU COMPONENT
============================================================ */

function MegaMenu({
  activeCategory,
  onClose,
}: MegaMenuProps) {
  const location = useLocation();

  const reduceMotion = useReducedMotion();

  const currentPath =
    location.pathname.replace(/\/+$/, "");

  /* ==========================================================
     CURRENT CATEGORY
  ========================================================== */

  const category = activeCategory
    ? categoryGroups[activeCategory]
    : undefined;

  /* ==========================================================
     ACTIVE COLLECTION LINK
  ========================================================== */

  const isActive = (path: string) => {
    return (
      currentPath === path ||
      currentPath.startsWith(`${path}/`)
    );
  };

  return (
    <>
      {/* Mega menu animation styles */}

      <style>{megaMenuStyles}</style>

      <AnimatePresence>
        {category && activeCategory && (
          <motion.div
            key={activeCategory}
            initial={{
              opacity: 0,
              y: reduceMotion ? 0 : -8,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            exit={{
              opacity: 0,
              y: reduceMotion ? 0 : -5,
              pointerEvents: "none",
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.28,
              ease: [0.22, 1, 0.36, 1],
            }}
            onMouseLeave={onClose}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                onClose();
              }
            }}
            className="
              muhurtham-mega-menu

              absolute
              left-0
              right-0
              top-full
              z-40

              hidden
              lg:block

              border-t
              border-b
              border-[#BD9866]/25

              bg-[#F5EFE3]

              shadow-[0_18px_35px_rgba(40,25,15,0.10)]
            "
          >
            {/* ===============================================
                INNER MENU CONTAINER
            =============================================== */}

            <div
              className="
                mx-auto
                max-w-[1200px]

                px-10
                py-7

                xl:px-16
              "
            >
              {/* =============================================
                  COLLECTION LINKS

                  Three columns with two rows.
                  No images.
              ============================================= */}

              <nav
                aria-label={`${category.title} submenu`}
                className="
                  grid
                  grid-cols-3

                  gap-x-12
                  gap-y-2
                "
              >
                {category.items.map((item) => {
                  const active = isActive(
                    item.path,
                  );

                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={onClose}
                      aria-current={
                        currentPath === item.path
                          ? "page"
                          : undefined
                      }
                      className={`
                        collection-menu-link

                        group
                        flex
                        items-center
                        justify-between
                        gap-3

                        border-b
                        border-[#28190F]/15

                        py-4

                        font-display
                        text-base
                        leading-relaxed

                        xl:text-lg

                        ${
                          active
                            ? "is-active"
                            : ""
                        }
                      `}
                    >
                      <span>
                        {item.label}
                      </span>

                      <ArrowUpRight
                        size={15}
                        strokeWidth={1.2}
                        aria-hidden="true"
                        className="
                          collection-menu-arrow
                          shrink-0
                        "
                      />
                    </Link>
                  );
                })}
              </nav>

              {/* =============================================
                  VIEW ALL COLLECTIONS BUTTON
              ============================================= */}

              <div
                className="
                  mt-6
                  flex
                  items-center
                  justify-center
                "
              >
                <Link
                  to={category.path}
                  onClick={onClose}
                  className="
                    mega-view-all

                    group
                    inline-flex
                    min-h-11

                    items-center
                    justify-center
                    gap-3

                    px-7
                    py-3

                    text-[10px]
                    font-medium
                    uppercase
                    tracking-[0.18em]
                  "
                >
                  <span>
                    {activeCategory ===
                    "collections"
                      ? "View All Collections"
                      : "View All"}
                  </span>

                  <ArrowUpRight
                    size={14}
                    strokeWidth={1.3}
                    aria-hidden="true"
                    className="
                      mega-view-all-arrow
                      shrink-0
                    "
                  />
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default MegaMenu;