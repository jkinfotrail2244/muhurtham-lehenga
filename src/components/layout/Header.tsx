import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

import MegaMenu from "../navigation/MegaMenu";
import MobileMenu from "./MobileMenu";

/* ============================================================
   HEADER NAVIGATION
============================================================ */

const headerItems = [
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
   HEADER COMPONENT
============================================================ */

function Header() {
  const location = useLocation();

  const [mobileOpen, setMobileOpen] =
    useState(false);

  const [megaMenu, setMegaMenu] =
    useState<string | null>(null);

  /* ==========================================================
     CURRENT PATH
  ========================================================== */

  const currentPath =
    location.pathname.replace(/\/+$/, "");

  /* ==========================================================
     CLOSE MENUS
  ========================================================== */

  const closeMenus = () => {
    setMegaMenu(null);
    setMobileOpen(false);
  };

  /* ==========================================================
     ACTIVE NAVIGATION
  ========================================================== */

  const isActive = (path: string) => {
    if (path === "/en") {
      return currentPath === "/en";
    }

    /*
     * Keep Collections active when visiting
     * any collection or product detail page.
     */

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

  return (
    <>
      {/* =====================================================
          BRAND FONTS
      ===================================================== */}

      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600&family=Pinyon+Script&display=swap');
        `}
      </style>

      {/* =====================================================
          HEADER
      ===================================================== */}

      <header
        className="
          relative
          z-50
          border-b
          border-black/8
          bg-warm-white
        "
        onMouseLeave={() => setMegaMenu(null)}
      >
        {/* ===================================================
            BRAND ROW

            Existing logo design unchanged.
        =================================================== */}

        <div
          className="
            flex
            min-h-[140px]
            items-center
            justify-center
            px-5
            py-4
            lg:min-h-[170px]
          "
        >
          <Link
            to="/en"
            onClick={closeMenus}
            className="
              group
              flex
              flex-col
              items-center
              text-center
            "
            aria-label="Muhurtham Collection Home"
          >
            {/* MUHURTHAM */}

            <span
              className="
                block
                whitespace-nowrap
                text-[clamp(22px,6.5vw,43px)]
                font-medium
                uppercase
                leading-none
                tracking-[0.12em]
                text-[#28190F]
              "
              style={{
                fontFamily: "'Cinzel', Georgia, serif",
              }}
            >
              MUHURTHAM
            </span>

            {/* Collection */}

            <span
              className="
                mt-1
                block
                text-[36px]
                font-normal
                leading-[1.15]
                text-[#8B6B47]
                sm:text-[43px]
                lg:text-[49px]
              "
              style={{
                fontFamily:
                  "'Bickham Script Pro', 'Pinyon Script', cursive",
              }}
            >
              Collection
            </span>

            {/* Est. 2020 */}

            <span
              className="
                mt-2
                flex
                items-center
                justify-center
                gap-3
              "
            >
              <span
                aria-hidden="true"
                className="
                  h-px
                  w-7
                  bg-gradient-to-r
                  from-transparent
                  to-[#BD9866]
                  sm:w-12
                "
              />

              <span
                className="
                  whitespace-nowrap
                  text-[9px]
                  tracking-[0.28em]
                  text-[#8B6B47]
                  sm:text-[11px]
                "
                style={{
                  fontFamily: "'Cinzel', Georgia, serif",
                }}
              >
                Est. 2020
              </span>

              <span
                aria-hidden="true"
                className="
                  h-px
                  w-7
                  bg-gradient-to-l
                  from-transparent
                  to-[#BD9866]
                  sm:w-12
                "
              />
            </span>
          </Link>
        </div>

        {/* ===================================================
            DESKTOP NAVIGATION
        =================================================== */}

        <nav
          aria-label="Main navigation"
          className="
            hidden
            h-14.5
            items-center
            justify-center
            lg:flex
          "
        >
          <div
            className="
              flex
              items-center
              gap-9
            "
          >
            {headerItems.map((item) => {
              const active = isActive(item.path);

              const navigationClass = `
                group
                relative
                block
                py-5
                text-[9px]
                font-medium
                uppercase
                tracking-[0.2em]
                transition-opacity
                duration-300
                ${
                  active
                    ? "text-brown"
                    : "text-ink hover:opacity-55"
                }
              `;

              const underlineClass = `
                absolute
                bottom-2
                left-0
                h-px
                bg-brown
                transition-all
                duration-300
                ${
                  active
                    ? "w-full"
                    : "w-0 group-hover:w-full"
                }
              `;

              /* =============================================
                 COLLECTION MEGA MENU
              ============================================= */

              if (item.hasMegaMenu) {
                return (
                  <div
                    key={item.key}
                    className="relative"
                    onMouseEnter={() =>
                      setMegaMenu(item.key)
                    }
                  >
                    <Link
                      to={item.path}
                      onClick={closeMenus}
                      className={navigationClass}
                      aria-current={
                        currentPath === item.path
                          ? "page"
                          : undefined
                      }
                    >
                      {item.label}

                      <span
                        aria-hidden="true"
                        className={underlineClass}
                      />
                    </Link>
                  </div>
                );
              }

              /* =============================================
                 NORMAL NAVIGATION
              ============================================= */

              return (
                <Link
                  key={item.key}
                  to={item.path}
                  onMouseEnter={() =>
                    setMegaMenu(null)
                  }
                  onFocus={() => setMegaMenu(null)}
                  onClick={closeMenus}
                  className={navigationClass}
                  aria-current={
                    active ? "page" : undefined
                  }
                >
                  {item.label}

                  <span
                    aria-hidden="true"
                    className={underlineClass}
                  />
                </Link>
              );
            })}
          </div>
        </nav>

        {/* ===================================================
            MOBILE BAR
        =================================================== */}

        <div
          className="
            flex
            h-16
            items-center
            justify-between
            border-t
            border-black/6
            px-5
            lg:hidden
          "
        >
          {/* MOBILE MENU BUTTON */}

          <button
            type="button"
            onClick={() => {
              setMegaMenu(null);
              setMobileOpen(true);
            }}
            className="flex items-center gap-2"
            aria-label="Open menu"
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-panel"
          >
            <Menu
              size={20}
              strokeWidth={1.2}
              aria-hidden="true"
            />

            <span
              className="
                text-[9px]
                uppercase
                tracking-[0.18em]
              "
            >
              Menu
            </span>
          </button>

          {/* MOBILE RIGHT SIDE */}

          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={closeMenus}
              className={
                mobileOpen ? "block" : "hidden"
              }
              aria-label="Close menu"
            >
              <X
                size={20}
                strokeWidth={1.2}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {/* ===================================================
            DESKTOP MEGA MENU

            Existing component preserved.
        =================================================== */}

        <MegaMenu
          activeCategory={megaMenu}
          language="en"
          onClose={() => setMegaMenu(null)}
        />
      </header>

      {/* =====================================================
          MOBILE MENU
      ===================================================== */}

      <MobileMenu
        open={mobileOpen}
        onClose={closeMenus}
      />
    </>
  );
}

export default Header;