import {
  motion,
  useReducedMotion,
} from "framer-motion";

import { Link } from "react-router-dom";

/* ==========================================================
   CONTACT CONFIGURATION
========================================================== */

const contact = {
  brand: "MUHURTHAM Collection",

  street: "Moospark 8",

  city: "6221 Rickenbach LU",

  country: "Switzerland",

  email: "info@muhurtham.ch",

  phoneDisplay: "+41 79 930 32 37",

  phoneLink: "+41799303237",

  instagramHandle: "@muhurtham_lehenga",

  instagramUrl:
    "https://www.instagram.com/muhurtham_lehenga/",

  /*
   * Replace this search link with the official TikTok
   * profile URL when the account handle is confirmed.
   */

  tiktokUrl:
    "https://www.tiktok.com/search?q=MUHURTHAM%20Collection",
};

/* ==========================================================
   MAP CONFIGURATION
========================================================== */

const address =
  `${contact.street}, ${contact.city}, ${contact.country}`;

const encodedAddress =
  encodeURIComponent(address);

const encodedBusiness =
  encodeURIComponent(
    `${contact.brand}, ${address}`,
  );

const googleMapsUrl =
  `https://www.google.com/maps/search/?api=1&query=${encodedBusiness}`;

const googleDirectionsUrl =
  `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`;

const googleMapsEmbedUrl =
  `https://maps.google.com/maps?q=${encodedAddress}&z=15&output=embed`;

/* ==========================================================
   CUSTOM INSTAGRAM ICON

   No lucide-react Instagram import required.
========================================================== */

function InstagramIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="34"
      height="34"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect
        x="2.5"
        y="2.5"
        width="19"
        height="19"
        rx="5"
      />

      <circle
        cx="12"
        cy="12"
        r="4"
      />

      <circle
        cx="17.6"
        cy="6.5"
        r="1"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

/* ==========================================================
   CUSTOM TIKTOK ICON
========================================================== */

function TikTokIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="35"
      height="35"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        d="
          M14.3 2h3.1
          c.2 1.9 1.4 3.5 3.6 4v3.2
          a8 8 0 0 1-3.6-1.1v7.1
          a6.1 6.1 0 1 1-6.1-6.1
          c.3 0 .6 0 .9.1v3.3
          a3.2 3.2 0 1 0 2.1 3
          V2z
        "
      />
    </svg>
  );
}

/* ==========================================================
   SILK RIBBON BUTTON
========================================================== */

const buttonClass = `
  group relative isolate inline-flex
  min-h-[48px] items-center justify-center
  overflow-hidden
  border border-[#49301F]
  px-8 py-3.5
  font-serif text-[12px]
  font-medium uppercase
  tracking-[0.18em]
  transition-colors duration-500
  hover:text-[#28190F]!
  focus-visible:text-[#28190F]!
  focus-visible:outline
  focus-visible:outline-2
  focus-visible:outline-offset-4
  focus-visible:outline-[#BD9866]
  sm:px-12
`;

function SilkRibbon() {
  return (
    <>
      <span
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-0 -z-10
          origin-left scale-x-0
          bg-[#D6B88E]
          transition-transform duration-500 ease-out
          group-hover:scale-x-100
          group-focus-visible:scale-x-100
          motion-reduce:transition-none
        "
      />

      <span
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-y-0 left-0
          -z-10 w-1/3
          -translate-x-[200%]
          skew-x-[-20deg]
          bg-white/25
          transition-transform duration-700
          group-hover:translate-x-[400%]
          motion-reduce:hidden
        "
      />
    </>
  );
}

/* ==========================================================
   MAIN CONTACT PAGE
========================================================== */

export default function ContactPage() {
  const reduceMotion =
    useReducedMotion();

  const reveal = {
    initial: {
      opacity: reduceMotion ? 1 : 0,
      y: reduceMotion ? 0 : 18,
    },

    whileInView: {
      opacity: 1,
      y: 0,
    },

    viewport: {
      once: true,
      amount: 0.15,
    },

    transition: {
      duration: reduceMotion
        ? 0
        : 0.8,
    },
  };

  return (
    <main
      lang="en"
      className="
        min-h-screen overflow-hidden
        bg-[#FAF2E8]
        text-[#28190F]
      "
    >

      {/* ====================================================
          HERO SECTION
      ===================================================== */}

      <section
        className="
          relative isolate flex
          min-h-[260px]
          items-center overflow-hidden
          bg-[#28190F]
          sm:min-h-[290px]
          lg:min-h-[330px]
        "
      >
        <img
          src="/images/contact-hero.png"
          alt=""
          fetchPriority="high"
          onError={(event) => {
            event.currentTarget.style.visibility =
              "hidden";
          }}
          className="
            absolute inset-0 -z-20
            h-full w-full object-cover
            object-[center_45%]
          "
        />

        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10"
          style={{
            background:
              "linear-gradient(90deg, rgba(40,25,15,0.96) 0%, rgba(40,25,15,0.78) 30%, rgba(40,25,15,0.26) 65%, rgba(40,25,15,0.06) 100%)",
          }}
        />

        <motion.div
          initial={
            reduceMotion
              ? false
              : {
                  opacity: 0,
                  y: 15,
                }
          }
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: reduceMotion
              ? 0
              : 0.8,
          }}
          className="
            mx-auto w-full
            max-w-[1440px]
            px-6 py-12
            sm:px-10 lg:px-16
          "
        >
          <div className="max-w-[760px]">
            <h1
              className="
                font-display
                text-[42px] font-normal
                leading-[1.1]
                text-[#FAF2E8]!
                sm:text-[52px]
                lg:text-[60px]
              "
            >
              Contact & Location
            </h1>

            <p
              className="
                mt-3 font-serif
                text-[20px]
                leading-relaxed
                text-[#FAF2E8]!
                sm:text-[23px]
                lg:text-[25px]
              "
            >
              We look forward to welcoming you.
            </p>
          </div>
        </motion.div>
      </section>

      {/* ====================================================
          CONTACT INFORMATION AND LOCATION
      ===================================================== */}

      <section
        className="
          px-6 py-10
          sm:px-10 sm:py-12
          lg:px-12 lg:py-14
        "
      >
        <div
          className="
            mx-auto grid
            max-w-[1320px]
            grid-cols-1 items-stretch
            gap-8
            md:grid-cols-[0.85fr_1.15fr]
            lg:gap-10
          "
        >

          {/* ==================================================
              LEFT SIDE - SHOWROOM DETAILS
          =================================================== */}

          <motion.div
            {...reveal}
            className="
              flex flex-col
              justify-between
              md:border-r
              md:border-[#BD9866]/40
              md:pr-8
              lg:pr-12
            "
          >
            <div>
              <h2
                className="
                  font-display
                  text-[32px]
                  leading-tight
                  text-[#28190F]!
                  sm:text-[38px]
                  lg:text-[40px]
                "
              >
                Visit Our Showroom
              </h2>

              {/* Address */}

              <address
                className="
                  mt-6
                  font-serif
                  text-[21px]
                  not-italic
                  leading-[1.5]
                  text-[#28190F]!
                  sm:text-[23px]
                "
              >
                <span className="block italic">
                  {contact.brand}
                </span>

                <span className="block">
                  {contact.street}
                </span>

                <span className="block">
                  {contact.city}
                </span>

                <span className="block">
                  {contact.country}
                </span>
              </address>

              {/* Gold divider */}

              <div
                aria-hidden="true"
                className="
                  mt-6 mb-5
                  h-px w-14
                  bg-[#BD9866]
                "
              />

              {/* Visiting information */}

              <div
                className="
                  font-serif
                  text-[19px]
                  italic
                  leading-relaxed
                  text-[#49301F]!
                  sm:text-[21px]
                "
              >
                <p>
                  3 customer parking spaces
                </p>

                <p>
                  By appointment
                </p>
              </div>
            </div>

            {/* =================================================
                GET IN TOUCH
            ================================================= */}

            <div className="mt-10 lg:mt-12">
              <h2
                className="
                  font-display
                  text-[32px]
                  leading-tight
                  text-[#28190F]!
                  sm:text-[38px]
                  lg:text-[40px]
                "
              >
                Get in Touch
              </h2>

              {/* Email */}

              <a
                href={`mailto:${contact.email}`}
                className="
                  group relative mt-5
                  inline-block break-all
                  font-serif
                  text-[21px]
                  text-[#28190F]!
                  transition-colors duration-300
                  hover:text-[#927044]!
                  sm:text-[24px]
                "
              >
                {contact.email}

                <span
                  aria-hidden="true"
                  className="
                    absolute bottom-0 left-0
                    h-px w-full
                    origin-left scale-x-0
                    bg-[#BD9866]
                    transition-transform duration-300
                    group-hover:scale-x-100
                  "
                />
              </a>

              {/* Telephone */}

              <p
                className="
                  mt-2 font-serif
                  text-[18px]
                  italic
                  leading-relaxed
                  text-[#49301F]!
                  sm:text-[20px]
                "
              >
                Telephone:{" "}

                <a
                  href={`tel:${contact.phoneLink}`}
                  className="
                    whitespace-nowrap
                    text-[#49301F]!
                    transition-colors duration-300
                    hover:text-[#927044]!
                  "
                >
                  {contact.phoneDisplay}
                </a>
              </p>
            </div>
          </motion.div>

          {/* ==================================================
              RIGHT SIDE - GOOGLE MAP
          =================================================== */}

          <motion.div
            {...reveal}
            className="
              flex flex-col
              items-center justify-center
              min-w-0
            "
          >
            <div
              className="
                relative w-full
                aspect-[1.23/1]
                max-h-[440px]
                overflow-hidden
                border border-[#D8C9B7]
                bg-[#EDE0CE]
              "
            >
              <iframe
                title="Muhurtham Collection showroom location"
                src={googleMapsEmbedUrl}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
                className="
                  absolute inset-0
                  h-full w-full border-0
                "
              />
            </div>

            {/* Address below map */}

            <p
              className="
                mt-4
                text-center
                font-serif
                text-[18px]
                text-[#28190F]!
                sm:text-[21px]
              "
            >
              {contact.street}, {contact.city}
            </p>

            {/* Get Directions */}

            <a
              href={googleDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`
                ${buttonClass}
                mt-5
                bg-transparent
                text-[#28190F]!
              `}
            >
              <SilkRibbon />

              <span>
                Get Directions
              </span>
            </a>
          </motion.div>
        </div>
      </section>

      {/* ====================================================
          FOLLOW MUHURTHAM
      ===================================================== */}

      <section
        className="
          px-6 pt-0 pb-10
          sm:px-10 sm:pb-12
          lg:px-12 lg:pb-14
        "
      >
        <motion.div
          {...reveal}
          className="
            mx-auto max-w-[1320px]
            border-t border-[#BD9866]/40
            pt-8 text-center
            sm:pt-10
          "
        >
          <h2
            className="
              font-display
              text-[32px]
              leading-tight
              text-[#28190F]!
              sm:text-[38px]
            "
          >
            Follow MUHURTHAM
          </h2>

          {/* ==================================================
              SOCIAL MEDIA
          =================================================== */}

          <div
            className="
              mx-auto mt-7
              grid max-w-[680px]
              grid-cols-1
              gap-5
              sm:grid-cols-2
              sm:gap-0
            "
          >

            {/* Instagram */}

            <a
              href={contact.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="
                group flex items-start
                justify-center gap-4
                py-3
                text-left
                text-[#28190F]!
                transition-colors duration-300
                hover:text-[#927044]!
                sm:border-r
                sm:border-[#BD9866]/40
                sm:px-6
              "
            >
              <span
                className="
                  mt-1
                  shrink-0
                  transition-transform duration-300
                  motion-safe:group-hover:-translate-y-1
                "
              >
                <InstagramIcon />
              </span>

              <span>
                <span
                  className="
                    block font-serif
                    text-[24px]
                    leading-tight
                  "
                >
                  Instagram
                </span>

                <span
                  className="
                    mt-1 block font-serif
                    text-[16px]
                    italic
                    text-[#604531]!
                    sm:text-[18px]
                  "
                >
                  {contact.instagramHandle}
                </span>
              </span>
            </a>

            {/* TikTok */}

            <a
              href={contact.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="
                group flex items-start
                justify-center gap-4
                py-3
                text-left
                text-[#28190F]!
                transition-colors duration-300
                hover:text-[#927044]!
                sm:px-6
              "
            >
              <span
                className="
                  mt-1 shrink-0
                  transition-transform duration-300
                  motion-safe:group-hover:-translate-y-1
                "
              >
                <TikTokIcon />
              </span>

              <span>
                <span
                  className="
                    block font-serif
                    text-[24px]
                    leading-tight
                  "
                >
                  TikTok
                </span>

                <span
                  className="
                    mt-1 block font-serif
                    text-[16px] italic
                    text-[#604531]!
                    sm:text-[18px]
                  "
                >
                  MUHURTHAM Collection
                </span>
              </span>
            </a>
          </div>

          {/* Gold divider */}

          <div
            aria-hidden="true"
            className="
              mx-auto mt-8 mb-5
              h-px w-14
              bg-[#BD9866]
            "
          />

          {/* ==================================================
              CLIENT EXPERIENCES
          =================================================== */}

          <div>
            <h3
              className="
                font-display
                text-[25px]
                text-[#28190F]!
              "
            >
              Client Experiences
            </h3>

            <div
              className="
                mt-3 flex flex-wrap
                items-center justify-center
                gap-x-5 gap-y-2
                font-serif
                text-[18px]
                italic
                text-[#49301F]!
              "
            >
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="
                  border-b border-transparent
                  text-[#49301F]!
                  transition-colors duration-300
                  hover:border-[#BD9866]
                  hover:text-[#927044]!
                "
              >
                Read our Google reviews
              </a>

              <span
                className="text-[#BD9866]"
                aria-hidden="true"
              >
                ·
              </span>

              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="
                  border-b border-transparent
                  text-[#49301F]!
                  transition-colors duration-300
                  hover:border-[#BD9866]
                  hover:text-[#927044]!
                "
              >
                Share your experience
              </a>
            </div>
          </div>

          {/* ==================================================
              APPOINTMENT BUTTON
          =================================================== */}

          <div className="mt-8">
            <Link
              to="/en/appointment"
              className={`
                ${buttonClass}
                bg-[#28190F]
                text-[#FAF2E8]!
              `}
            >
              <SilkRibbon />

              <span>
                Book an Appointment
              </span>
            </Link>
          </div>
        </motion.div>
      </section>

      {/*
        Existing Header and Footer
        are rendered globally in App.tsx.
      */}

    </main>
  );
}