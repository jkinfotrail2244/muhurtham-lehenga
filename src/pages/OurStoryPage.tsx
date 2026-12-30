import {
  motion,
  useReducedMotion,
} from "framer-motion";

import { Link } from "react-router-dom";

/* ==========================================================
   IMAGES
========================================================== */

const images = {
  hero: "/images/story-hero.png",
  founder: "/images/founder.jpeg",
};

/* ==========================================================
   FOUNDER STORY
========================================================== */

const storyParagraphs = [
  "Fashion has always been a part of who I am. From a young age, I have been drawn to pieces that are unique, elegant and extraordinary. I would spend hours searching for outfits that reflected my personality and made me feel special. To me, true elegance has never been about following others, but about embracing your own individuality.",

  "In 2020, this passion became MUHURTHAM Collection. My vision was to bring a new perspective on Indian bridal and occasionwear to Switzerland. What began as a small showroom has since grown into an established brand. I am particularly proud that MUHURTHAM was among the first showrooms in Switzerland to present both the timeless beauty of Kanjivaram sarees and the exquisite artistry of lehengas.",

  "Every collection reflects my personal vision and love for fashion. I personally travel to India to discover the latest collections and carefully select each piece, with a strong focus on quality, craftsmanship and timeless elegance. I choose every garment as though it were for my own special occasion. Exclusivity is at the heart of MUHURTHAM, with each lehenga design offered as a single piece within our collection. Beyond beautiful garments, my vision is to offer a luxurious and personal experience where every client feels welcomed, confident and truly special.",
];

/* ==========================================================
   APPOINTMENT BUTTON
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

      <span>Book an Appointment</span>
    </Link>
  );
}

/* ==========================================================
   OUR STORY PAGE
========================================================== */

export default function OurStoryPage() {
  const reduceMotion = useReducedMotion();

  return (
    <main
      lang="en"
      className="
        min-h-screen overflow-hidden
        bg-[#FAF2E8] text-[#28190F]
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
          src={images.hero}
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
            mx-auto w-full max-w-[1440px]
            px-6 py-12
            sm:px-10 lg:px-16
          "
        >
          <div className="max-w-[760px]">
            <h1
              className="
                font-display text-[46px]
                font-normal leading-[1.08]
                text-[#FAF2E8]!
                sm:text-[54px]
                lg:text-[64px]
              "
            >
              Our Story
            </h1>

            <p
              className="
                mt-4 font-serif
                text-[19px] italic
                leading-relaxed
                text-[#FAF2E8]!
                sm:text-[23px]
                lg:text-[25px]
              "
            >
              An expression of elegance.
              A celebration of individuality.
            </p>
          </div>
        </motion.div>
      </section>

      {/* ====================================================
          THE STORY BEHIND MUHURTHAM
      ===================================================== */}

      <section
        className="
          bg-[#FAF2E8]
          px-6 pt-8 pb-5
          sm:px-10 sm:pt-10
          lg:px-12 lg:pt-12
        "
      >
        <div
          className="
            mx-auto grid max-w-[1320px]
            grid-cols-1 items-start
            gap-8
            md:grid-cols-[1.05fr_0.95fr]
            lg:gap-10
            xl:gap-12
          "
        >

          {/* ==================================================
              LEFT SIDE - STORY CONTENT
          =================================================== */}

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
              amount: 0.1,
            }}
            transition={{
              duration: reduceMotion
                ? 0
                : 0.8,
            }}
            className="min-w-0"
          >
            <h2
              className="
                font-display font-normal
                text-[36px]
                leading-[1.14]
                tracking-[-0.015em]
                text-[#28190F]!
                sm:text-[44px]
                lg:text-[50px]
              "
            >
              The Story Behind

              <span className="block">
                MUHURTHAM
              </span>
            </h2>

            {/* Gold divider */}

            <div
              aria-hidden="true"
              className="
                mt-5 mb-5
                h-px w-16
                bg-[#BD9866]
                sm:mt-6 sm:mb-6
              "
            />

            {/* Founder story */}

            <div
              className="
                space-y-5
                font-serif
                text-[18px]
                leading-[1.55]
                text-[#28190F]!
                sm:text-[19px]
                lg:text-[20px]
              "
            >
              {storyParagraphs.map(
                (paragraph, index) => (
                  <p
                    key={index}
                    className="text-[#28190F]!"
                  >
                    {paragraph}
                  </p>
                ),
              )}
            </div>
          </motion.div>

          {/* ==================================================
              RIGHT SIDE - FOUNDER PHOTO

              CORRECTED:
              No fixed aspect ratio.
              No absolute positioning.
              No forced height.
              No image cropping.
          =================================================== */}

          <motion.figure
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
              amount: 0.1,
            }}
            transition={{
              duration: reduceMotion
                ? 0
                : 0.8,
              delay: reduceMotion
                ? 0
                : 0.12,
            }}
            className="
              mx-auto w-full max-w-[540px]
              min-w-0
              md:pt-2 lg:pt-3
            "
          >

            {/* Full founder photo without cropping */}

            <div
              className="
                flex w-full
                items-center justify-center
              "
            >
              <img
                src={images.founder}
                alt="Kavisha Kamalanathan, Founder of Muhurtham Collection"
                loading="lazy"
                decoding="async"
                className="
                  mx-auto block
                  h-auto w-full
                  max-h-[650px]
                  max-w-full
                  object-contain
                  object-center
                "
              />
            </div>

            {/* Founder signature */}

            <figcaption className="px-2 pt-4 text-center">
              <p
                className="
                  font-serif text-xl italic
                  text-[#28190F]!
                "
              >
                With love,
              </p>

              <p
                className="
                  mt-2
                  text-[clamp(28px,3.8vw,48px)]
                  leading-[1.25]
                  text-[#B28B50]!
                "
                style={{
                  fontFamily:
                    "'Bickham Script Pro', 'Pinyon Script', cursive",
                }}
              >
                Kavisha Kamalanathan
              </p>

              <p
                className="
                  mt-2 font-serif
                  text-[17px]
                  leading-relaxed
                  text-[#28190F]!
                  sm:text-[19px]
                "
              >
                Founder of MUHURTHAM Collection
              </p>
            </figcaption>
          </motion.figure>
        </div>
      </section>

      {/* ====================================================
          FINAL STATEMENT
      ===================================================== */}

      <section
        className="
          bg-[#FAF2E8]
          px-6 pt-5 pb-8
          text-center
          sm:px-10 sm:pt-6 sm:pb-10
          lg:pt-8 lg:pb-10
        "
      >
        <motion.div
          initial={
            reduceMotion
              ? false
              : {
                  opacity: 0,
                  y: 12,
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
            duration: reduceMotion
              ? 0
              : 0.75,
          }}
          className="
            mx-auto max-w-[1180px]
          "
        >
          <p
            className="
              font-serif text-[21px]
              leading-relaxed
              text-[#28190F]!
              sm:text-[24px]
              lg:text-[25px]
            "
          >
            I believe that every outfit carries an emotion,
            creates a memory and tells a story.
          </p>

          <p
            className="
              mt-2 font-display
              text-[28px] italic
              leading-[1.3]
              text-[#28190F]!
              sm:text-[34px]
              lg:text-[40px]
            "
          >
            And that story deserves to be as unique as you.
          </p>

          {/* Appointment button */}

          <div className="mt-6">
            <AppointmentButton />
          </div>
        </motion.div>
      </section>

      {/*
        Header and Footer remain in App.tsx.
        No duplicate components are required.
      */}

    </main>
  );
}