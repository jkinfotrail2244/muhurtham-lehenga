import {
  motion,
  useReducedMotion,
} from "framer-motion";

import { Link } from "react-router-dom";

/* ==========================================================
   SHOWROOM IMAGES
========================================================== */

const images = {
  hero: "/images/show-story.png",
  showroomFirst: "/images/showroom3.png",
  showroomSecond: "/images/showroom2.png",
};

/* ==========================================================
   SHARED SHOWROOM IMAGE CONTAINER

   Both images use exactly the same width and side margins.
========================================================== */

const showroomContainerClass = `
  mx-auto
  w-full
  max-w-[1920px]
  px-4
  sm:px-6
  lg:px-[3vw]
`;

/* ==========================================================
   APPOINTMENT BUTTON
   SILK RIBBON REVEAL
========================================================== */

function AppointmentButton() {
  return (
    <Link
      to="/en/appointment"
      className="
        group relative isolate inline-flex
        min-h-[48px] items-center justify-center
        overflow-hidden

        border border-[#49301F]
        bg-[#28190F]

        px-8 py-3.5

        font-serif text-[12px]
        font-medium uppercase
        tracking-[0.18em]

        text-[#FAF2E8]!

        transition-colors duration-500

        hover:text-[#28190F]!
        focus-visible:text-[#28190F]!

        focus-visible:outline
        focus-visible:outline-2
        focus-visible:outline-offset-4
        focus-visible:outline-[#BD9866]

        sm:px-12
      "
    >
      {/* Champagne gold ribbon */}

      <span
        aria-hidden="true"
        className="
          pointer-events-none
          absolute inset-0 -z-10

          origin-left
          scale-x-0

          bg-[#D6B88E]

          transition-transform
          duration-500
          ease-out

          group-hover:scale-x-100
          group-focus-visible:scale-x-100

          motion-reduce:transition-none
        "
      />

      {/* Silk light reflection */}

      <span
        aria-hidden="true"
        className="
          pointer-events-none
          absolute inset-y-0 left-0
          -z-10

          w-1/3
          -translate-x-[200%]
          skew-x-[-20deg]

          bg-white/25

          transition-transform
          duration-700

          group-hover:translate-x-[400%]

          motion-reduce:hidden
        "
      />

      <span>Book an Appointment</span>
    </Link>
  );
}

/* ==========================================================
   SHOWROOM IMAGE COMPONENT

   First image  : 12:5
   Second image : 3:1
   Mobile       : 16:9

   Equal width, different heights.
========================================================== */

type ShowroomImageProps = {
  src: string;
  alt: string;
  first?: boolean;
};

function ShowroomImage({
  src,
  alt,
  first = false,
}: ShowroomImageProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={
        reduceMotion
          ? false
          : {
              opacity: 0,
              y: 20,
            }
      }
      whileInView={{
        opacity: 1,
        y: 0,
      }}
      viewport={{
        once: true,
        amount: 0.15,
      }}
      transition={{
        duration: reduceMotion ? 0 : 0.9,

        ease: [
          0.22,
          1,
          0.36,
          1,
        ],
      }}
      className={`
        relative
        block
        w-full
        overflow-hidden

        bg-[#E5D6C3]

        aspect-video

        ${
          first
            ? "md:aspect-[12/5]"
            : "md:aspect-[3/1]"
        }
      `}
    >
      <img
        src={src}
        alt={alt}
        loading={first ? "eager" : "lazy"}
        decoding="async"
        className="
          absolute
          inset-0

          block
          h-full
          w-full

          object-cover
          object-center
        "
      />
    </motion.div>
  );
}

/* ==========================================================
   MAIN SHOWROOM PAGE
========================================================== */

export default function ShowroomPage() {
  const reduceMotion = useReducedMotion();

  return (
    <main
      lang="en"
      className="
        min-h-screen
        overflow-hidden

        bg-[#FAF2E8]
        text-[#28190F]
      "
    >
      {/* ====================================================
          HERO SECTION

          Existing design preserved.
      ===================================================== */}

      <section
        className="
          relative
          isolate
          flex

          min-h-[260px]

          items-center
          overflow-hidden

          bg-[#28190F]

          sm:min-h-[290px]
          lg:min-h-[330px]
        "
      >
        {/* Background image */}

        <img
          src={images.hero}
          alt=""
          fetchPriority="high"
          onError={(event) => {
            event.currentTarget.style.visibility =
              "hidden";
          }}
          className="
            absolute
            inset-0
            -z-20

            h-full
            w-full

            object-cover
            object-[center_45%]
          "
        />

        {/* Chocolate brown gradient */}

        <div
          aria-hidden="true"
          className="
            absolute
            inset-0
            -z-10
          "
          style={{
            background:
              "linear-gradient(90deg, rgba(40,25,15,0.96) 0%, rgba(40,25,15,0.78) 30%, rgba(40,25,15,0.26) 65%, rgba(40,25,15,0.06) 100%)",
          }}
        />

        {/* Hero content */}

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
            duration: reduceMotion ? 0 : 0.8,
          }}
          className="
            mx-auto
            w-full
            max-w-[1440px]

            px-6
            py-12

            sm:px-10
            lg:px-16
          "
        >
          <div className="max-w-[760px]">
            <h1
              className="
                font-display
                text-[44px]
                font-normal
                leading-[1.1]

                text-[#FAF2E8]!

                sm:text-[54px]
                lg:text-[60px]
              "
            >
              The Showroom
            </h1>

            <p
              className="
                mt-3

                font-serif
                text-[20px]
                leading-relaxed

                text-[#FAF2E8]!

                sm:text-[23px]
                lg:text-[25px]
              "
            >
              Experience MUHURTHAM in person.
            </p>
          </div>
        </motion.div>
      </section>

      {/* ====================================================
          FIRST SHOWROOM PHOTO

          Full width panoramic image.
          Slightly taller than the second image.
      ===================================================== */}

      <section
        className={`
          ${showroomContainerClass}

          pt-6
          sm:pt-8
          lg:pt-10
        `}
      >
        <ShowroomImage
          src={images.showroomFirst}
          alt="Muhurtham Collection showroom interior"
          first
        />
      </section>

      {/* ====================================================
          SHOWROOM INTRODUCTION
      ===================================================== */}

      <section
        className="
          px-6
          py-6

          text-center

          sm:py-7
          lg:py-8
        "
      >
        <motion.div
          initial={
            reduceMotion
              ? false
              : {
                  opacity: 0,
                  y: 16,
                }
          }
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          viewport={{
            once: true,
            amount: 0.2,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.75,
          }}
          className="
            mx-auto
            max-w-[1000px]
          "
        >
          <h2
            className="
              font-display
              text-[30px]
              leading-[1.2]

              text-[#28190F]!

              sm:text-[38px]
              lg:text-[42px]
            "
          >
            A Space Designed Around You
          </h2>

          <p
            className="
              mx-auto
              mt-3
              max-w-[740px]

              font-serif
              text-[18px]
              leading-[1.5]

              text-[#49301F]!

              sm:text-[20px]
              lg:text-[21px]
            "
          >
            Discover our carefully curated collections
            in a welcoming setting, where elegance
            meets personal service.
          </p>
        </motion.div>
      </section>

      {/* ====================================================
          SECOND SHOWROOM PHOTO

          Exactly the same width as the first image.
          Shorter panoramic height.
      ===================================================== */}

      <section
        className={showroomContainerClass}
      >
        <ShowroomImage
          src={images.showroomSecond}
          alt="Muhurtham Collection bridal and jewellery display"
        />
      </section>

      {/* ====================================================
          FINAL APPOINTMENT SECTION
      ===================================================== */}

      <section
        className="
          bg-[#FAF2E8]

          px-6
          pt-7
          pb-8

          text-center

          sm:pt-8
          sm:pb-9

          lg:pt-9
          lg:pb-10
        "
      >
        <motion.div
          initial={
            reduceMotion
              ? false
              : {
                  opacity: 0,
                  y: 15,
                }
          }
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          viewport={{
            once: true,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.75,
          }}
          className="
            mx-auto
            max-w-[1180px]
          "
        >
          <h2
            className="
              font-display
              text-[30px]
              leading-[1.2]

              text-[#28190F]!

              sm:text-[38px]
              lg:text-[42px]
            "
          >
            Your MUHURTHAM Experience Awaits
          </h2>

          <div className="mt-5 sm:mt-6">
            <AppointmentButton />
          </div>
        </motion.div>
      </section>

      {/* ====================================================
          HEADER AND FOOTER

          Already rendered globally through App.tsx.
          No duplicate Header or Footer required.
      ===================================================== */}

    </main>
  );
}