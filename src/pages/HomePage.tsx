import { useEffect } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";


/* ============================================================
   EXPERIENCE MEDIA ASPECT RATIOS
============================================================ */

const experienceRatios = [
  "aspect-square",
  "aspect-[4/3]",
  "aspect-[3/4]",
  "aspect-[4/3]",
] as const;

/* ============================================================
   SUPPORTED LANGUAGES
============================================================ */

const languages = ["en", "fr", "de", "it", "ta"];

/* ============================================================
   MEDIA ASSETS
============================================================ */

const media = {
  hero: "/images/home-hero.png",

  showroom: "/images/showroom.png",

  items: [
    {
      type: "photo",
      src: "/images/saree-collection.png",
      alt: "Bridal saree",
    },
    {
      type: "video",
      src: "/videos/experience-01.mp4",
      poster: "/images/lehenga-collection.png",
      alt: "Bridal collection film",
    },
    {
      type: "photo",
      src: "/images/sherwani-collection.png",
      alt: "Groom collection",
    },
    {
      type: "video",
      src: "/videos/experience-02.mp4",
      poster: "/images/new.png",
      alt: "Muhurtham campaign film",
    },
  ],
} as const;

/* ============================================================
   COLLECTION CATEGORIES
============================================================ */

const categories = [
  { key: "lehengas", title: "Lehengas", image: "/images/bridal-lehengas-cover.png" },
  { key: "sarees", title: "Sarees", image: "/images/partywear-sarees-cover.png" },
  { key: "sherwanis", title: "Sherwanis", image: "/images/sherwanis-cover.png" },
] as const;

/* ============================================================
   HOME PAGE
============================================================ */

export default function HomePage() {
  const { pathname } = useLocation();
  const { i18n, t } = useTranslation();
  const reduceMotion = useReducedMotion();

  const segment = pathname.split("/")[1];

  const language = languages.includes(segment)
    ? segment
    : "en";

  useEffect(() => {
    if (i18n.language !== language) {
      void i18n.changeLanguage(language);
    }
  }, [i18n, language]);

  /* ==========================================================
     TRANSLATIONS
  ========================================================== */

  const text = (key: string, fallback: string) =>
    t(`home.redesign.${key}`, {
      lng: language,
      defaultValue: fallback,
    });

  const appointment = `/${language}/appointment`;

  /* ==========================================================
     SCROLL REVEAL ANIMATION
  ========================================================== */

  const reveal = {
    initial: {
      opacity: reduceMotion ? 1 : 0,
      y: reduceMotion ? 0 : 24,
    },

    whileInView: {
      opacity: 1,
      y: 0,
    },

    viewport: {
      once: true,
      amount: 0.12,
    },

    transition: {
      duration: reduceMotion ? 0 : 0.8,
    },
  };

  /* ==========================================================
     SHARED BUTTON STYLES
  ========================================================== */

  const button = `
    inline-flex
    min-h-12
    items-center
    justify-center
    px-7
    py-4
    text-xs
    uppercase
    tracking-[0.16em]
    transition-colors
    duration-300
    focus-visible:outline
    focus-visible:outline-2
    focus-visible:outline-offset-4
  `;

  return (
    <>
    <main className="overflow-hidden bg-[#F5EFE3] text-[#28190F]">

      {/* =====================================================
          HERO SECTION
          Carefully reduced height
      ===================================================== */}

      <section
        className="
          relative
          isolate
          flex
          min-h-130
          items-center
          overflow-hidden
          bg-[#28190F]
          sm:min-h-145
          lg:min-h-155
        "
      >

        {/* Hero background image */}

        <img
          src={media.hero}
          alt=""
          fetchPriority="high"
          className="
            absolute
            inset-0
            -z-20
            h-full
            w-full
            object-cover
            object-[65%_center]
          "
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
        />

        {/* Cinematic brown gradient overlay */}

        <div
          aria-hidden="true"
          className="
            absolute
            inset-0
            -z-10
            bg-linear-to-r
            from-[#28190F]/90
            via-[#28190F]/45
            to-transparent
          "
        />

        {/* Hero content */}

        <motion.div
          {...reveal}
          className="
            mx-auto
            w-full
            max-w-[1600px]
            px-6
            py-14
            sm:px-12
            sm:py-16
            lg:px-20
          "
        >
          <div className="max-w-155">

            {/* Main heading */}

            <h1
              className="
                font-display
                text-[44px]
                font-normal
                leading-[1.04]
                text-[#F5EFE3]!
                sm:text-[64px]
                lg:text-[78px]
              "
            >
              {text("heroLine1", "Made for")}

              <br />

              {text("heroLine2", "Your Moment.")}
            </h1>

            {/* Hero description */}

            <p
              className="
                mt-5
                font-display
                text-xl
                leading-relaxed
                text-[#F5EFE3]!
                sm:text-[22px]
              "
            >
              {text(
                "heroDescription1",
                "Every outfit tells a story.",
              )}

              <br />

              {text(
                "heroDescription2",
                "Yours begins with us.",
              )}
            </p>

            {/* Appointment button */}

            <Link
              to={appointment}
              className={`
                ${button}
                mt-7
                bg-[#F5EFE3]
                text-[#28190F]!
                hover:bg-[#D6B88E]
              `}
            >
              {text("book", "Book an Appointment")}
            </Link>

          </div>
        </motion.div>
      </section>

      {/* =====================================================
          THE MUHURTHAM EXPERIENCE
          Existing asymmetric layout preserved
      ===================================================== */}

      <section
        className="
          bg-[#F5EFE3]
          px-5
          py-14
          sm:px-10
          lg:px-12
          lg:py-20
        "
      >
        <motion.div
          {...reveal}
          className="mx-auto max-w-[1600px]"
        >

          {/* Experience heading */}

          <div
            className="
              mx-auto
              mb-10
              max-w-4xl
              text-center
              lg:mb-14
            "
          >
            <h2
              className="
                font-display
                text-4xl
                leading-tight
                text-[#28190F]!
                sm:text-5xl
                lg:text-6xl
              "
            >
              {text(
                "experienceTitle",
                "The MUHURTHAM Experience",
              )}
            </h2>

            <p
              className="
                mt-4
                font-display
                text-lg
                leading-relaxed
                text-[#49301F]!
                sm:text-xl
              "
            >
              {text(
                "experienceDescription",
                "Discover exquisite bridal and occasionwear through a personalised showroom experience.",
              )}
            </p>
          </div>

          {/* Asymmetric media gallery */}

          <div
            className="
              grid
              grid-cols-1
              items-center
              gap-4
              min-[480px]:grid-cols-2
              lg:grid-cols-[1.3fr_1.3fr_0.7fr_1.3fr]
              lg:gap-5
            "
          >
            {media.items.map((item, index) => (
              <div
                key={item.src}
                className={`
                  group
                  relative
                  w-full
                  min-w-0
                  overflow-hidden
                  bg-[#E5D6C3]
                  ${experienceRatios[index]}
                `}
              >
                {item.type === "photo" ? (

                  /* Photo */

                  <img
                    src={item.src}
                    alt={item.alt}
                    loading="lazy"
                    className="
                      h-full
                      w-full
                      object-cover
                      transition-transform
                      duration-700
                      motion-safe:group-hover:scale-105
                    "
                  />

                ) : (

                  /* Video */

                  <video
                    src={item.src}
                    poster={item.poster}
                    aria-label={item.alt}
                    controls
                    playsInline
                    preload="none"
                    className="
                      h-full
                      w-full
                      object-cover
                    "
                  >
                    Your browser does not support video
                    playback.
                  </video>

                )}
              </div>
            ))}
          </div>

        </motion.div>
      </section>

      {/* =====================================================
          PRIVATE APPOINTMENT SECTION
          Existing layout preserved
      ===================================================== */}

      <section
        className="
          grid
          bg-[#F5EFE3]
          lg:grid-cols-[1.1fr_0.9fr]
        "
      >

        {/* Showroom image */}

        <div
          className="
            relative
            min-h-80
            overflow-hidden
            bg-[#E5D6C3]
            lg:min-h-115
          "
        >
          <img
            src={media.showroom}
            alt="Muhurtham showroom"
            loading="lazy"
            className="
              absolute
              inset-0
              h-full
              w-full
              object-cover
            "
          />
        </div>

        {/* Appointment content */}

        <motion.div
          {...reveal}
          className="
            flex
            flex-col
            items-start
            justify-center
            px-7
            py-14
            sm:px-14
            lg:px-20
          "
        >
          <h2
            className="
              font-display
              text-4xl
              leading-tight
              text-[#28190F]!
              sm:text-5xl
              lg:text-6xl
            "
          >
            {text(
              "appointmentTitle",
              "Your Private Appointment",
            )}
          </h2>

          <p
            className="
              mt-5
              font-display
              text-xl
              text-[#49301F]!
            "
          >
            {text(
              "appointmentDescription",
              "Discover our collection in person.",
            )}
          </p>

          <Link
            to={appointment}
            className={`
              ${button}
              mt-7
              bg-[#49301F]
              text-[#F5EFE3]!
              hover:bg-[#28190F]
            `}
          >
            {text("book", "Book an Appointment")}
          </Link>

        </motion.div>
      </section>

      {/* =====================================================
          EXPLORE OUR COLLECTIONS
          New category section after private appointment
      ===================================================== */}

      <section
        aria-labelledby="collection-categories-title"
        className="border-t border-[#BD9866]/20 bg-[#F5EFE3] px-5 py-16 sm:px-10 lg:px-12 lg:py-24"
      >
        <motion.div {...reveal} className="mx-auto max-w-[1600px]">
          <div className="mx-auto mb-10 max-w-3xl text-center lg:mb-14">
            <h2
              id="collection-categories-title"
              className="font-display text-4xl leading-tight text-[#28190F]! sm:text-5xl lg:text-6xl"
            >
              {text("categoriesTitle", "Explore Our Collections")}
            </h2>
            <p className="mt-4 font-display text-lg leading-relaxed text-[#49301F]! sm:text-xl">
              {text("categoriesDescription", "Timeless craftsmanship for your most beautiful moments.")}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3 lg:gap-6">
            {categories.map((category) => {
              const title = t(`navigation.${category.key}`, {
                lng: language,
                defaultValue: category.title,
              });

              return (
                <Link
                  key={category.key}
                  to={`/${language}/${category.key}`}
                  className="group relative isolate block aspect-3/4 overflow-hidden bg-[#49301F] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8B6B47]"
                >
                  <img
                    src={category.image}
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 -z-20 h-full w-full object-cover object-center transition-transform duration-700 ease-out motion-safe:group-hover:scale-105"
                    onError={(event) => { event.currentTarget.style.visibility = "hidden"; }}
                  />
                  <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-[#28190F]/90 via-[#28190F]/25 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-7 lg:p-8">
                    <div>
                      <h3 className="font-display text-3xl leading-tight text-[#F5EFE3]! lg:text-4xl">
                        {title}
                      </h3>
                      <span className="mt-3 block text-[10px] uppercase tracking-[0.18em] text-[#D6B88E]!">
                        {text("exploreCategory", "Explore Collection")}
                      </span>
                    </div>
                    <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#F5EFE3]/60 text-[#F5EFE3] transition-colors duration-300 group-hover:bg-[#F5EFE3] group-hover:text-[#28190F]">
                      <ArrowUpRight size={18} strokeWidth={1.4} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="mt-10 flex justify-center lg:mt-12">
            <Link
              to={`/${language}/collections`}
              className={`${button} gap-3 border border-[#49301F] text-[#49301F]! hover:bg-[#49301F] hover:text-[#F5EFE3]!`}
            >
              {text("allCollections", "View All Collections")}
              <ArrowUpRight size={15} strokeWidth={1.4} aria-hidden="true" />
            </Link>
          </div>
        </motion.div>
      </section>

    </main>
    
    </>
  );
}