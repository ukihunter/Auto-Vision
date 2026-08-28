import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function initLandingAnimations(root: HTMLElement) {
  const ctx = gsap.context(() => {
    /* ================================================================
       HELPERS
    ================================================================ */

    const revealTrigger = (
  trigger: Element,
  start = "top 88%",
) => ({
  trigger,
  start,
  toggleActions: "play reverse play reverse",
  invalidateOnRefresh: true,
});

const cinematicTrigger = (
  trigger: Element,
  start = "top 90%",
) => ({
  trigger,
  start,
  toggleActions: "play reverse play reverse",
  invalidateOnRefresh: true,
});

    /* ================================================================
       ELEMENTS
    ================================================================ */

    const hero = root.querySelector("[data-hero]");
    const heroTitle = root.querySelector("[data-hero-title]");
    const heroCar = root.querySelector("[data-hero-car]");
    const heroCarWrap = root.querySelector("[data-hero-car-wrap]");
    const heroGlow = root.querySelector("[data-hero-glow]");
    const heroInfo = root.querySelector("[data-hero-info]");
    const heroStats = root.querySelector("[data-hero-stats]");
    const heroBottom = root.querySelector("[data-hero-bottom]");
    const header = root.querySelector("[data-header]");

    /* ================================================================
       INITIAL STATES

       Only elements that actually need to enter are hidden here.

       IMPORTANT:
       Hero title/car keep their original intro animation.
    ================================================================ */

    if (header) {
      gsap.set(header, {
        opacity: 0,
        y: -90,
      });
    }

    if (heroBottom) {
      gsap.set(heroBottom, {
        opacity: 0,
        y: 70,
      });
    }

    /* ================================================================
       HERO INTRO

       KEEP THIS AS THE HERO ENTRY.
       We do NOT alter the hero's main visual entry.
    ================================================================ */

    const heroIntro = gsap.timeline({
      defaults: {
        ease: "power4.out",
      },
    });

    /* ------------------------------------------------
       NAVBAR
    ------------------------------------------------ */

    if (header) {
      heroIntro.to(
        header,
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          ease: "power4.out",
        },
        0,
      );
    }

    /* ------------------------------------------------
       HERO TITLE
    ------------------------------------------------ */

    if (heroTitle) {
      heroIntro.fromTo(
        heroTitle,
        {
          opacity: 0,
          scale: 1.08,
          filter: "blur(15px)",
        },
        {
          opacity: 1,
          scale: 1,
          filter: "blur(0px)",
          duration: 1.25,
        },
        0.1,
      );
    }

    /* ------------------------------------------------
       HERO CAR
    ------------------------------------------------ */

    if (heroCar) {
      heroIntro.fromTo(
        heroCar,
        {
          opacity: 0,
          scale: 0.82,
          filter: "blur(12px)",
        },
        {
          opacity: 1,
          scale: 1,
          filter: "blur(0px)",
          duration: 1.3,
        },
        0.25,
      );
    }

    /* ------------------------------------------------
       HERO GLOW
    ------------------------------------------------ */

    if (heroGlow) {
      heroIntro.fromTo(
        heroGlow,
        {
          opacity: 0,
          scale: 0.65,
        },
        {
          opacity: 1,
          scale: 1,
          duration: 1.3,
        },
        0.15,
      );
    }

    /* ------------------------------------------------
       HERO INFO
    ------------------------------------------------ */

    if (heroInfo) {
      heroIntro.fromTo(
        heroInfo,
        {
          opacity: 0,
          x: -30,
        },
        {
          opacity: 1,
          x: 0,
          duration: 0.8,
        },
        0.5,
      );
    }

    /* ------------------------------------------------
       HERO STATS
    ------------------------------------------------ */

    if (heroStats) {
      heroIntro.fromTo(
        heroStats,
        {
          opacity: 0,
          x: 30,
        },
        {
          opacity: 1,
          x: 0,
          duration: 0.8,
        },
        0.5,
      );
    }

    /* ------------------------------------------------
       HERO BOTTOM CONTROLS

       They come from BELOW.
    ------------------------------------------------ */

    if (heroBottom) {
      heroIntro.to(
        heroBottom,
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: "power4.out",
        },
        0.65,
      );
    }

    /* ================================================================
       NAVBAR -> FIXED AFTER INTRO

       This is intentionally done after the entry animation.

       The navbar starts as absolute.
       Once the intro completes:
       absolute -> fixed
       transparent -> blurred glass
    ================================================================ */

    if (header) {
      heroIntro.call(
        () => {
          header.classList.remove("absolute");
          header.classList.add("fixed");

          header.classList.add(
  "bg-[#050505]/65",
  "backdrop-blur-xl",
);

header.classList.remove(
  "border-b",
  "border-white/[0.06]",
);
        },
        [],
        "+=0.05",
      );
    }

    /* ================================================================
       HERO FLOATING MOTION

       The car wrapper floats slightly.
       This does NOT control scroll opacity.
    ================================================================ */

    if (heroCarWrap) {
      gsap.to(heroCarWrap, {
        y: -8,
        duration: 4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    }

    /* ================================================================
       HERO TITLE FLOAT

       Horizontal only.
    ================================================================ */

    if (heroTitle) {
      gsap.to(heroTitle, {
        xPercent: -3,
        duration: 8,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    }

    /* ================================================================
       HERO GLOW
    ================================================================ */

    if (heroGlow) {
      gsap.to(heroGlow, {
        scale: 1.08,
        opacity: 0.7,
        duration: 3.5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    }

    /* ================================================================
       HERO SCROLL PARALLAX

       IMPORTANT:
       NO OPACITY HERE.

       The hero never disappears while scrolling.
    ================================================================ */

    if (hero && heroTitle) {
      gsap.to(heroTitle, {
        y: 130,
        ease: "none",
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "bottom top",
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });
    }

    if (hero && heroCar) {
      gsap.to(heroCar, {
        y: -70,
        scale: 1.06,
        ease: "none",
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "bottom top",
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });
    }

    if (hero && heroGlow) {
      gsap.to(heroGlow, {
        y: -90,
        ease: "none",
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "bottom top",
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });
    }

    /* ================================================================
       GENERIC SECTION LABELS
    ================================================================ */

    root.querySelectorAll("[data-reveal]").forEach((element) => {
      gsap.fromTo(
        element,
        {
          opacity: 0,
          y: 20,
          letterSpacing: "0.5em",
        },
        {
          opacity: 1,
          y: 0,
          letterSpacing: "0.35em",
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: revealTrigger(element, "top 91%"),
        },
      );
    });

    /* ================================================================
       INTELLIGENCE
    ================================================================ */

    const intelligenceTitle = root.querySelector(
      "[data-intelligence-title]",
    );

    const intelligenceCopy = root.querySelector(
      "[data-intelligence-copy]",
    );

    const intelligenceCards = root.querySelectorAll(
      "[data-intelligence-cards] > *",
    );

    if (intelligenceTitle) {
      gsap.fromTo(
        intelligenceTitle,
        {
          opacity: 0,
          y: 60,
          clipPath: "inset(100% 0% 0% 0%)",
        },
        {
          opacity: 1,
          y: 0,
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1,
          ease: "power4.out",
          scrollTrigger: cinematicTrigger(
            intelligenceTitle,
            "top 91%",
          ),
        },
      );
    }

    if (intelligenceCopy) {
      gsap.fromTo(
        intelligenceCopy,
        {
          opacity: 0,
          x: 40,
        },
        {
          opacity: 1,
          x: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: cinematicTrigger(
            intelligenceCopy,
            "top 93%",
          ),
        },
      );
    }

    if (intelligenceCards.length) {
      gsap.fromTo(
        intelligenceCards,
        {
          opacity: 0,
          y: 70,
          rotateX: 8,
          scale: 0.94,
        },
        {
          opacity: 1,
          y: 0,
          rotateX: 0,
          scale: 1,
          duration: 0.85,
          stagger: 0.1,
          ease: "power4.out",
          scrollTrigger: cinematicTrigger(
            intelligenceCards[0],
            "top 92%",
          ),
        },
      );
    }

    /* ================================================================
       PREDICTION
    ================================================================ */

    const predictionTitle = root.querySelector(
      "[data-prediction-title]",
    );

    const predictionCard = root.querySelector(
      "[data-prediction-card]",
    );

    const confidence = root.querySelector(
      "[data-confidence]",
    );

    const factors = root.querySelector(
      "[data-factors]",
    );

    const chartBars = root.querySelectorAll(
      "[data-chart-bar]",
    );

    const confidenceBar = root.querySelector(
      "[data-confidence-bar]",
    );

    if (predictionTitle) {
      gsap.fromTo(
        predictionTitle,
        {
          opacity: 0,
          y: 70,
          clipPath: "inset(100% 0% 0% 0%)",
        },
        {
          opacity: 1,
          y: 0,
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1,
          ease: "power4.out",
          scrollTrigger: cinematicTrigger(
            predictionTitle,
            "top 91%",
          ),
        },
      );
    }

    if (predictionCard) {
      gsap.fromTo(
        predictionCard,
        {
          opacity: 0,
          y: 70,
          rotateY: -4,
          scale: 0.95,
        },
        {
          opacity: 1,
          y: 0,
          rotateY: 0,
          scale: 1,
          duration: 1,
          ease: "power4.out",
          scrollTrigger: cinematicTrigger(
            predictionCard,
            "top 92%",
          ),
        },
      );
    }

    if (confidence) {
      gsap.fromTo(
        confidence,
        {
          opacity: 0,
          x: 70,
          scale: 0.95,
        },
        {
          opacity: 1,
          x: 0,
          scale: 1,
          duration: 0.85,
          ease: "power4.out",
          scrollTrigger: cinematicTrigger(
            confidence,
            "top 92%",
          ),
        },
      );
    }

    if (factors) {
      gsap.fromTo(
        factors,
        {
          opacity: 0,
          x: 70,
          scale: 0.95,
        },
        {
          opacity: 1,
          x: 0,
          scale: 1,
          duration: 0.85,
          ease: "power4.out",
          scrollTrigger: cinematicTrigger(
            factors,
            "top 94%",
          ),
        },
      );
    }

    /* ================================================================
       CHART
    ================================================================ */

    if (chartBars.length && predictionCard) {
      gsap.fromTo(
        chartBars,
        {
          scaleY: 0,
          opacity: 0.3,
          transformOrigin: "bottom center",
        },
        {
          scaleY: 1,
          opacity: 1,
          duration: 0.7,
          stagger: 0.055,
          ease: "power4.out",
          scrollTrigger: cinematicTrigger(
            predictionCard,
            "top 91%",
          ),
        },
      );
    }

    if (confidenceBar) {
      gsap.fromTo(
        confidenceBar,
        {
          scaleX: 0,
          transformOrigin: "left center",
        },
        {
          scaleX: 1,
          duration: 1.1,
          ease: "power4.out",
          scrollTrigger: cinematicTrigger(
            confidenceBar,
            "top 94%",
          ),
        },
      );
    }

    /* ================================================================
       PREDICTION GLOW
    ================================================================ */

    const prediction = root.querySelector(
      "[data-prediction]",
    );

    const predictionGlow = root.querySelector(
      "[data-prediction-glow]",
    );

    if (prediction && predictionGlow) {
      gsap.to(predictionGlow, {
        y: -150,
        x: -80,
        ease: "none",
        scrollTrigger: {
          trigger: prediction,
          start: "top bottom",
          end: "bottom top",
          scrub: 1.5,
          invalidateOnRefresh: true,
        },
      });
    }

    /* ================================================================
       INSPECTION
    ================================================================ */

    const inspectionTitle = root.querySelector(
      "[data-inspection-title]",
    );

    const inspectionCopy = root.querySelector(
      "[data-inspection-copy]",
    );

    const inspectionVisual = root.querySelector(
      "[data-inspection-visual]",
    );

    const detectionBoxes = root.querySelectorAll(
      "[data-detection-box]",
    );

    if (inspectionTitle) {
      gsap.fromTo(
        inspectionTitle,
        {
          opacity: 0,
          x: -70,
          clipPath: "inset(0% 100% 0% 0%)",
        },
        {
          opacity: 1,
          x: 0,
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1,
          ease: "power4.out",
          scrollTrigger: cinematicTrigger(
            inspectionTitle,
            "top 91%",
          ),
        },
      );
    }

    if (inspectionCopy) {
      gsap.fromTo(
        inspectionCopy,
        {
          opacity: 0,
          y: 35,
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: cinematicTrigger(
            inspectionCopy,
            "top 93%",
          ),
        },
      );
    }

    if (inspectionVisual) {
      gsap.fromTo(
        inspectionVisual,
        {
          opacity: 0,
          x: 90,
          rotateY: 8,
          scale: 0.94,
        },
        {
          opacity: 1,
          x: 0,
          rotateY: 0,
          scale: 1,
          duration: 1.05,
          ease: "power4.out",
          scrollTrigger: cinematicTrigger(
            inspectionVisual,
            "top 91%",
          ),
        },
      );
    }

    if (detectionBoxes.length && inspectionVisual) {
      gsap.fromTo(
        detectionBoxes,
        {
          opacity: 0,
          scale: 0.5,
        },
        {
          opacity: 1,
          scale: 1,
          duration: 0.65,
          stagger: 0.2,
          ease: "back.out(1.6)",
          scrollTrigger: cinematicTrigger(
            inspectionVisual,
            "top 88%",
          ),
        },
      );
    }

    /* ================================================================
       AI ASSISTANT
    ================================================================ */

    const aiTitle = root.querySelector("[data-ai-title]");
    const chat = root.querySelector("[data-chat]");
    const featureGrid = root.querySelector(
      "[data-feature-grid]",
    );

    if (aiTitle) {
      gsap.fromTo(
        aiTitle,
        {
          opacity: 0,
          y: 70,
          clipPath: "inset(100% 0% 0% 0%)",
        },
        {
          opacity: 1,
          y: 0,
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1,
          ease: "power4.out",
          scrollTrigger: cinematicTrigger(
            aiTitle,
            "top 91%",
          ),
        },
      );
    }

    if (chat) {
      gsap.fromTo(
        chat,
        {
          opacity: 0,
          x: -70,
          rotateY: -5,
          scale: 0.95,
        },
        {
          opacity: 1,
          x: 0,
          rotateY: 0,
          scale: 1,
          duration: 1,
          ease: "power4.out",
          scrollTrigger: cinematicTrigger(
            chat,
            "top 92%",
          ),
        },
      );
    }

    if (featureGrid) {
      gsap.fromTo(
        featureGrid.children,
        {
          opacity: 0,
          y: 60,
          scale: 0.92,
          rotateX: 6,
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          rotateX: 0,
          duration: 0.75,
          stagger: 0.1,
          ease: "power4.out",
          scrollTrigger: cinematicTrigger(
            featureGrid,
            "top 92%",
          ),
        },
      );
    }

    /* ================================================================
       VEHICLES
    ================================================================ */

    const vehiclesTitle = root.querySelector(
      "[data-vehicles-title]",
    );

    const vehicleGrid = root.querySelector(
      "[data-vehicle-grid]",
    );

    const vehicleCards = root.querySelectorAll(
      "[data-vehicle-card]",
    );

    if (vehiclesTitle) {
      gsap.fromTo(
        vehiclesTitle,
        {
          opacity: 0,
          y: 70,
          clipPath: "inset(100% 0% 0% 0%)",
        },
        {
          opacity: 1,
          y: 0,
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1,
          ease: "power4.out",
          scrollTrigger: cinematicTrigger(
            vehiclesTitle,
            "top 91%",
          ),
        },
      );
    }

    if (vehicleGrid && vehicleCards.length) {
      gsap.fromTo(
        vehicleCards,
        {
          opacity: 0,
          y: 70,
          scale: 0.92,
          rotateY: 5,
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          rotateY: 0,
          duration: 0.85,
          stagger: 0.12,
          ease: "power4.out",
          scrollTrigger: cinematicTrigger(
            vehicleGrid,
            "top 91%",
          ),
        },
      );
    }

    /* ================================================================
       FINAL CTA
    ================================================================ */

    const finalSection = root.querySelector("[data-final]");
    const finalTitle = root.querySelector(
      "[data-final-title]",
    );
    const finalCopy = root.querySelector(
      "[data-final-copy]",
    );
    const finalButtons = root.querySelector(
      "[data-final-buttons]",
    );

    if (finalTitle) {
      gsap.fromTo(
        finalTitle,
        {
          opacity: 0,
          y: 80,
          scale: 0.94,
          clipPath: "inset(100% 0% 0% 0%)",
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1.1,
          ease: "power4.out",
          scrollTrigger: cinematicTrigger(
            finalTitle,
            "top 91%",
          ),
        },
      );
    }

    if (finalCopy) {
      gsap.fromTo(
        finalCopy,
        {
          opacity: 0,
          y: 35,
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: cinematicTrigger(
            finalCopy,
            "top 93%",
          ),
        },
      );
    }

    if (finalButtons) {
      gsap.fromTo(
        finalButtons,
        {
          opacity: 0,
          y: 35,
          scale: 0.96,
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.75,
          ease: "power3.out",
          scrollTrigger: cinematicTrigger(
            finalButtons,
            "top 95%",
          ),
        },
      );
    }

    /* ================================================================
       FINAL GLOW
    ================================================================ */

    const finalGlow = root.querySelector(
      "[data-final-glow]",
    );

    if (finalSection && finalGlow) {
      gsap.to(finalGlow, {
        scale: 1.25,
        x: 80,
        y: -50,
        ease: "none",
        scrollTrigger: {
          trigger: finalSection,
          start: "top bottom",
          end: "bottom top",
          scrub: 1.5,
          invalidateOnRefresh: true,
        },
      });
    }

    /* ================================================================
       ATMOSPHERE
    ================================================================ */

    const atmosphere = root.querySelector(
      "[data-atmosphere]",
    );

    if (atmosphere) {
      gsap.to(atmosphere, {
        y: -250,
        x: -100,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom bottom",
          scrub: 1.5,
          invalidateOnRefresh: true,
        },
      });
    }

    /* ================================================================
       REFRESH

       Refresh after images/layout have had time to settle.
    ================================================================ */

    const refresh = () => {
      ScrollTrigger.refresh();
    };

    window.addEventListener("load", refresh);

    const timer = window.setTimeout(refresh, 500);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    });

    /* ================================================================
       CLEANUP
    ================================================================ */

    return () => {
      window.removeEventListener("load", refresh);
      window.clearTimeout(timer);
    };
  }, root);

  return () => {
    ctx.revert();
    ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
  };
}