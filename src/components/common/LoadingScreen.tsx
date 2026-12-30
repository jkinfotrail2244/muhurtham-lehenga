import { useEffect, useRef, useState } from "react";

function LoadingScreen() {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);
  const [mounted, setMounted] = useState(true);

  const animationFrameRef = useRef<number | null>(null);
  const hideTimeoutRef = useRef<number | null>(null);
  const removeTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    let startTime: number | null = null;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const duration = reducedMotion ? 500 : 3000;
    const holdDuration = reducedMotion ? 0 : 300;
    const fadeDuration = reducedMotion ? 0 : 800;

    const animate = (time: number) => {
      if (startTime === null) {
        startTime = time;
      }

      const elapsed = time - startTime;
      const percentage = Math.min(elapsed / duration, 1);

      // Smooth ease-in-out loading animation
      const eased =
        percentage < 0.5
          ? 2 * percentage * percentage
          : 1 - Math.pow(-2 * percentage + 2, 2) / 2;

      setProgress(Math.round(eased * 100));

      if (percentage < 1) {
        animationFrameRef.current =
          requestAnimationFrame(animate);
      } else {
        setProgress(100);

        // Fade out the loading screen
        hideTimeoutRef.current = window.setTimeout(() => {
          setVisible(false);

          // Remove the loading screen after fade-out
          removeTimeoutRef.current = window.setTimeout(() => {
            setMounted(false);
          }, fadeDuration);
        }, holdDuration);
      }
    };

    animationFrameRef.current =
      requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
      }

      if (hideTimeoutRef.current !== null) {
        window.clearTimeout(hideTimeoutRef.current);
      }

      if (removeTimeoutRef.current !== null) {
        window.clearTimeout(removeTimeoutRef.current);
      }
    };
  }, []);

  if (!mounted) return null;

  return (
    <div
      className={`fixed inset-0 z-9999 isolate overflow-hidden
        bg-[#28190F] transition-opacity duration-800
        ease-in-out motion-reduce:transition-none ${
          visible
            ? "opacity-100"
            : "pointer-events-none opacity-0"
        }`}
    >
      {/* =====================================================
          CUSTOM STYLES
      ===================================================== */}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600;700&family=Pinyon+Script&display=swap');

        .muhurtham-serif {
          font-family: 'Cinzel', Georgia, serif;
        }

        .muhurtham-script {
          font-family: 'Bickham Script Pro',
                       'Pinyon Script',
                       cursive;
        }

        .muhurtham-gold-text {
          color: #BD9866;
          background: linear-gradient(
            110deg,
            #A67C4E 0%,
            #D6B88E 35%,
            #E3C69D 50%,
            #BD9866 75%,
            #A67C4E 100%
          );
          background-clip: text;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        @keyframes muhurtham-light-movement {
          0%, 100% {
            opacity: 0.45;
            transform: translateX(0);
          }

          50% {
            opacity: 0.65;
            transform: translateX(15px);
          }
        }

        @keyframes muhurtham-shimmer {
          0% {
            transform: translateX(-150%);
          }

          100% {
            transform: translateX(350%);
          }
        }

        @keyframes muhurtham-reveal {
          from {
            opacity: 0;
            transform: translateY(12px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .muhurtham-light {
          animation: muhurtham-light-movement
                     8s ease-in-out infinite;
        }

        .muhurtham-shimmer {
          animation: muhurtham-shimmer
                     2.5s ease-in-out infinite;
        }

        .muhurtham-reveal {
          opacity: 0;
          animation: muhurtham-reveal
                     900ms ease-out forwards;
        }

        @media (prefers-reduced-motion: reduce) {
          .muhurtham-light,
          .muhurtham-shimmer {
            animation: none;
          }

          .muhurtham-reveal {
            animation: none;
            opacity: 1;
            transform: none;
          }
        }
      `}</style>

      {/* =====================================================
          MAIN BACKGROUND
      ===================================================== */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `
            radial-gradient(
              ellipse at 75% 55%,
              #62432E 0%,
              transparent 55%
            ),
            radial-gradient(
              ellipse at 15% 10%,
              #3D281B 0%,
              transparent 45%
            ),
            linear-gradient(
              135deg,
              #21140D 0%,
              #28190F 35%,
              #49301F 70%,
              #28190F 100%
            )
          `,
        }}
      />

      {/* =====================================================
          CENTRAL WARM LIGHT
      ===================================================== */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute
          left-1/2 top-1/2 h-175 w-225
          -translate-x-1/2 -translate-y-1/2"
        style={{
          background: `
            radial-gradient(
              ellipse,
              rgba(189, 152, 102, 0.10) 0%,
              rgba(189, 152, 102, 0.04) 35%,
              transparent 70%
            )
          `,
        }}
      />

      {/* =====================================================
          RIGHT ARCHITECTURAL WALL
      ===================================================== */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute
          bottom-0 right-0 top-0 w-[24%]
          opacity-70 sm:w-[18%]"
        style={{
          background: `
            linear-gradient(
              90deg,
              transparent 0%,
              rgba(20, 12, 7, 0.35) 10%,
              rgba(116, 79, 48, 0.45) 18%,
              rgba(165, 138, 112, 0.30) 35%,
              rgba(214, 184, 142, 0.45) 100%
            )
          `,
        }}
      />

      {/* Right vertical architectural line */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute
          bottom-0 right-[16%] top-0
          hidden w-px sm:block"
        style={{
          background: `
            linear-gradient(
              180deg,
              transparent,
              rgba(214, 184, 142, 0.30),
              rgba(214, 184, 142, 0.08),
              transparent
            )
          `,
        }}
      />

      {/* =====================================================
          TOP LEFT SOFT SUNLIGHT
      ===================================================== */}

      <div
        aria-hidden="true"
        className="muhurtham-light pointer-events-none
          absolute left-[-15%] top-[-15%]
          h-[70%] w-[55%]"
        style={{
          background: `
            linear-gradient(
              135deg,
              transparent 15%,
              rgba(214, 184, 142, 0.18) 35%,
              rgba(189, 152, 102, 0.08) 48%,
              transparent 65%
            )
          `,
          clipPath: `
            polygon(
              0 0,
              22% 0,
              100% 100%,
              72% 100%
            )
          `,
          filter: "blur(16px)",
        }}
      />

      {/* =====================================================
          RIGHT WINDOW LIGHT
      ===================================================== */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute
          right-[-12%] top-[5%]
          h-[65%] w-[45%]"
        style={{
          background: `
            linear-gradient(
              135deg,
              transparent 10%,
              rgba(214, 184, 142, 0.30) 30%,
              rgba(214, 184, 142, 0.06) 48%,
              transparent 65%
            )
          `,
          clipPath: `
            polygon(
              55% 0,
              100% 0,
              45% 100%,
              0 100%
            )
          `,
          filter: "blur(12px)",
        }}
      />

      {/* Secondary right light beam */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute
          right-[-8%] top-[20%]
          h-[60%] w-[35%] opacity-40"
        style={{
          background: `
            linear-gradient(
              145deg,
              transparent,
              rgba(227, 198, 157, 0.30),
              transparent
            )
          `,
          clipPath: `
            polygon(
              80% 0,
              100% 0,
              20% 100%,
              0 100%
            )
          `,
          filter: "blur(8px)",
        }}
      />

      {/* =====================================================
          FLOOR LIGHT AND SHADOW
      ===================================================== */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute
          inset-x-0 bottom-0 h-[25%]"
        style={{
          background: `
            linear-gradient(
              180deg,
              transparent 0%,
              rgba(20, 12, 7, 0.15) 25%,
              rgba(165, 138, 112, 0.12) 45%,
              rgba(33, 20, 13, 0.65) 100%
            )
          `,
        }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute
          bottom-[-8%] left-[-15%]
          h-[25%] w-[130%] opacity-40"
        style={{
          background: `
            repeating-linear-gradient(
              165deg,
              transparent 0px,
              transparent 45px,
              rgba(214, 184, 142, 0.18) 55px,
              rgba(214, 184, 142, 0.06) 85px,
              transparent 100px
            )
          `,
          filter: "blur(10px)",
        }}
      />

      {/* =====================================================
          CINEMATIC VIGNETTE
      ===================================================== */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `
            radial-gradient(
              ellipse at center,
              transparent 30%,
              rgba(20, 12, 7, 0.18) 65%,
              rgba(15, 9, 5, 0.55) 100%
            )
          `,
        }}
      />

      {/* =====================================================
          MAIN LOADING CONTENT
      ===================================================== */}

      <div
        className="relative z-10 flex h-full
          w-full items-center justify-center px-5 sm:px-8"
      >
        <div
          className="flex w-full max-w-212.5
            flex-col items-center text-center"
        >
          {/* =================================================
              MUHURTHAM BRAND NAME
          ================================================= */}

          <div
            className="muhurtham-reveal
              muhurtham-serif
              muhurtham-gold-text
              whitespace-nowrap
              text-[clamp(1.65rem,7.5vw,4.5rem)]
              font-medium uppercase leading-none
              tracking-[0.08em] sm:tracking-[0.12em]"
            style={{
              animationDelay: "100ms",
            }}
          >
            MUHURTHAM
          </div>

          {/* =================================================
              COLLECTION
          ================================================= */}

          <div
            className="muhurtham-reveal
              muhurtham-script
              muhurtham-gold-text
              mt-2
              text-[clamp(3.25rem,8vw,6rem)]
              font-normal leading-[1.15]
              sm:mt-3"
            style={{
              animationDelay: "300ms",
            }}
          >
            Collection
          </div>

          {/* =================================================
              ESTABLISHED YEAR
          ================================================= */}

          <div
            className="muhurtham-reveal
              mt-4 flex items-center
              justify-center gap-3 sm:mt-5 sm:gap-5"
            style={{
              animationDelay: "500ms",
            }}
          >
            {/* Left gold line */}

            <div
              aria-hidden="true"
              className="h-px w-8 sm:w-16"
              style={{
                background: `
                  linear-gradient(
                    90deg,
                    transparent,
                    #BD9866
                  )
                `,
              }}
            />

            <span
              className="muhurtham-serif
                whitespace-nowrap
                text-[10px] font-normal
                tracking-[0.28em]
                text-[#D6B88E]
                sm:text-[15px]
                sm:tracking-[0.35em]"
            >
              Est. 2020
            </span>

            {/* Right gold line */}

            <div
              aria-hidden="true"
              className="h-px w-8 sm:w-16"
              style={{
                background: `
                  linear-gradient(
                    90deg,
                    #BD9866,
                    transparent
                  )
                `,
              }}
            />
          </div>

          {/* =================================================
              LOADING PROGRESS
          ================================================= */}

          <div
            className="muhurtham-reveal
              mt-12 w-full max-w-95
              sm:mt-16"
            style={{
              animationDelay: "650ms",
            }}
          >
            <div className="flex items-center gap-4">

              {/* Progress track */}

              <div
                role="progressbar"
                aria-label="Loading website"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
                className="relative h-0.75
                  flex-1 overflow-hidden rounded-full
                  bg-[#D6B88E]/20"
              >
                {/* Progress fill */}

                <div
                  className="absolute left-0 top-0
                    h-full overflow-hidden rounded-full"
                  style={{
                    width: `${progress}%`,
                    background: `
                      linear-gradient(
                        90deg,
                        #A67C4E 0%,
                        #BD9866 35%,
                        #E3C69D 70%,
                        #D6B88E 100%
                      )
                    `,
                    boxShadow:
                      "0 0 12px rgba(214,184,142,0.35)",
                    transition: "width 80ms linear",
                  }}
                >
                  {/* Animated gold shimmer */}

                  <div
                    aria-hidden="true"
                    className="muhurtham-shimmer
                      absolute inset-y-0 left-0
                      w-[35%]"
                    style={{
                      background: `
                        linear-gradient(
                          90deg,
                          transparent,
                          rgba(255, 245, 225, 0.65),
                          transparent
                        )
                      `,
                    }}
                  />
                </div>
              </div>

              {/* Loading percentage */}

              <span
                aria-hidden="true"
                className="muhurtham-serif
                  w-11 text-right
                  text-[11px] tabular-nums
                  tracking-wider text-[#D6B88E]
                  sm:text-[13px]"
              >
                {progress}%
              </span>
            </div>
          </div>

          {/* =================================================
              BRAND TAGLINE
          ================================================= */}

          <div
            className="muhurtham-reveal
              muhurtham-serif
              mt-7 max-w-[90%]
              text-[8px] font-normal uppercase
              leading-[2.2] tracking-[0.24em]
              text-[#D6B88E]
              sm:mt-9 sm:text-[10px]
              sm:tracking-[0.32em]"
            style={{
              animationDelay: "850ms",
            }}
          >
            DRESSING YOUR MOST BEAUTIFUL MOMENTS
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoadingScreen;