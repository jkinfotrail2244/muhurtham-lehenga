import { ArrowUpRight, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

/* ============================================================
   QUICK LINKS
============================================================ */

const quickLinks = [
  { label: "Home", path: "/en" },
  { label: "Appointment", path: "/en/appointment" },
  { label: "Our Story", path: "/en/our-story" },
  { label: "Showroom", path: "/en/showroom" },
  { label: "Contact & Location", path: "/en/contact" },
];

/* ============================================================
   COLLECTION LINKS
============================================================ */

const collectionLinks = [
  { label: "Lehengas", path: "/en/lehengas" },
  { label: "Sarees", path: "/en/sarees" },
  { label: "Sherwanis", path: "/en/sherwanis" },
  { label: "Anarkali Collection", path: "/en/anarkalis" },
  { label: "Jewellery", path: "/en/jewellery" },
  { label: "All Collections", path: "/en/collections" },
];

/* ============================================================
   SOCIAL MEDIA LINKS
============================================================ */

const socialLinks = [
  {
    label: "Instagram",
    url: "https://www.instagram.com/muhurtham_lehenga/",
  },
  {
    label: "TikTok",
    url: "https://www.tiktok.com/search?q=MUHURTHAM%20Collection",
  },
];

/* ============================================================
   DUAL GOLD LINE GLOW ANIMATION
============================================================ */

const footerAnimationStyles = `

  /* ========================================================
     BASE LINK STYLE
  ======================================================== */

  .muhurtham-footer .footer-glow-link {
    position: relative;
    display: inline-flex;
    align-items: center;
    width: fit-content;
    max-width: 100%;
    isolation: isolate;

    color: #F5EFE3 !important;
    text-decoration: none !important;

    transition:
      color 350ms ease,
      text-shadow 350ms ease,
      background-color 350ms ease,
      box-shadow 350ms ease;
  }

  /* ========================================================
     SHARED GOLD LINE STYLES
  ======================================================== */

  .muhurtham-footer .footer-glow-link::before,
  .muhurtham-footer .footer-glow-link::after {
    content: "";
    position: absolute;

    left: 0;
    right: 0;

    height: 1px;

    pointer-events: none;

    opacity: 0;

    transform: scaleX(0);

    transition:
      transform 550ms cubic-bezier(0.22, 1, 0.36, 1),
      opacity 300ms ease,
      box-shadow 400ms ease;
  }

  /* ========================================================
     TOP LINE — LEFT TO RIGHT
  ======================================================== */

  .muhurtham-footer .footer-glow-link::before {
    top: 0;

    transform-origin: left center;

    background: linear-gradient(
      90deg,
      #BD9866 0%,
      #D6B88E 45%,
      #FFEAC2 100%
    );
  }

  /* ========================================================
     BOTTOM LINE — RIGHT TO LEFT
  ======================================================== */

  .muhurtham-footer .footer-glow-link::after {
    bottom: 0;

    transform-origin: right center;

    background: linear-gradient(
      270deg,
      #BD9866 0%,
      #D6B88E 45%,
      #FFEAC2 100%
    );
  }

  /* ========================================================
     HOVER TEXT GLOW
  ======================================================== */

  .muhurtham-footer .footer-glow-link:is(
    :hover,
    :focus-visible
  ) {
    color: #F5D7A3 !important;

    text-shadow:
      0 0 6px rgba(214, 184, 142, 0.65),
      0 0 14px rgba(214, 184, 142, 0.40),
      0 0 24px rgba(189, 152, 102, 0.20);
  }

  /* ========================================================
     REVEAL BOTH GOLD LINES
  ======================================================== */

  .muhurtham-footer .footer-glow-link:is(
    :hover,
    :focus-visible
  )::before,

  .muhurtham-footer .footer-glow-link:is(
    :hover,
    :focus-visible
  )::after {
    transform: scaleX(1);

    opacity: 1;

    box-shadow:
      0 0 5px rgba(255, 234, 194, 0.90),
      0 0 10px rgba(214, 184, 142, 0.65),
      0 0 18px rgba(189, 152, 102, 0.35);
  }

  /* ========================================================
     QUICK LINKS & COLLECTION LINKS
  ======================================================== */

  .muhurtham-footer .footer-navigation-link {
    padding: 7px 0;
  }

  /* ========================================================
     SHOWROOM LOCATION
  ======================================================== */

  .muhurtham-footer .footer-location-link {
    padding: 7px 0;
  }

  .muhurtham-footer .footer-location-icon {
    color: #BD9866;

    transition:
      color 350ms ease,
      filter 350ms ease;
  }

  .muhurtham-footer .footer-location-link:is(
    :hover,
    :focus-visible
  ) .footer-location-icon {
    color: #F5D7A3;

    filter: drop-shadow(
      0 0 6px rgba(214, 184, 142, 0.70)
    );
  }

  /* ========================================================
     APPOINTMENT BUTTON
  ======================================================== */

  .muhurtham-footer .footer-appointment-button {
    position: relative;

    border: 1px solid rgba(189, 152, 102, 0.65);

    background: transparent;

    transition:
      color 350ms ease,
      border-color 350ms ease,
      background-color 350ms ease,
      box-shadow 350ms ease,
      text-shadow 350ms ease;
  }

  .muhurtham-footer .footer-appointment-button::before {
    top: -1px;
    left: -1px;
    right: -1px;

    height: 2px;
  }

  .muhurtham-footer .footer-appointment-button::after {
    bottom: -1px;
    left: -1px;
    right: -1px;

    height: 2px;
  }

  .muhurtham-footer .footer-appointment-button:is(
    :hover,
    :focus-visible
  ) {
    color: #FFEAC2 !important;

    border-color: #D6B88E;

    background-color: rgba(214, 184, 142, 0.07);

    box-shadow:
      0 0 18px rgba(189, 152, 102, 0.14),
      inset 0 0 16px rgba(189, 152, 102, 0.08);
  }

  /* ========================================================
     APPOINTMENT ARROW GLOW
  ======================================================== */

  .muhurtham-footer .footer-appointment-arrow {
    transition:
      color 350ms ease,
      filter 350ms ease;
  }

  .muhurtham-footer .footer-appointment-button:is(
    :hover,
    :focus-visible
  ) .footer-appointment-arrow {
    color: #FFEAC2;

    filter: drop-shadow(
      0 0 5px rgba(214, 184, 142, 0.65)
    );
  }

  /* ========================================================
     BOTTOM SOCIAL MEDIA LINKS
  ======================================================== */

  .muhurtham-footer .footer-bottom-link {
    padding: 6px 0;

    color: #D6B88E !important;
  }

  /* ========================================================
     KEYBOARD ACCESSIBILITY
  ======================================================== */

  .muhurtham-footer .footer-glow-link:focus-visible {
    outline: 1px solid #D6B88E;

    outline-offset: 5px;
  }

  /* ========================================================
     REDUCED MOTION
  ======================================================== */

  @media (prefers-reduced-motion: reduce) {

    .muhurtham-footer .footer-glow-link,
    .muhurtham-footer .footer-glow-link::before,
    .muhurtham-footer .footer-glow-link::after,
    .muhurtham-footer .footer-location-icon,
    .muhurtham-footer .footer-appointment-arrow {
      transition: none;
    }
  }

`;

/* ============================================================
   SHARED STYLES
============================================================ */

const headingClass =
  "mb-4 text-xs font-medium uppercase tracking-[0.20em] text-[#D6B88E]!";

const linkClass =
  "footer-glow-link footer-navigation-link text-sm leading-relaxed";

const bottomLinkClass =
  "footer-glow-link footer-bottom-link text-xs";

/* ============================================================
   FOOTER COMPONENT
============================================================ */

export default function Footer() {
  return (
    <footer
      className="
        muhurtham-footer
        bg-[#28190F]
        text-[#F5EFE3]
      "
    >
      {/* Footer animation styles */}

      <style>{footerAnimationStyles}</style>

      <div
        className="
          mx-auto
          max-w-[1600px]

          px-6
          py-12

          sm:px-10

          lg:px-16
          lg:py-16
        "
      >
        {/* ===================================================
            MAIN FOOTER GRID
        =================================================== */}

        <div
          className="
            grid

            gap-x-10
            gap-y-10

            md:grid-cols-2
            lg:grid-cols-[1.4fr_0.8fr_0.9fr_1fr]
          "
        >
          {/* =================================================
              BRAND LOGO
          ================================================= */}

          <div
            className="
              flex
              flex-col
              items-center

              text-center

              md:items-start
              md:text-left
            "
          >
            <Link
              to="/en"
              aria-label="Muhurtham Collection Home"
              className="
                inline-flex
                flex-col
                items-center

                text-center

                focus-visible:outline
                focus-visible:outline-2
                focus-visible:outline-offset-4
              "
            >
              {/* MUHURTHAM */}

              <span
                className="
                  whitespace-nowrap

                  font-medium
                  leading-none
                  tracking-[0.12em]

                  text-[clamp(22px,4vw,30px)]
                  text-[#BD9866]!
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

                  text-[40px]
                  leading-[1.15]
                  text-[#D6B88E]!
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
                  gap-3
                "
              >
                <span
                  aria-hidden="true"
                  className="
                    h-px
                    w-7
                    bg-[#BD9866]/70
                  "
                />

                <span
                  className="
                    text-[10px]
                    tracking-[0.28em]
                    text-[#D6B88E]!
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
                    bg-[#BD9866]/70
                  "
                />
              </span>
            </Link>

            {/* Brand tagline */}

            <p
              className="
                mt-6
                max-w-[280px]

                font-display
                text-lg
                leading-relaxed

                text-[#E5D6C3]!
              "
            >
              Dressing your most beautiful moments.
            </p>
          </div>

          {/* =================================================
              QUICK LINKS
          ================================================= */}

          <nav aria-label="Quick links">
            <h2 className={headingClass}>
              Quick Links
            </h2>

            <ul className="space-y-1">
              {quickLinks.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={linkClass}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* =================================================
              COLLECTION LINKS
          ================================================= */}

          <nav aria-label="Collections">
            <h2 className={headingClass}>
              Collections
            </h2>

            <ul className="space-y-1">
              {collectionLinks.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={linkClass}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* =================================================
              VISIT OUR SHOWROOM
          ================================================= */}

          <div>
            <h2 className={headingClass}>
              Visit Us
            </h2>

            {/* Showroom location */}

            <Link
              to="/en/contact"
              className="
                footer-glow-link
                footer-location-link

                items-start!
                gap-2

                text-sm
                leading-relaxed
              "
            >
              <MapPin
                size={17}
                strokeWidth={1.4}
                aria-hidden="true"
                className="
                  footer-location-icon

                  mt-0.5
                  shrink-0
                "
              />

              <span>
                Moospark 8
                <br />
                6221 Rickenbach LU
                <br />
                Switzerland
              </span>
            </Link>

            {/* Showroom description */}

            <p
              className="
                mt-4

                text-sm
                leading-relaxed

                text-[#E5D6C3]!
              "
            >
              Discover our bridal and occasionwear
              collections in person.
            </p>

            {/* ===============================================
                BOOK AN APPOINTMENT
            =============================================== */}

            <Link
              to="/en/appointment"
              className="
                footer-glow-link
                footer-appointment-button

                mt-6
                inline-flex
                min-h-12

                items-center
                justify-center
                gap-2.5

                px-4
                py-3

                text-[10px]
                font-medium
                uppercase
                tracking-[0.13em]
              "
            >
              <span>
                Book an Appointment
              </span>

              <ArrowUpRight
                size={15}
                strokeWidth={1.5}
                aria-hidden="true"
                className="
                  footer-appointment-arrow
                  shrink-0
                "
              />
            </Link>
          </div>
        </div>

        {/* ===================================================
            BOTTOM FOOTER

            Copyright + Instagram + TikTok only.
        =================================================== */}

        <div
          className="
            mt-10

            flex
            flex-col
            items-center
            justify-between
            gap-4

            border-t
            border-[#BD9866]/25

            pt-5

            text-center

            sm:flex-row
            sm:text-left
          "
        >
          {/* Copyright */}

          <p
            className="
              text-xs
              leading-relaxed
              text-[#D6B88E]!
            "
          >
            © {new Date().getFullYear()}{" "}
            Muhurtham Collection. All rights reserved.
          </p>

          {/* Social media links */}

          <nav
            aria-label="Social media"
            className="
              flex
              flex-wrap
              items-center
              justify-center

              gap-x-6
              gap-y-2
            "
          >
            {socialLinks.map((item) => (
              <a
                key={item.label}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className={bottomLinkClass}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}